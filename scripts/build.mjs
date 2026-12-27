// Copia os arquivos estáticos para dist depois da compilação TypeScript.
import { cp, mkdir } from "node:fs/promises";
await mkdir("dist/assets", { recursive: true });
await cp("index.html", "dist/index.html");
await cp("src/styles.css", "dist/styles.css");
await cp("manifest.webmanifest", "dist/manifest.webmanifest");
await cp("sw.js", "dist/sw.js");
for (const arquivo of [
  "logo.svg",
  "ingredientes.svg",
  "og.png",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-512.png",
  "apple-touch-icon.png",
]) {
  await cp(`assets/${arquivo}`, `dist/assets/${arquivo}`);
}
console.log("Build pronto em dist/");
