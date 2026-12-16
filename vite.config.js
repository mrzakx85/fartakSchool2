import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: "/fartakSchool2/",
  server: {
    proxy: {
      "/api": "http://localhost:4000",
      "/uploads": "http://localhost:4000",
    },
    fs: {
      deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "fartak.db*"],
    },
  },
});
