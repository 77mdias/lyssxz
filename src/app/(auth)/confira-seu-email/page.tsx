import type { Metadata } from "next";
import { CheckEmail } from "./check-email";

export const metadata: Metadata = { title: "Confira seu e-mail · Lyssxz" };

export default function Page() {
  return <CheckEmail />;
}
