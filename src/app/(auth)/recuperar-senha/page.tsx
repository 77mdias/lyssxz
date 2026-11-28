import type { Metadata } from "next";
import { RequestReset } from "./request-reset";

export const metadata: Metadata = { title: "Recuperar senha · Lyssxz" };

export default function Page() {
  return <RequestReset />;
}
