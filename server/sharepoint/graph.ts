/**
 * Cliente Microsoft Graph "app-only" (sem usuário) para ler o SharePoint ATENA,
 * onde o Coletor IPHAN deposita os documentos já coletados.
 *
 * Autenticação: client-credentials com CERTIFICADO (JWT client assertion assinado
 * pela chave privada). Credencial perpétua — o certificado vale ~10 anos e não há
 * segredo para rotacionar. Permissão concedida no Azure: Microsoft Graph
 * `Sites.Selected` (application), com acesso de leitura atribuído SOMENTE ao site
 * ATENA (Graph `POST /sites/{siteId}/permissions`, role "read").
 *
 * A chave privada (.pem) NUNCA vai para o git nem para o Azure — fica apenas no
 * servidor do Geoportal, referenciada por caminho em variável de ambiente.
 */
import { readFileSync } from "node:fs";
import { X509Certificate, randomUUID } from "node:crypto";
import { importPKCS8, SignJWT } from "jose";

const GRAPH_ROOT = "https://graph.microsoft.com/v1.0";

interface SharePointConfig {
  tenantId: string;
  clientId: string;
  certPem: string;
  keyPem: string;
  siteId: string;
  /** Caminho relativo à raiz da biblioteca onde ficam as coleções (ex.: "COLETOR IPHAN"). Vazio = raiz. */
  rootPath: string;
}

let cachedConfig: SharePointConfig | null = null;

function readPemFromEnv(inlineVar: string, pathVar: string, label: string): string {
  const inline = process.env[inlineVar];
  if (inline && inline.includes("BEGIN")) return inline.replace(/\\n/g, "\n");
  const path = process.env[pathVar];
  if (path) {
    try {
      return readFileSync(path, "utf-8");
    } catch (error) {
      throw new Error(
        `Não foi possível ler ${label} em ${pathVar}=${path}: ${(error as Error).message}`,
      );
    }
  }
  throw new Error(
    `Credencial do SharePoint ausente: defina ${inlineVar} (PEM) ou ${pathVar} (caminho do arquivo .pem) para ${label}.`,
  );
}

export function getSharePointConfig(): SharePointConfig {
  if (cachedConfig) return cachedConfig;

  const tenantId =
    process.env.SHAREPOINT_TENANT_ID ?? "36258b53-0cc8-4b66-8f6d-154c2d827cfb";
  const clientId =
    process.env.SHAREPOINT_CLIENT_ID ?? "c5ccc3f6-37da-43fd-821a-360361dd3480";
  // siteId do ATENA (arqueogis). Pode ser sobrescrito por env.
  const siteId =
    process.env.SHAREPOINT_SITE_ID ??
    "arqueogis.sharepoint.com,0868dc02-bca2-42b3-bcb4-e72dfdc58e90,7550cbd9-11df-4e30-8f33-2805864940a5";
  const rootPath = (process.env.SHAREPOINT_ROOT_PATH ?? "").replace(/^\/+|\/+$/g, "");

  const certPem = readPemFromEnv(
    "SHAREPOINT_CERT_PEM",
    "SHAREPOINT_CERT_PATH",
    "certificado público",
  );
  const keyPem = readPemFromEnv(
    "SHAREPOINT_KEY_PEM",
    "SHAREPOINT_KEY_PATH",
    "chave privada",
  );

  cachedConfig = { tenantId, clientId, certPem, keyPem, siteId, rootPath };
  return cachedConfig;
}

/** Indica se a integração está configurada (há credencial) sem lançar erro. */
export function isSharePointConfigured(): boolean {
  try {
    getSharePointConfig();
    return true;
  } catch {
    return false;
  }
}

/** x5t = base64url do thumbprint SHA-1 do certificado (exigido pela Entra ID). */
function certThumbprintX5t(certPem: string): string {
  const cert = new X509Certificate(certPem);
  const hex = cert.fingerprint.replace(/:/g, ""); // "49:84:..." -> "4984..."
  return Buffer.from(hex, "hex").toString("base64url");
}

let tokenCache: { token: string; expiresAt: number } | null = null;

