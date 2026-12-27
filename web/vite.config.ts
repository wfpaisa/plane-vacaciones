import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const target = `http://127.0.0.1:${process.env.PB_PORT ?? 8091}`;

export default defineConfig({
  root: here("."),
  plugins: [svelte(), {
    name: "vacaciones-offline",
    apply: "build",
    writeBundle() {
      const files = readdirSync(here("./dist"), { recursive: true, encoding: "utf8" })
        .filter(path => /\.(js|mjs|css|woff2|png|webmanifest|svg)$/.test(path) && !path.startsWith("avatars/"))
        .map(path => "/" + path).sort();
      files.push("/");
      const template = readFileSync(here("./sw.js"), "utf8");
      const hash = createHash("sha256").update(template);
      for (const file of files) hash.update(file).update(readFileSync(here("./dist" + (file === "/" ? "/index.html" : file))));
      writeFileSync(here("./dist/sw.js"), template.replace("__FILES__", JSON.stringify(files)).replace("__VERSION__", hash.digest("hex")));
    },
  }],
  resolve: { alias: { "@": here("./src") } },
  css: { devSourcemap: true },
  server: {
    port: Number(process.env.WEB_PORT ?? 3434),
    proxy: {
      "/api": { target, changeOrigin: true, ws: true },
      "/_": { target, changeOrigin: true },
    },
  },
  build: { outDir: here("./dist"), emptyOutDir: true, sourcemap: true },
});
