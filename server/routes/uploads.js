import { handleUpload } from "@vercel/blob/client";
import { Router } from "express";
import { requireAdmin } from "../auth.js";

// SVG is left out on purpose: it can run scripts
const allowedContentTypes = [
  "image/jpeg", "image/png", "image/webp", "image/gif",
  "video/mp4", "video/webm", "video/ogg", "video/quicktime",
];

export const uploads = Router();

// Hands the browser a short-lived token for one upload
uploads.post("/", requireAdmin, async (req, res) => {
  const result = await handleUpload({
    body: req.body,
    request: req,
    onBeforeGenerateToken: async () => ({
      allowedContentTypes,
      maximumSizeInBytes: 50 * 1024 * 1024,
      addRandomSuffix: true,
    }),
  });
  res.json(result);
});