async function getAppToken(): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  if (tokenCache && tokenCache.expiresAt > now + 60) return tokenCache.token;

  const cfg = getSharePointConfig();
  const tokenEndpoint = `https://login.microsoftonline.com/${cfg.tenantId}/oauth2/v2.0/token`;

  const privateKey = await importPKCS8(cfg.keyPem, "RS256");
  const assertion = await new SignJWT({})
    .setProtectedHeader({ alg: "RS256", typ: "JWT", x5t: certThumbprintX5t(cfg.certPem) })
    .setIssuer(cfg.clientId)
    .setSubject(cfg.clientId)
    .setAudience(tokenEndpoint)
    .setJti(randomUUID())
    .setNotBefore(now)
    .setExpirationTime(now + 600)
    .sign(privateKey);

  const body = new URLSearchParams({
    client_id: cfg.clientId,
    scope: "https://graph.microsoft.com/.default",
    client_assertion_type: "urn:ietf:params:oauth:client-assertion-type:jwt-bearer",
    client_assertion: assertion,
    grant_type: "client_credentials",
  });

  const res = await fetch(tokenEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Falha ao obter token do SharePoint (${res.status}): ${text.slice(0, 500)}`);
  }
  const json = (await res.json()) as { access_token: string; expires_in: number };
  tokenCache = { token: json.access_token, expiresAt: now + (json.expires_in ?? 3600) };
  return tokenCache.token;
}

async function graphGet<T>(path: string): Promise<T> {
  const token = await getAppToken();
  const url = path.startsWith("http") ? path : `${GRAPH_ROOT}${path}`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Graph ${res.status} em ${path}: ${text.slice(0, 500)}`);
  }
  return (await res.json()) as T;
}

export interface SharePointItem {
  id: string;
  name: string;
  isFolder: boolean;
  childCount: number;
  size: number;
  isGeo: boolean;
}

interface DriveRef {
  driveId: string;
  rootItemId: string;
}

const GEO_EXTENSIONS = ["kml", "kmz", "geojson", "json", "zip", "shp"];

function isGeoName(name: string): boolean {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return GEO_EXTENSIONS.includes(ext);
}

let driveCache: DriveRef | null = null;

/** Resolve a biblioteca padrão do site ATENA e o item raiz de navegação (respeita SHAREPOINT_ROOT_PATH). */
async function resolveDrive(): Promise<DriveRef> {
  if (driveCache) return driveCache;
  const cfg = getSharePointConfig();
  const drive = await graphGet<{ id: string }>(`/sites/${cfg.siteId}/drive?$select=id`);
  const driveId = drive.id;

  let rootItemId: string;
  if (cfg.rootPath) {
    const encoded = cfg.rootPath
      .split("/")
      .map((seg) => encodeURIComponent(seg))
      .join("/");
    const item = await graphGet<{ id: string }>(`/drives/${driveId}/root:/${encoded}?$select=id`);
    rootItemId = item.id;
  } else {
    const root = await graphGet<{ id: string }>(`/drives/${driveId}/root?$select=id`);
    rootItemId = root.id;
  }
  driveCache = { driveId, rootItemId };
  return driveCache;
}

interface GraphDriveItem {
  id: string;
  name: string;
  size?: number;
  folder?: { childCount?: number };
  file?: unknown;
}

function mapItem(it: GraphDriveItem): SharePointItem {
  const isFolder = Boolean(it.folder);
  return {
    id: it.id,
    name: it.name,
    isFolder,
    childCount: it.folder?.childCount ?? 0,
    size: it.size ?? 0,
    isGeo: !isFolder && isGeoName(it.name),
  };
}

async function listChildrenByItemId(driveId: string, itemId: string): Promise<SharePointItem[]> {
  const items: SharePointItem[] = [];
  let url: string | null = `/drives/${driveId}/items/${itemId}/children?$select=id,name,size,folder,file&$top=200`;
  let guard = 0;
  while (url && guard < 50) {
    const page: { value: GraphDriveItem[]; "@odata.nextLink"?: string } = await graphGet(url);
    for (const it of page.value) items.push(mapItem(it));
    url = page["@odata.nextLink"] ?? null;
    guard += 1;
  }
  // Pastas primeiro, depois alfabético (pt-BR).
  items.sort((a, b) => {
    if (a.isFolder !== b.isFolder) return a.isFolder ? -1 : 1;
    return a.name.localeCompare(b.name, "pt-BR");
  });
  return items;
}

