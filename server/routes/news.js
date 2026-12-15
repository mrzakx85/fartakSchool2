import { Router } from "express";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { db } from "../db.js";
import { requireAdmin } from "../auth.js";
import { UPLOAD_DIR } from "../config.js";
import { HttpError, id, text } from "../validate.js";

export const news = Router();

// Most items allowed per type (keep in sync with MAX in Admin.jsx)
const LIMITS = { story: 10, featured: 5, card: 5 };

// Is there room for one more of this type? (ignoring the item being edited)
function hasRoom(type, exceptId = 0) {
  const { n } = db
    .prepare("SELECT COUNT(*) AS n FROM news WHERE type = ? AND id != ?")
    .get(type, exceptId);
  return n < LIMITS[type];
}

const find = (newsId) =>
  db.prepare("SELECT * FROM news WHERE id = ?").get(newsId);

function parse(input = {}) {
  const type = input.type;
  if (!["story", "featured", "card"].includes(type))
    throw new HttpError(400, "invalid type");

  const item = {
    type,
    title: text(input.title, "title", { required: type !== "story" }),
    body: type === "card" ? text(input.body, "body", { max: 10000 }) : "",
    image: type === "featured" ? "" : text(input.image, "media", { max: 2000 }),
  };
  if (
    item.image &&
    !/^(\/uploads\/[\w-]+\.\w+|https?:\/\/\S+)$/.test(item.image)
  )
    throw new HttpError(400, "invalid media link");
  if (
    type === "card" &&
    /\.(mp4|webm|ogg|mov)$/i.test(item.image.split(/[?#]/)[0])
  )
    throw new HttpError(400, "a card needs a picture");
  return item;
}

// Delete an uploaded file once no news item uses it
async function removeUnused(url) {
  if (!url?.startsWith("/uploads/")) return;
  if (db.prepare("SELECT 1 FROM news WHERE image = ?").get(url)) return;
  await unlink(path.join(UPLOAD_DIR, path.basename(url))).catch(() => {});
}

// Public, newest first
news.get("/", (req, res) => {
  res.json(db.prepare("SELECT * FROM news ORDER BY id DESC").all());
});

news.post("/", requireAdmin, (req, res) => {
  const n = parse(req.body);
  if (!hasRoom(n.type)) throw new HttpError(409, `${n.type} limit reached`);
  const { lastInsertRowid } = db
    .prepare("INSERT INTO news (type, title, body, image) VALUES (?, ?, ?, ?)")
    .run(n.type, n.title, n.body, n.image);
  res.status(201).json(find(lastInsertRowid));
});

news.put("/:id", requireAdmin, async (req, res) => {
  const old = find(id(req.params.id));
  if (!old) throw new HttpError(404, "not found");
  const n = parse(req.body);
  if (!hasRoom(n.type, old.id))
    throw new HttpError(409, `${n.type} limit reached`);
  db.prepare(
    "UPDATE news SET type = ?, title = ?, body = ?, image = ? WHERE id = ?",
  ).run(n.type, n.title, n.body, n.image, old.id);
  if (old.image !== n.image) await removeUnused(old.image);
  res.json(find(old.id));
});

news.delete("/:id", requireAdmin, async (req, res) => {
  const old = find(id(req.params.id));
  if (!old) throw new HttpError(404, "not found");
  db.prepare("DELETE FROM news WHERE id = ?").run(old.id);
  await removeUnused(old.image);
  res.json({ ok: true });
});
