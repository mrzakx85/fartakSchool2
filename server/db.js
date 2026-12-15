import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { DATA_DIR } from "./config.js";

export const db = new DatabaseSync(path.join(DATA_DIR, "fartak.db"));

db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS news (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    type      TEXT NOT NULL CHECK (type IN ('story','featured','card')),
    title     TEXT NOT NULL DEFAULT '',
    body      TEXT NOT NULL DEFAULT '',
    image     TEXT NOT NULL DEFAULT '',
    createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS registrations (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    name         TEXT NOT NULL,
    number       TEXT NOT NULL,
    level        TEXT NOT NULL,
    nationalCode TEXT NOT NULL,
    address      TEXT NOT NULL,
    status       TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','called','enrolled')),
    createdAt    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS sessions (
    tokenHash TEXT PRIMARY KEY,
    expiresAt INTEGER NOT NULL
  );

  -- Changing the password in .env signs everyone out on restart
  DELETE FROM sessions;
`);