/** Lista o conteúdo da raiz de navegação (coleções). */
export async function listRoot(): Promise<{ driveId: string; items: SharePointItem[] }> {
  const { driveId, rootItemId } = await resolveDrive();
  const items = await listChildrenByItemId(driveId, rootItemId);
  return { driveId, items };
}

/** Lista o conteúdo de uma pasta pelo id do item. */
export async function listFolder(
  driveId: string,
  itemId: string,
): Promise<{ driveId: string; items: SharePointItem[] }> {
  const items = await listChildrenByItemId(driveId, itemId);
  return { driveId, items };
}

/** Arquivo geoespacial achatado (sem precisar navegar), com o processo de origem. */
export interface GeoFileEntry extends SharePointItem {
  /** Nome do processo (pasta) de onde o arquivo veio, para dar contexto na lista. */
  processName: string;
}

// Cache do resultado da varredura "só georreferenciados" por pasta (coleção/processo).
const geoScanCache = new Map<string, GeoFileEntry[]>();

/**
 * Varre uma pasta (tipicamente uma coleção, ex.: "Zanettini") e devolve uma lista
 * PLANA só com os arquivos geoespaciais que estão nas subpastas "Georreferenciados"
 * de cada processo — ignorando os "Documentos". Barato: usa 1 chamada com
 * `$expand=children` para achar as pastas Georreferenciados e só então entra nelas;
 * o resultado é cacheado por pasta. Microsoft Graph não cobra por chamada.
 */
export async function listCollectionGeo(
  driveId: string,
  folderItemId: string,
): Promise<GeoFileEntry[]> {
  const cacheKey = `${driveId}|${folderItemId}`;
  const cached = geoScanCache.get(cacheKey);
  if (cached) return cached;

  // Passo 1: lista os processos + seus filhos imediatos (Documentos/Georreferenciados)
  // numa só varredura, via $expand=children. Identifica as pastas "Georreferenciados".
  const geoFolders: { processName: string; folderId: string }[] = [];
  let url: string | null =
    `/drives/${driveId}/items/${folderItemId}/children` +
    `?$select=id,name,folder&$expand=children($select=id,name,folder,file,size)&$top=100`;
  let guard = 0;
  while (url && guard < 50) {
    const page: {
      value: Array<GraphDriveItem & { children?: GraphDriveItem[] }>;
      "@odata.nextLink"?: string;
    } = await graphGet(url);
    for (const proc of page.value) {
      if (!proc.folder) continue; // no nível da coleção, só nos interessam pastas (processos)
      for (const child of proc.children ?? []) {
        if (child.folder && /georreferenciad/i.test(child.name)) {
          geoFolders.push({ processName: proc.name, folderId: child.id });
        }
      }
    }
    url = page["@odata.nextLink"] ?? null;
    guard += 1;
  }

  // Passo 2: entra em cada "Georreferenciados" e coleta os arquivos geo (1 chamada cada).
  const results: GeoFileEntry[] = [];
  for (const gf of geoFolders) {
    const items = await listChildrenByItemId(driveId, gf.folderId);
    for (const it of items) {
      if (!it.isFolder && it.isGeo) {
        results.push({ ...it, processName: gf.processName });
      } else if (it.isFolder) {
        // Georreferenciados com subpastas: desce um nível a mais.
        const sub = await listChildrenByItemId(driveId, it.id);
        for (const s of sub) {
          if (!s.isFolder && s.isGeo) {
            results.push({ ...s, processName: `${gf.processName} / ${it.name}` });
          }
        }
      }
    }
  }

  results.sort(
    (a, b) =>
      a.processName.localeCompare(b.processName, "pt-BR") ||
      a.name.localeCompare(b.name, "pt-BR"),
  );
  geoScanCache.set(cacheKey, results);
  return results;
}

/** Baixa o conteúdo bruto de um arquivo pelo id do item. */
export async function downloadItem(driveId: string, itemId: string): Promise<Buffer> {
  const token = await getAppToken();
  const res = await fetch(`${GRAPH_ROOT}/drives/${driveId}/items/${itemId}/content`, {
    headers: { Authorization: `Bearer ${token}` },
    redirect: "follow",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Falha ao baixar arquivo do SharePoint (${res.status}): ${text.slice(0, 300)}`);
  }
  const arrayBuffer = await res.arrayBuffer();
  return Buffer.from(arrayBuffer);
}
