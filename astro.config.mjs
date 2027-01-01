import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://howtheygotin.sergushkin.dev",
  output: "static",
  trailingSlash: "never",
  build: {
    format: "directory",
  },
});
