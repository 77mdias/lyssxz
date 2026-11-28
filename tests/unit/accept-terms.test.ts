import { describe, expect, test, vi } from "vitest";

const set = vi.fn();
vi.mock("next/headers", () => ({ cookies: async () => ({ set }) }));

describe("acceptTerms (cookie do aceite antes do GitHub)", () => {
  test("cookie assinado, httpOnly e de 5 minutos", async () => {
    const { acceptTerms } = await import("@/modules/auth/actions");
    const { TERMS_COOKIE, termsCookieValue } = await import("@/modules/auth/auth");
    await acceptTerms();
    expect(set).toHaveBeenCalledWith(
      TERMS_COOKIE,
      termsCookieValue(),
      expect.objectContaining({ httpOnly: true, sameSite: "lax", path: "/", maxAge: 300 }),
    );
  });
});
