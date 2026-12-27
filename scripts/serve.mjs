// Servidor local simples para desenvolvimento, sem dependências externas.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
const tipos = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png" };
const porta = Number(process.env.PORT ?? 4173);
createServer(async (req, res) => {
  const caminho = normalize(decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname));
  const arquivo = join("dist", caminho === "/" ? "index.html" : caminho);
  try {
    const conteudo = await readFile(arquivo);
    res.writeHead(200, { "content-type": tipos[extname(arquivo)] ?? "application/octet-stream" });
    res.end(conteudo);
  } catch { res.writeHead(404); res.end("Não encontrado"); }
}).listen(porta, () => console.log(`Dá pra Fazer em http://localhost:${porta}`));
