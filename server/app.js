import express from "express";
import { auth } from "./auth.js";
import { news } from "./routes/news.js";
import { registrations } from "./routes/registrations.js";
import { uploads } from "./routes/uploads.js";

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1); // Vercel's proxy, needed for the real client IP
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

app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? "server error" : err.message });
});

export default app;
