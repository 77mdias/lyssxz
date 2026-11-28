import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { TERMS, TERMS_SUMMARY } from "@/content/legal";

export const metadata: Metadata = {
  title: "Termos de uso · Lyssxz",
  description: "As regras de uso da Lyssxz: captura privada, que expira e nunca tem link público.",
  alternates: { canonical: "/termos" },
};

export default function Page() {
  return <LegalPage title="Termos de uso" summary={TERMS_SUMMARY} sections={TERMS} />;
}
