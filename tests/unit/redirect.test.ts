import { describe, expect, test } from "vitest";
import { safeNext } from "@/modules/auth/redirect";

describe("safeNext (destino depois do login)", () => {
  test("caminho interno passa igual", () => expect(safeNext("/biblioteca/x?a=1")).toBe("/biblioteca/x?a=1"));
  test.each([
    ["URL absoluta", "https://evil.com"],
    ["protocolo relativo", "//evil.com"],
    ["barra invertida", "/\\evil.com"],
    ["javascript:", "javascript:alert(1)"],
    ["vazio", ""],
    ["nulo", null],
    ["indefinido", undefined],
    ["controle depois da barra", "/\t/evil.com"],
  ])("%s vira /biblioteca", (_n, v) => expect(safeNext(v)).toBe("/biblioteca"));
});
