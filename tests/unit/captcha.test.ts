import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Captcha } from "@/components/auth/captcha";

const render = (siteKey?: string) => renderToStaticMarkup(createElement(Captcha, { siteKey, onToken: () => {} }));

describe("Captcha", () => {
  it("não renderiza nada sem a chave do site", () => {
    expect(render()).toBe("");
  });

  it("renderiza o contêiner do widget com a chave recebida por prop", () => {
    expect(render("1x00000000000000000000AA")).toContain("<div");
  });
});
