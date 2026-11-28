import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // imagem de produção (Dockerfile, alvo `prod`): server.js mínimo, sem node_modules de desenvolvimento
  output: "standalone",
  // sem o cabeçalho x-powered-by: não conta a ninguém de fora o que roda aqui
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
