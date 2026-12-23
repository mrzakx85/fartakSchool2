import { upload } from "@vercel/blob/client";

const BASE = "/api";

async function request(path, method = "GET", data) {
  const isFile = data instanceof FormData;
  const res = await fetch(`${BASE}/${path}`, {
    method,
    // The browser sets the multipart header for files itself
    headers:
      data && !isFile ? { "Content-Type": "application/json" } : undefined,
    body: data && (isFile ? data : JSON.stringify(data)),
  });
  if (res.status === 401 && path !== "auth/login")
    window.location.assign("/Login");
  if (!res.ok) {
    const error = new Error(`${method} ${path}: ${res.status}`);
    error.status = res.status;
    throw error;
  }
  return res.json();
}

export const getNews = () => request("news");
export const addNews = (item) => request("news", "POST", item);
export const updateNews = (item) => request(`news/${item.id}`, "PUT", item);
export const deleteNews = (id) => request(`news/${id}`, "DELETE");

// The file goes straight to Vercel Blob; our API only authorizes it
export const uploadMedia = (file) =>
  upload(file.name, file, {
    access: "public",
    handleUploadUrl: `${BASE}/uploads`,
    multipart: file.size > 5 * 1024 * 1024,
  });

export const getRegistrations = () => request("registrations");
export const addRegistration = (data) => request("registrations", "POST", data);
export const updateRegistration = (item) =>
  request(`registrations/${item.id}`, "PUT", item);

export const deleteRegistration = (id) =>
  request(`registrations/${id}`, "DELETE");

export const login = (data) => request("auth/login", "POST", data);
export const logout = () => request("auth/logout", "POST");
