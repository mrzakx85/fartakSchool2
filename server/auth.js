import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { Router } from "express";
import { limit } from "./limit.js";
import { db } from "./db.js";
import { ADMIN_PASSWORD, ADMIN_USERNAME, PRODUCTION } from "./config.js";
import { HttpError } from "./validate.js";

const COOKIE = "session";
const WEEK = 7 * 24 * 60 * 60 * 1000;
const cookie = { httpOnly: true, sameSite: "strict", secure: PRODUCTION, path: "/" };

const salt = randomBytes(16);
const hash = (password) => scryptSync(password, salt, 64);
const expected = hash(ADMIN_PASSWORD);
// Keyed by the credentials, so changing the password signs everyone out
const sha = (token) =>
  createHmac("sha256", `${ADMIN_USERNAME}:${ADMIN_PASSWORD}`).update(token).digest("hex");

const readToken = (req) =>
  req.headers.cookie
    ?.split(";")
    .map((c) => c.trim().split("="))
    .find(([name]) => name === COOKIE)?.[1];

export async function requireAdmin(req, res, next) {
  const token = readToken(req);
  const session =
    token && (await db.get("SELECT expiresAt FROM sessions WHERE tokenHash = ?", sha(token)));
  if (!session || session.expiresAt < Date.now()) throw new HttpError(401, "login required");
  next();
}

export const auth = Router();

const loginLimit = limit("login", 10, 15 * 60 * 1000);

auth.post("/login", loginLimit, async (req, res) => {
  const { username, password } = req.body ?? {};
  const ok =
    typeof password === "string" &&
    timingSafeEqual(hash(password), expected) &&
    username === ADMIN_USERNAME;
  if (!ok) throw new HttpError(401, "wrong username or password");

  await db.run("DELETE FROM hits WHERE key = ?", req.limitKey);
  await db.run("DELETE FROM sessions WHERE expiresAt < ?", Date.now());
  const token = randomBytes(32).toString("hex");
  await db.run("INSERT INTO sessions VALUES (?, ?)", sha(token), Date.now() + WEEK);
  res.cookie(COOKIE, token, { ...cookie, maxAge: WEEK }).json({ ok: true });
});

auth.post("/logout", async (req, res) => {
  const token = readToken(req);
  if (token) await db.run("DELETE FROM sessions WHERE tokenHash = ?", sha(token));
  res.clearCookie(COOKIE, cookie).json({ ok: true });
});
