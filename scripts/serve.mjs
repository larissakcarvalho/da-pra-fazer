// Servidor local simples para desenvolvimento, sem dependências externas.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
// Sem o MIME certo o navegador pode recusar a imagem (webp/jpg) ou o módulo.
const tipos = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".json": "application/json", ".map": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon", ".woff2": "font/woff2", ".xml": "application/xml; charset=utf-8", ".txt": "text/plain; charset=utf-8" };
const porta = Number(process.env.PORT ?? 4173);
// Raiz servida, já resolvida: nada fora de dist/ pode ser lido, nem
// com "/../" no caminho (path traversal). É servidor de
// desenvolvimento, mas ele pode ficar exposto na rede local.
const raiz = resolve("dist");
createServer(async (req, res) => {
  let caminho;
  try {
    caminho = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
  } catch {
    res.writeHead(400); res.end("Pedido inválido"); return;
  }
  // Pasta (páginas de pares) serve o index.html de dentro dela.
  const relativo = caminho.endsWith("/") ? join(caminho, "index.html") : caminho;
  const arquivo = resolve(join(raiz, `.${relativo}`));
  if (arquivo !== raiz && !arquivo.startsWith(raiz + sep)) {
    res.writeHead(403); res.end("Fora da pasta servida"); return;
  }
  try {
    const conteudo = await readFile(arquivo);
    res.writeHead(200, { "content-type": tipos[extname(arquivo)] ?? "application/octet-stream" });
    res.end(conteudo);
  } catch { res.writeHead(404); res.end("Não encontrado"); }
}).listen(porta, () => console.log(`Dá pra Fazer em http://localhost:${porta}`));
