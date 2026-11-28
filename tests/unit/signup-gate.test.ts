import { describe, expect, it } from "vitest";
import { normalizeEmail } from "@/modules/auth/signup-gate";

describe("normalizeEmail", () => {
  it("tira espaços e passa para minúsculas", () => {
    expect(normalizeEmail(" Rafa@Exemplo.com ")).toBe("rafa@exemplo.com");
  });
});
