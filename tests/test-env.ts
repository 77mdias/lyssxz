// Valores fixos de desenvolvimento para os testes. Não são segredos: os segredos do app chegam em tempo de execução.
const host = process.env.TEST_DB_HOST ?? "localhost:5434";
const db = "lyssxz_test";

export const testEnv: Record<string, string> = {
  DATABASE_URL_OWNER: `postgres://postgres:postgres@${host}/${db}`,
  DATABASE_URL: `postgres://app_user:app_user@${host}/${db}`,
  DATABASE_URL_SYSTEM: `postgres://app_system:app_system@${host}/${db}`,
};
