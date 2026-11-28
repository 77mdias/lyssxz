import type { Metadata } from "next";
import { turnstileSiteKey } from "@/modules/auth/auth";
import { RequestReset } from "./request-reset";

export const metadata: Metadata = { title: "Recuperar senha · Lyssxz" };
export const dynamic = "force-dynamic"; // a chave do captcha é lida em execução, não no build

export default function Page() {
  return <RequestReset captchaSiteKey={turnstileSiteKey()} />;
}
