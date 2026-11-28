import { citext } from "./citext"
import { pgTable, check, text, jsonb, timestamp, unique, uuid, boolean, index, foreignKey, integer, bigint, pgPolicy } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const appSetting = pgTable("app_setting", {
	key: text().primaryKey().notNull(),
	value: jsonb().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("app_setting_key_check", sql`key ~ '^[a-z][a-z0-9_]{2,60}$'::text`),
	check("app_setting_value_check", sql`jsonb_typeof(value) = ANY (ARRAY['number'::text, 'string'::text, 'boolean'::text])`),
]);

export const user = pgTable("user", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	name: text().notNull(),
	email: text().notNull(),
	emailVerified: boolean().notNull(),
	image: text(),
	createdAt: timestamp({ withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	twoFactorEnabled: boolean().default(false),
}, (table) => [
	unique("user_email_key").on(table.email),
]);

export const session = pgTable("session", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	expiresAt: timestamp({ withTimezone: true, mode: 'string' }).notNull(),
	token: text().notNull(),
	createdAt: timestamp({ withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ withTimezone: true, mode: 'string' }).notNull(),
	ipAddress: text(),
	userAgent: text(),
	userId: uuid().notNull(),
}, (table) => [
	index("session_userId_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "session_userId_fkey"
		}).onDelete("cascade"),
	unique("session_token_key").on(table.token),
]);

export const account = pgTable("account", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	accountId: text().notNull(),
	providerId: text().notNull(),
	userId: uuid().notNull(),
	accessToken: text(),
	refreshToken: text(),
	idToken: text(),
	accessTokenExpiresAt: timestamp({ withTimezone: true, mode: 'string' }),
	refreshTokenExpiresAt: timestamp({ withTimezone: true, mode: 'string' }),
	scope: text(),
	password: text(),
	createdAt: timestamp({ withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ withTimezone: true, mode: 'string' }).notNull(),
}, (table) => [
	index("account_userId_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "account_userId_fkey"
		}).onDelete("cascade"),
]);

export const verification = pgTable("verification", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	identifier: text().notNull(),
	value: text().notNull(),
	expiresAt: timestamp({ withTimezone: true, mode: 'string' }).notNull(),
	createdAt: timestamp({ withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
}, (table) => [
	index("verification_identifier_idx").using("btree", table.identifier.asc().nullsLast().op("text_ops")),
]);

export const rateLimit = pgTable("rateLimit", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	key: text().notNull(),
	count: integer().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	lastRequest: bigint({ mode: "number" }).notNull(),
}, (table) => [
	unique("rateLimit_key_key").on(table.key),
]);

export const twoFactor = pgTable("twoFactor", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	secret: text().notNull(),
	backupCodes: text().notNull(),
	userId: uuid().notNull(),
	verified: boolean(),
	failedVerificationCount: integer(),
	lockedUntil: timestamp({ withTimezone: true, mode: 'string' }),
}, (table) => [
	index("twoFactor_secret_idx").using("btree", table.secret.asc().nullsLast().op("text_ops")),
	index("twoFactor_userId_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "twoFactor_userId_fkey"
		}).onDelete("cascade"),
]);

export const signupInvite = pgTable("signup_invite", {
	email: citext("email").primaryKey().notNull(),
	note: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("signup_invite_email_check", sql`length((email)::text) <= 254`),
	check("signup_invite_note_check", sql`length(note) <= 200`),
]);

export const analyticsEvent = pgTable("analytics_event", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity({ name: "analytics_event_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	name: text().notNull(),
	userId: uuid("user_id"),
	occurredAt: timestamp("occurred_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	props: jsonb().default({}).notNull(),
}, (table) => [
	index("analytics_event_name_time_idx").using("btree", table.name.asc().nullsLast().op("text_ops"), table.occurredAt.asc().nullsLast().op("text_ops")),
	index("analytics_event_user_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")).where(sql`(user_id IS NOT NULL)`),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "analytics_event_user_id_fkey"
		}).onDelete("set null"),
	check("analytics_event_name_check", sql`name ~ '^[a-z][a-z_]{2,60}$'::text`),
	check("analytics_event_props_check", sql`(jsonb_typeof(props) = 'object'::text) AND (pg_column_size(props) <= 4096)`),
]);

export const userProfile = pgTable("user_profile", {
	userId: uuid("user_id").primaryKey().notNull(),
	termsVersion: text("terms_version").notNull(),
	termsAcceptedAt: timestamp("terms_accepted_at", { withTimezone: true, mode: 'string' }).notNull(),
	isAdmin: boolean("is_admin").default(false).notNull(),
	extractionAllowed: boolean("extraction_allowed").default(false).notNull(),
	notifyJobDone: boolean("notify_job_done").default(true).notNull(),
	welcomeUsedAt: timestamp("welcome_used_at", { withTimezone: true, mode: 'string' }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "user_profile_user_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("user_profile_own_update", { as: "permissive", for: "update", to: ["app_user"], using: sql`(user_id = ( SELECT current_app_user_id() AS current_app_user_id))`, withCheck: sql`(user_id = ( SELECT current_app_user_id() AS current_app_user_id))`  }),
	pgPolicy("user_profile_own_select", { as: "permissive", for: "select", to: ["app_user"] }),
	check("user_profile_terms_version_check", sql`(length(terms_version) >= 1) AND (length(terms_version) <= 20)`),
]);
