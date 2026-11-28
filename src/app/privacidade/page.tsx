import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { PRIVACY, PRIVACY_SUMMARY } from "@/content/legal";

export const metadata: Metadata = {
  title: "Política de privacidade · Lyssxz",
  description: "Quais dados a Lyssxz guarda, por quê, com quem os divide e como apagar a sua conta.",
  alternates: { canonical: "/privacidade" },
};

export default function Page() {
  return <LegalPage title="Política de privacidade" summary={PRIVACY_SUMMARY} sections={PRIVACY} />;
}
