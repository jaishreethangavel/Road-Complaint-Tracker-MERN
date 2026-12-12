// Purpose: Vite settings. The proxy forwards "/api" calls to the Express server,
// so the React code can call "/api/complaints" without worrying about ports or CORS.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { "/api": "http://localhost:5000" },
  },
});
