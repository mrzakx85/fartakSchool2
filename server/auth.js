import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { db } from "./db.js";
import { ADMIN_PASSWORD, ADMIN_USERNAME, PRODUCTION } from "./config.js";
import { HttpError } from "./validate.js";

const COOKIE = "session";
const WEEK = 7 * 24 * 60 * 60 * 1000;
const cookie = { httpOnly: true, sameSite: "strict", secure: PRODUCTION, path: "/" };

const salt = randomBytes(16);
const hash = (password) => scryptSync(password, salt, 64);
const expected = hash(ADMIN_PASSWORD);
const sha = (token) => createHash("sha256").update(token).digest("hex");

const readToken = (req) =>
  req.headers.cookie
    ?.split(";")
    .map((c) => c.trim().split("="))
    .find(([name]) => name === COOKIE)?.[1];

export function requireAdmin(req, res, next) {
  const token = readToken(req);
  const session =
    token && db.prepare("SELECT expiresAt FROM sessions WHERE tokenHash = ?").get(sha(token));
  if (!session || session.expiresAt < Date.now()) throw new HttpError(401, "login required");
  next();
}

export const auth = Router();

const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
});

auth.post("/login", loginLimit, (req, res) => {
  const { username, password } = req.body ?? {};
  const ok =
    typeof password === "string" &&
    timingSafeEqual(hash(password), expected) &&
    username === ADMIN_USERNAME;
  if (!ok) throw new HttpError(401, "wrong username or password");

  db.prepare("DELETE FROM sessions WHERE expiresAt < ?").run(Date.now());
  const token = randomBytes(32).toString("hex");
  db.prepare("INSERT INTO sessions VALUES (?, ?)").run(sha(token), Date.now() + WEEK);
  res.cookie(COOKIE, token, { ...cookie, maxAge: WEEK }).json({ ok: true });
});

auth.post("/logout", (req, res) => {
  const token = readToken(req);
  if (token) db.prepare("DELETE FROM sessions WHERE tokenHash = ?").run(sha(token));
  res.clearCookie(COOKIE, cookie).json({ ok: true });
});
