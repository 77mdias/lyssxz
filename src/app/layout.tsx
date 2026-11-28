import type { Metadata } from "next";
import { JetBrains_Mono, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

// Um peso só na grotesca; a mono é a voz da medida (DESIGN.md §3).
const schibsted = Schibsted_Grotesk({ subsets: ["latin"], weight: "400", variable: "--font-schibsted", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: "400", variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  title: "Lyssxz: todo site vira medida",
  description: "Cole o link de um site. A Lyssxz captura, mede e escreve o design system para você estudar e construir o seu.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${schibsted.variable} ${jetbrains.variable}`}>
      <body>
        <a
          href="#conteudo"
          className="fixed top-2 left-2 z-10 -translate-y-20 rounded-pill bg-surface-2 px-4 py-2 focus:translate-y-0"
        >
          Pular para o conteúdo
        </a>
        {children}
      </body>
    </html>
  );
}
