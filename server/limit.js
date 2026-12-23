import { db } from "./db.js";
import { HttpError } from "./validate.js";

// Counted in the database: serverless instances do not share memory
export const limit = (name, max, windowMs) => async (req, res, next) => {
  req.limitKey = `${name}:${req.ip}`;
  const now = Date.now();
  const { count } = await db.get(
    `INSERT INTO hits VALUES (?1, 1, ?2)
     ON CONFLICT(key) DO UPDATE SET
       count = CASE WHEN resetAt < ?3 THEN 1 ELSE count + 1 END,
       resetAt = CASE WHEN resetAt < ?3 THEN ?2 ELSE resetAt END
     RETURNING count`,
    req.limitKey,
    now + windowMs,
    now,
  );
  if (count > max) throw new HttpError(429, "too many requests, try later");
  next();
};
