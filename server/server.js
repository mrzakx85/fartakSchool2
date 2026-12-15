import { existsSync } from "node:fs";
import path from "node:path";
import express from "express";
import multer from "multer";
import { PORT, ROOT, UPLOAD_DIR } from "./config.js";
import { auth } from "./auth.js";
import { news } from "./routes/news.js";
import { registrations } from "./routes/registrations.js";
import { uploads } from "./routes/uploads.js";

const app = express();
app.disable("x-powered-by");
if (process.env.TRUST_PROXY) app.set("trust proxy", Number(process.env.TRUST_PROXY));

app.use((req, res, next) => {
  res.set("X-Content-Type-Options", "nosniff");
  res.set("X-Frame-Options", "DENY");
  next();
});
app.use("/uploads", express.static(UPLOAD_DIR, { maxAge: "7d" }));
app.use(express.json({ limit: "100kb" }));

app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
app.use("/api/auth", auth);
app.use("/api/news", news);
app.use("/api/registrations", registrations);
app.use("/api/uploads", uploads);
app.use("/api", (req, res) => res.status(404).json({ error: "not found" }));

// Serve the built React app, if configured
if (process.env.STATIC_DIR) {
  const dist = path.resolve(ROOT, process.env.STATIC_DIR);
  if (existsSync(path.join(dist, "index.html"))) {
    app.use(express.static(dist));
    app.use((req, res, next) =>
      req.method === "GET" ? res.sendFile(path.join(dist, "index.html")) : next(),
    );
  } else console.warn(`STATIC_DIR has no index.html: ${dist}`);
}

app.use((err, req, res, next) => {
  const status = err instanceof multer.MulterError ? 400 : err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? "server error" : err.message });
});

app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
