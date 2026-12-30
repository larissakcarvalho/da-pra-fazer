// Copia os arquivos estáticos para dist depois da compilação TypeScript.
import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
await mkdir("dist/assets", { recursive: true });
await cp("index.html", "dist/index.html");
await cp("src/styles.css", "dist/styles.css");
await cp("manifest.webmanifest", "dist/manifest.webmanifest");
// SEO básico: robots e sitemap vão para a raiz do site publicado.
await cp("robots.txt", "dist/robots.txt");
await cp("sitemap.xml", "dist/sitemap.xml");
await cp("sw.js", "dist/sw.js");
for (const arquivo of [
  "logo.svg",
  "ingredientes.jpg",
  "og.png",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-512.png",
  "apple-touch-icon.png",
]) {
  await cp(`assets/${arquivo}`, `dist/assets/${arquivo}`);
}
// Fotos ilustrativas por categoria de receita. No repositório elas ficam
// versionadas em base64 (assets/receitas/*.webp.b64) e o build restaura o
// WebP real em dist/assets/receitas/. O service worker não pré-cacheia
// essas fotos (~1,7 MB); elas entram no cache em uso, então precisam estar
// no dist para serem servidas.
await mkdir("dist/assets/receitas", { recursive: true });
for (const arquivo of await readdir("assets/receitas")) {
  if (arquivo.endsWith(".webp.b64")) {
    const base64 = await readFile(`assets/receitas/${arquivo}`, "utf8");
    const destino = arquivo.replace(/\.b64$/, "");
    await writeFile(
      `dist/assets/receitas/${destino}`,
      Buffer.from(base64.replace(/\s/g, ""), "base64"),
    );
  } else if (arquivo.endsWith(".webp")) {
    await cp(`assets/receitas/${arquivo}`, `dist/assets/receitas/${arquivo}`);
  }
}
// Fotos próprias por prato (assets/pratos/<id-da-receita>.webp), mesmo
// esquema das de categoria: versionadas em base64 (.webp.b64) e restauradas
// em dist/assets/pratos/. Geradas em lotes por culinária; receita sem foto
// própria usa a foto da categoria (fallback em src/lib/recipe-image.ts).
await mkdir("dist/assets/pratos", { recursive: true });
for (const arquivo of await readdir("assets/pratos").catch(() => [])) {
  if (arquivo.endsWith(".webp.b64")) {
    const base64 = await readFile(`assets/pratos/${arquivo}`, "utf8");
    const destino = arquivo.replace(/\.b64$/, "");
    await writeFile(
      `dist/assets/pratos/${destino}`,
      Buffer.from(base64.replace(/\s/g, ""), "base64"),
    );
  } else if (arquivo.endsWith(".webp")) {
    await cp(`assets/pratos/${arquivo}`, `dist/assets/pratos/${arquivo}`);
  }
}
// Fonte display hospedada no próprio site (assets/fontes/*.woff2.b64,
// mesmo esquema base64 das fotos): abrir o app não carrega recurso do
// Google nem de terceiros. O @font-face fica em src/styles.css.
await mkdir("dist/assets/fontes", { recursive: true });
for (const arquivo of await readdir("assets/fontes").catch(() => [])) {
  if (arquivo.endsWith(".woff2.b64")) {
    const base64 = await readFile(`assets/fontes/${arquivo}`, "utf8");
    const destino = arquivo.replace(/\.b64$/, "");
    await writeFile(
      `dist/assets/fontes/${destino}`,
      Buffer.from(base64.replace(/\s/g, ""), "base64"),
    );
  } else if (arquivo.endsWith(".woff2")) {
    await cp(`assets/fontes/${arquivo}`, `dist/assets/fontes/${arquivo}`);
  }
}
console.log("Build pronto em dist/");
