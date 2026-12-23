import { Router } from "express";
import { del } from "@vercel/blob";
import { db } from "../db.js";
import { requireAdmin } from "../auth.js";
import { HttpError, id, text } from "../validate.js";

export const news = Router();

// Most items allowed per type (keep in sync with MAX in Admin.jsx)
const LIMITS = { story: 10, featured: 5, card: 5 };

// Is there room for one more of this type? (ignoring the item being edited)
async function hasRoom(type, exceptId = 0) {
  const { n } = await db.get("SELECT COUNT(*) AS n FROM news WHERE type = ? AND id != ?", type, exceptId);
  return n < LIMITS[type];
}

const find = async (newsId) =>
  await db.get("SELECT * FROM news WHERE id = ?", newsId);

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
    !/^https?:\/\/\S+$/.test(item.image)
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
  if (!URL.canParse(url) || !new URL(url).hostname.endsWith(".blob.vercel-storage.com")) return;
  if (await db.get("SELECT 1 FROM news WHERE image = ?", url)) return;
  await del(url).catch(console.error);
}

// Public, newest first
news.get("/", async (req, res) => {
  res.json(await db.all("SELECT * FROM news ORDER BY id DESC"));
});

news.post("/", requireAdmin, async (req, res) => {
  const n = parse(req.body);
  if (!(await hasRoom(n.type))) throw new HttpError(409, `${n.type} limit reached`);
  const { lastInsertRowid } = await db.run("INSERT INTO news (type, title, body, image) VALUES (?, ?, ?, ?)", n.type, n.title, n.body, n.image);
  res.status(201).json(await find(lastInsertRowid));
});

news.put("/:id", requireAdmin, async (req, res) => {
  const old = await find(id(req.params.id));
  if (!old) throw new HttpError(404, "not found");
  const n = parse(req.body);
  if (!(await hasRoom(n.type, old.id)))
    throw new HttpError(409, `${n.type} limit reached`);
  await db.run("UPDATE news SET type = ?, title = ?, body = ?, image = ? WHERE id = ?", n.type, n.title, n.body, n.image, old.id);
  if (old.image !== n.image) await removeUnused(old.image);
  res.json(await find(old.id));
});

news.delete("/:id", requireAdmin, async (req, res) => {
  const old = await find(id(req.params.id));
  if (!old) throw new HttpError(404, "not found");
  await db.run("DELETE FROM news WHERE id = ?", old.id);
  await removeUnused(old.image);
  res.json({ ok: true });
});
