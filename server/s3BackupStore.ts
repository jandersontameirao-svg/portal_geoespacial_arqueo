import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import {
  type BackupObject,
  type BackupObjectHead,
  type BackupStore,
  BackupConflictError,
  normalizeBackupKey,
  sha256Buffer,
} from "./backupStore";

function toBuffer(body: Buffer | Uint8Array | string): Buffer {
  return Buffer.isBuffer(body) ? body : typeof body === "string" ? Buffer.from(body) : Buffer.from(body);
}

export type S3BackupStoreConfig = {
  endpoint: string;
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  /** Prefixo opcional dentro do bucket (ex.: "geoportal"). */
  prefix?: string;
};

/**
 * Store de backup sobre um serviço compatível com S3 (ex.: Cloudflare R2).
 * Implementa a mesma porta de bytes (put/get/head/list/delete) do store local,
 * para que os arquivadores existentes funcionem sem alteração. O SHA-256 é
 * gravado como metadado do objeto, permitindo head/list baratos; objetos sem o
 * metadado (legados) caem no cálculo por leitura. Nenhuma chave de origem vira
 * caminho: tudo passa por normalizeBackupKey.
 */
export class S3BackupStore implements BackupStore {
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly prefix: string;

  constructor(config: S3BackupStoreConfig) {
    this.bucket = config.bucket;
    this.prefix = config.prefix ? normalizeBackupKey(config.prefix) : "";
    this.client = new S3Client({
      region: config.region || "auto",
      endpoint: config.endpoint,
      forcePathStyle: true,
      credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
    });
  }

  /** Chave física no bucket (com o prefixo), a partir da chave lógica validada. */
  private physical(key: string): string {
    const safeKey = normalizeBackupKey(key);
    return this.prefix ? `${this.prefix}/${safeKey}` : safeKey;
  }

  /** Chave lógica (sem o prefixo) a partir da chave física listada. */
  private logical(physicalKey: string): string | null {
    if (!this.prefix) return physicalKey;
    const marker = `${this.prefix}/`;
    return physicalKey.startsWith(marker) ? physicalKey.slice(marker.length) : null;
  }

  async put(key: string, body: Buffer | Uint8Array | string): Promise<BackupObjectHead> {
    const safeKey = normalizeBackupKey(key);
    const bytes = toBuffer(body);
    const candidate: BackupObjectHead = { key: safeKey, byteLength: bytes.byteLength, sha256: sha256Buffer(bytes) };

    const existing = await this.head(safeKey);
    if (existing) {
      if (existing.byteLength === candidate.byteLength && existing.sha256 === candidate.sha256) return existing;
      throw new BackupConflictError(`Conflito: a chave ${safeKey} já contém bytes diferentes`);
    }

    await this.client.send(new PutObjectCommand({
      Bucket: this.bucket,
      Key: this.physical(safeKey),
      Body: bytes,
      ContentLength: bytes.byteLength,
      Metadata: { sha256: candidate.sha256, bytelength: String(candidate.byteLength) },
    }));
    return candidate;
  }

  async get(key: string): Promise<BackupObject | null> {
    const safeKey = normalizeBackupKey(key);
    try {
      const response = await this.client.send(new GetObjectCommand({ Bucket: this.bucket, Key: this.physical(safeKey) }));
      if (!response.Body) return null;
      const bytes = Buffer.from(await (response.Body as { transformToByteArray: () => Promise<Uint8Array> }).transformToByteArray());
      return { head: { key: safeKey, byteLength: bytes.byteLength, sha256: sha256Buffer(bytes) }, body: bytes };
    } catch (error) {
      if (isNotFound(error)) return null;
      throw error;
    }
  }

  async head(key: string): Promise<BackupObjectHead | null> {
    const safeKey = normalizeBackupKey(key);
    try {
      const response = await this.client.send(new HeadObjectCommand({ Bucket: this.bucket, Key: this.physical(safeKey) }));
      const sha256 = response.Metadata?.sha256;
      const byteLength = typeof response.ContentLength === "number" ? response.ContentLength : Number(response.Metadata?.bytelength ?? NaN);
      if (sha256 && Number.isFinite(byteLength)) return { key: safeKey, byteLength, sha256 };
      // Objeto legado sem metadado de integridade: calcula lendo os bytes.
      const full = await this.get(safeKey);
      return full ? full.head : null;
    } catch (error) {
      if (isNotFound(error)) return null;
      throw error;
    }
  }

  async list(prefix = ""): Promise<BackupObjectHead[]> {
    const logicalPrefix = prefix ? normalizeBackupKey(prefix) : "";
    const physicalPrefix = this.prefix
      ? (logicalPrefix ? `${this.prefix}/${logicalPrefix}` : `${this.prefix}/`)
      : logicalPrefix;
    const results: BackupObjectHead[] = [];
    let continuationToken: string | undefined;
    do {
      const page = await this.client.send(new ListObjectsV2Command({
        Bucket: this.bucket,
        Prefix: physicalPrefix || undefined,
        ContinuationToken: continuationToken,
      }));
      for (const object of page.Contents ?? []) {
        if (!object.Key) continue;
        const logicalKey = this.logical(object.Key);
        if (logicalKey == null) continue;
        const head = await this.head(logicalKey);
        if (head) results.push(head);
      }
      continuationToken = page.IsTruncated ? page.NextContinuationToken : undefined;
    } while (continuationToken);
    return results.sort((a, b) => a.key.localeCompare(b.key));
  }

  async delete(key: string): Promise<boolean> {
    const safeKey = normalizeBackupKey(key);
    const existing = await this.head(safeKey);
    if (!existing) return false;
    await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: this.physical(safeKey) }));
    return true;
  }
}

function isNotFound(error: unknown): boolean {
  const name = (error as { name?: string })?.name;
  const status = (error as { $metadata?: { httpStatusCode?: number } })?.$metadata?.httpStatusCode;
  return name === "NotFound" || name === "NoSuchKey" || status === 404;
}
