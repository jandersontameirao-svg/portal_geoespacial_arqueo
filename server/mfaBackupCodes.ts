import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Códigos de backup do MFA: gerados com entropia forte (crypto), guardados
 * apenas como hash SHA-256 (nunca em texto puro) e consumidos de forma
 * use-once. Como são aleatórios e de alta entropia, SHA-256 sem salt é
 * adequado — mesma prática de tokens/chaves de API.
 */

const CODE_COUNT = 10;
const CODE_BYTES = 5; // 10 caracteres hex

/** Normaliza o código digitado: remove espaços/hífens e padroniza maiúsculas. */
export function normalizeBackupCode(code: string): string {
  return code.replace(/[\s-]/g, "").toUpperCase();
}

export function hashBackupCode(code: string): string {
  return createHash("sha256").update(normalizeBackupCode(code)).digest("hex");
}

/** Gera códigos em texto puro (para mostrar uma vez) e seus hashes (para guardar). */
export function generateBackupCodes(count = CODE_COUNT): { codes: string[]; hashes: string[] } {
  const codes = Array.from({ length: count }, () => randomBytes(CODE_BYTES).toString("hex").toUpperCase());
  return { codes, hashes: codes.map(hashBackupCode) };
}

export function serializeHashes(hashes: string[]): string {
  return JSON.stringify(hashes);
}

export function parseHashes(stored: string | null | undefined): string[] {
  if (!stored) return [];
  try {
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed.filter((h): h is string => typeof h === "string") : [];
  } catch {
    return [];
  }
}

function hashesEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

/**
 * Verifica um código contra os hashes guardados. Se casar, retorna os hashes
 * restantes (sem o consumido) para persistir — uso único. Não casou:
 * matched=false e os hashes inalterados.
 */
export function consumeBackupCode(stored: string | null | undefined, code: string): { matched: boolean; remainingHashes: string[] } {
  const hashes = parseHashes(stored);
  const target = hashBackupCode(code);
  const index = hashes.findIndex((h) => hashesEqual(h, target));
  if (index === -1) return { matched: false, remainingHashes: hashes };
  const remainingHashes = hashes.filter((_, i) => i !== index);
  return { matched: true, remainingHashes };
}
