import { createClient } from "@libsql/client";
import { TURSO_AUTH_TOKEN, TURSO_DATABASE_URL } from "./config.js";

const client = createClient({ url: TURSO_DATABASE_URL, authToken: TURSO_AUTH_TOKEN });

await client.executeMultiple(`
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

  CREATE TABLE IF NOT EXISTS hits (
    key     TEXT PRIMARY KEY,
    count   INTEGER NOT NULL,
    resetAt INTEGER NOT NULL
  );
`);

const query = (sql, args) => client.execute({ sql, args });

export const db = {
  all: async (sql, ...args) => (await query(sql, args)).rows,
  get: async (sql, ...args) => (await query(sql, args)).rows[0],
  run: (sql, ...args) => query(sql, args),
};
