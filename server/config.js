export const PRODUCTION = process.env.NODE_ENV === "production";
export const { ADMIN_USERNAME, ADMIN_PASSWORD, TURSO_DATABASE_URL, TURSO_AUTH_TOKEN } = process.env;

if (!ADMIN_USERNAME || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 10)
  throw new Error("Set ADMIN_USERNAME and ADMIN_PASSWORD (10+ characters)");
if (!TURSO_DATABASE_URL) throw new Error("Set TURSO_DATABASE_URL");
