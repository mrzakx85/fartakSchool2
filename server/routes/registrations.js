import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { db } from "../db.js";
import { requireAdmin } from "../auth.js";
import { HttpError, digits, id, text } from "../validate.js";

export const registrations = Router();

const find = (regId) => db.prepare("SELECT * FROM registrations WHERE id = ?").get(regId);

const submitLimit = rateLimit({ windowMs: 60 * 60 * 1000, limit: 10 });

// Public: the pre-registration form
registrations.post("/", submitLimit, (req, res) => {
  const body = req.body ?? {};
  const r = {
    name: text(body.name, "name", { max: 100 }),
    number: digits(text(body.number, "number", { max: 11 })),
    level: text(body.level, "level", { max: 50 }),
    nationalCode: digits(text(body.nationalCode, "nationalCode", { max: 10 })),
    address: text(body.address, "address", { max: 500 }),
  };
  if (!/^09\d{9}$/.test(r.number)) throw new HttpError(400, "invalid phone number");
  if (!/^\d{10}$/.test(r.nationalCode)) throw new HttpError(400, "invalid national code");

  db.prepare(
    "INSERT INTO registrations (name, number, level, nationalCode, address) VALUES (?, ?, ?, ?, ?)",
  ).run(r.name, r.number, r.level, r.nationalCode, r.address);
  res.status(201).json({ ok: true });
});

registrations.get("/", requireAdmin, (req, res) => {
  res.json(db.prepare("SELECT * FROM registrations ORDER BY id DESC").all());
});

// The admin panel only changes the status
registrations.put("/:id", requireAdmin, (req, res) => {
  const regId = id(req.params.id);
  const status = req.body?.status;
  if (!["new", "called", "enrolled"].includes(status)) throw new HttpError(400, "invalid status");
  db.prepare("UPDATE registrations SET status = ? WHERE id = ?").run(status, regId);
  const saved = find(regId);
  if (!saved) throw new HttpError(404, "not found");
  res.json(saved);
});
