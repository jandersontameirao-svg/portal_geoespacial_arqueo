import { describe, expect, it } from "vitest";
import { consumeBackupCode, generateBackupCodes, hashBackupCode, normalizeBackupCode, parseHashes, serializeHashes } from "./mfaBackupCodes";

describe("códigos de backup do MFA", () => {
  it("gera 10 códigos únicos com hashes correspondentes", () => {
    const { codes, hashes } = generateBackupCodes();
    expect(codes).toHaveLength(10);
    expect(new Set(codes).size).toBe(10);
    expect(hashes).toEqual(codes.map(hashBackupCode));
    expect(codes.every((c) => /^[0-9A-F]{10}$/.test(c))).toBe(true);
  });

  it("nunca guarda o texto puro, só o hash", () => {
    const { codes, hashes } = generateBackupCodes();
    const stored = serializeHashes(hashes);
    for (const code of codes) expect(stored).not.toContain(code);
  });

  it("consome um código válido uma única vez", () => {
    const { codes, hashes } = generateBackupCodes();
    let stored = serializeHashes(hashes);

    const first = consumeBackupCode(stored, codes[0]);
    expect(first.matched).toBe(true);
    expect(first.remainingHashes).toHaveLength(9);

    stored = serializeHashes(first.remainingHashes);
    const again = consumeBackupCode(stored, codes[0]);
    expect(again.matched).toBe(false);
    expect(again.remainingHashes).toHaveLength(9);
  });

  it("aceita código com espaços/hífens e caixa diferente", () => {
    const { codes, hashes } = generateBackupCodes();
    const stored = serializeHashes(hashes);
    const messy = ` ${codes[2].toLowerCase().slice(0, 5)}-${codes[2].toLowerCase().slice(5)} `;
    expect(normalizeBackupCode(messy)).toBe(codes[2]);
    expect(consumeBackupCode(stored, messy).matched).toBe(true);
  });

  it("rejeita código inexistente e tolera storage vazio/inválido", () => {
    const { hashes } = generateBackupCodes();
    expect(consumeBackupCode(serializeHashes(hashes), "DEADBEEF00").matched).toBe(false);
    expect(consumeBackupCode(null, "qualquer").matched).toBe(false);
    expect(parseHashes("não é json")).toEqual([]);
  });
});
