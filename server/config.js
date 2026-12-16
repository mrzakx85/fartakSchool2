import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const STORAGE = process.env.STORAGE_DIR || ROOT;
export const DATA_DIR = path.join(STORAGE, "data");
export const UPLOAD_DIR = path.join(STORAGE, "uploads");
mkdirSync(DATA_DIR, { recursive: true });
mkdirSync(UPLOAD_DIR, { recursive: true });

export const PORT = Number(process.env.PORT) || 4000;
export const PRODUCTION = process.env.NODE_ENV === "production";
export const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

if (!ADMIN_USERNAME || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 10) {
  console.error(
    "Set ADMIN_USERNAME and ADMIN_PASSWORD (10+ characters) in .env",
  );
  process.exit(1);
}
