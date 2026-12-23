import { Router } from "express";
import { limit } from "../limit.js";
import { db } from "../db.js";
import { requireAdmin } from "../auth.js";
import { HttpError, digits, id, text } from "../validate.js";

export const registrations = Router();

const find = async (regId) =>
  await db.get("SELECT * FROM registrations WHERE id = ?", regId);

const submitLimit = limit("register", 10, 60 * 60 * 1000);

// Public: the pre-registration form
registrations.post("/", submitLimit, async (req, res) => {
  const body = req.body ?? {};
  const r = {
    name: text(body.name, "name", { max: 100 }),
    number: digits(text(body.number, "number", { max: 11 })),
    level: text(body.level, "level", { max: 50 }),
    nationalCode: digits(text(body.nationalCode, "nationalCode", { max: 10 })),
    address: text(body.address, "address", { max: 500 }),
  };
  if (!/^09\d{9}$/.test(r.number))
    throw new HttpError(400, "invalid phone number");
  if (!/^\d{10}$/.test(r.nationalCode))
    throw new HttpError(400, "invalid national code");

  if (
    await db.get("SELECT 1 FROM registrations WHERE nationalCode = ?", r.nationalCode)
  )
    throw new HttpError(409, "already registered");

  await db.run("INSERT INTO registrations (name, number, level, nationalCode, address) VALUES (?, ?, ?, ?, ?)", r.name, r.number, r.level, r.nationalCode, r.address);
  res.status(201).json({ ok: true });
});

registrations.get("/", requireAdmin, async (req, res) => {
  res.json(await db.all("SELECT * FROM registrations ORDER BY id DESC"));
});

// The admin panel only changes the status
registrations.put("/:id", requireAdmin, async (req, res) => {
  const regId = id(req.params.id);
  const status = req.body?.status;
  if (!["new", "called", "enrolled"].includes(status))
    throw new HttpError(400, "invalid status");
  await db.run("UPDATE registrations SET status = ? WHERE id = ?", status,
    regId);
  const saved = await find(regId);
  if (!saved) throw new HttpError(404, "not found");
  res.json(saved);
});

// Only requests that have been followed up can be deleted
registrations.delete("/:id", requireAdmin, async (req, res) => {
  const saved = await find(id(req.params.id));
  if (!saved) throw new HttpError(404, "not found");
  if (!["called", "enrolled"].includes(saved.status))
    throw new HttpError(409, "a new request cannot be deleted");
  await db.run("DELETE FROM registrations WHERE id = ?", saved.id);
  res.json({ ok: true });
});
