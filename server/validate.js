export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const text = (value, name, { max = 200, required = true } = {}) => {
  const v = typeof value === "string" ? value.trim() : "";
  if (required && !v) throw new HttpError(400, `${name} is required`);
  if (v.length > max) throw new HttpError(400, `${name} is too long`);
  return v;
};

// Persian and Arabic digits -> English digits
export const digits = (v) =>
  v.replace(/[۰-۹٠-٩]/g, (d) => d.charCodeAt(0) & 15);

export const id = (value) => {
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n < 1) throw new HttpError(404, "not found");
  return n;
};
