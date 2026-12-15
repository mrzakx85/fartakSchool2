import { randomUUID } from "node:crypto";
import { Router } from "express";
import multer from "multer";
import { requireAdmin } from "../auth.js";
import { UPLOAD_DIR } from "../config.js";
import { HttpError } from "../validate.js";

// SVG is left out on purpose: it can run scripts
const extensions = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/ogg": ".ogg",
  "video/quicktime": ".mov",
};

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, done) => done(null, randomUUID() + extensions[file.mimetype]),
  }),
  limits: { fileSize: 50 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, done) =>
    Object.hasOwn(extensions, file.mimetype)
      ? done(null, true)
      : done(new HttpError(415, "file type not allowed")),
});

export const uploads = Router();

uploads.post("/", requireAdmin, upload.single("file"), (req, res) => {
  if (!req.file) throw new HttpError(400, "no file");
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
});
