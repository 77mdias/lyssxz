import { defineConfig } from "drizzle-kit";

// Só para `pnpm db:pull`: gera src/db/schema.ts a partir do banco. As migrations são SQL do dbmate.
export default defineConfig({
  dialect: "postgresql",
  out: "./src/db",
  dbCredentials: {
    url: process.env.DATABASE_URL_OWNER ?? "postgres://postgres:postgres@localhost:5434/lyssxz",
  },
  tablesFilter: ["!schema_migrations"],
});
