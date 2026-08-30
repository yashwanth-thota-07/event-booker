import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    proxy: {
      "/register": "http://localhost:3000",
      "/login": "http://localhost:3000",
"/registerSeller": "http://localhost:3000",
    "/loginSeller": "http://localhost:3000",
    "/seller": "http://localhost:3000",
    "/posts": "http://localhost:3000",
      "/create-order": "http://localhost:3000",
      "/verify-payment": "http://localhost:3000",
      "/home": "http://localhost:3000",
      "/my-tickets": "http://localhost:3000",
      "/saved": "http://localhost:3000",
    },
  },
});
