import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// If you deploy to a GitHub Pages PROJECT site (username.github.io/repo-name),
// change base to "/repo-name/". Vercel, Netlify and user/org Pages sites use "/".
export default defineConfig({
  plugins: [react()],
  base: "/",
  server: {
    host: true,
  },
  build: {
    target: "es2020",
    cssCodeSplit: true,
  },
});
