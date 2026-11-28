import { customType } from "drizzle-orm/pg-core";

// O drizzle-kit pull não conhece o tipo citext; o script db:pull troca `unknown(` por este tipo.
export const citext = customType<{ data: string }>({ dataType: () => "citext" });
