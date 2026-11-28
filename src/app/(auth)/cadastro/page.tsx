import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { githubEnabled, turnstileSiteKey } from "@/modules/auth/auth";
import { getSession } from "@/modules/auth/session";
import { SignUpForm } from "./sign-up-form";

export const metadata: Metadata = { title: "Criar conta · Lyssxz" };
export const dynamic = "force-dynamic"; // lê a sessão

export default async function Page() {
  if (await getSession()) redirect("/biblioteca");
  return <SignUpForm github={githubEnabled} captchaSiteKey={turnstileSiteKey()} />;
}
