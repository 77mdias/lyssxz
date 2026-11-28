import type { Metadata } from "next";
import { ExpiredReset, NewPasswordForm } from "./new-password-form";

export const metadata: Metadata = { title: "Nova senha · Lyssxz" };

/** O Better Auth manda para cá com `?token=`; link vencido ou usado volta com `?error=INVALID_TOKEN`. */
export default async function Page({ searchParams }: PageProps<"/recuperar-senha/nova">) {
  const { token, error } = await searchParams;
  if (error || typeof token !== "string" || !token) return <ExpiredReset />;
  return <NewPasswordForm token={token} />;
}
