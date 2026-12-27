// Copia os arquivos estáticos para dist depois da compilação TypeScript.
import { cp, mkdir } from "node:fs/promises";
await mkdir("dist/assets", { recursive: true });
await cp("index.html", "dist/index.html");
await cp("src/styles.css", "dist/styles.css");
await cp("assets/logo.svg", "dist/assets/logo.svg");
await cp("assets/ingredientes.svg", "dist/assets/ingredientes.svg");
console.log("Build pronto em dist/");
