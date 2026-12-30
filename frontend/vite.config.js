import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // /api wali requests backend par jaati hain, isliye CORS ki zarurat nahi
  server: { proxy: { "/api": "http://localhost:8080" } },
});
