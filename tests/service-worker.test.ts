/**
 * Testes do service worker (offline).
 *
 * Protegem a regressão que quebrou o offline na versão publicada: o SHELL
 * pré-cacheava "./assets/ingredientes.svg", arquivo que não existe mais, e
 * o cache.addAll derrubava a instalação inteira. Estes testes rodam depois
 * do build (o "npm test" builda antes), então conferem contra o dist real.
 */
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

// O teste compilado roda de dist/tests/; a raiz do projeto fica dois níveis acima.
const raiz = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const dist = join(raiz, "dist");
const swFonte = readFileSync(join(raiz, "sw.js"), "utf8");
const swDist = readFileSync(join(dist, "sw.js"), "utf8");

/** Extrai as URLs da lista SHELL do sw.js. */
function urlsDoShell(sw: string): string[] {
  const bloco = sw.match(/const SHELL = \[([\s\S]*?)\];/);
  assert.ok(bloco?.[1], "sw.js precisa declarar a lista SHELL");
  return [...bloco[1].matchAll(/"(\.\/[^"]*)"/g)].map((m) => m[1] as string);
}

/** Lista recursiva de arquivos de uma pasta, com caminhos relativos a ela. */
function arquivosDe(pasta: string, prefixo = ""): string[] {
  return readdirSync(join(pasta, prefixo), { withFileTypes: true }).flatMap((entrada) => {
    const relativo = prefixo ? `${prefixo}/${entrada.name}` : entrada.name;
    return entrada.isDirectory() ? arquivosDe(pasta, relativo) : [relativo];
  });
}

test("toda URL do SHELL existe no dist após o build", () => {
  const urls = urlsDoShell(swDist);
  assert.ok(urls.length > 0, "SHELL não pode estar vazio");
  for (const url of urls) {
    // "./" é a própria página inicial.
    const caminho = url === "./" ? "index.html" : url.replace(/^\.\//, "");
    assert.ok(existsSync(join(dist, caminho)), `SHELL aponta para arquivo que não existe no dist: ${url}`);
  }
});

test("sw.js não referencia o ingredientes.svg removido e usa a foto adulta", () => {
  assert.ok(!swFonte.includes("ingredientes.svg"), "sw.js ainda referencia ingredientes.svg");
  assert.ok(!swDist.includes("ingredientes.svg"), "dist/sw.js ainda referencia ingredientes.svg");
  assert.ok(urlsDoShell(swDist).includes("./assets/ingredientes.jpg"), "SHELL precisa incluir a foto adulta");
});

test("instalação é resiliente: um arquivo faltando não derruba o service worker", () => {
  assert.ok(!/\.addAll\s*\(/.test(swFonte), "cache.addAll derruba a instalação se um arquivo faltar");
  assert.ok(swFonte.includes("Promise.allSettled"), "instalação precisa tolerar falha individual (allSettled)");
  assert.match(swFonte, /cache\.add\(/, "cada URL do SHELL deve entrar sozinha no cache");
  assert.ok(swFonte.includes("skipWaiting"), "instalação precisa chamar skipWaiting");
  assert.ok(swFonte.includes("clients.claim"), "ativação precisa chamar clients.claim");
});

test("todo módulo JS do app está no SHELL, senão o offline abre a página vazia", () => {
  const shell = new Set(urlsDoShell(swDist));
  const modulos = arquivosDe(join(dist, "src")).filter((arquivo) => arquivo.endsWith(".js"));
  assert.ok(modulos.length > 0, "build precisa gerar os módulos em dist/src");
  for (const modulo of modulos) {
    assert.ok(
      shell.has(`./src/${modulo}`),
      `módulo fora do SHELL quebra o offline: ./src/${modulo} (adicione ao SHELL do sw.js)`,
    );
  }
});

test("build copia as fotos de categoria para o dist (cache em uso do service worker)", () => {
  // No repositório as fotos ficam em base64 (.webp.b64); o build restaura
  // o WebP real no dist. Localmente o .webp também pode existir.
  const nomes = readdirSync(join(raiz, "assets", "receitas"));
  const fotos = new Set(
    nomes
      .filter((nome) => nome.endsWith(".webp") || nome.endsWith(".webp.b64"))
      .map((nome) => nome.replace(/\.b64$/, "")),
  );
  assert.ok(fotos.size > 0, "assets/receitas precisa ter as fotos de categoria");
  for (const foto of fotos) {
    assert.ok(existsSync(join(dist, "assets", "receitas", foto)), `foto não restaurada no dist: ${foto}`);
  }
});

test("estratégias mantidas: terceiros e /_vercel/ fora da interceptação", () => {
  assert.ok(swFonte.includes('url.origin !== self.location.origin'), "nada de terceiros pode ser interceptado");
  assert.ok(swFonte.includes('"/_vercel/"'), "/_vercel/ precisa ficar fora do service worker");
  assert.match(swFonte, /webp/, "imagens .webp precisam da regra de cache de imagens");
});

test("servidor local serve .webp e .jpg com o MIME certo", () => {
  const serve = readFileSync(join(raiz, "scripts", "serve.mjs"), "utf8");
  assert.ok(serve.includes('".webp": "image/webp"'), "serve.mjs sem MIME de .webp");
  assert.ok(serve.includes('".jpg": "image/jpeg"'), "serve.mjs sem MIME de .jpg");
});

test("nenhum módulo do app tem nome que bloqueador de anúncios barra", () => {
  // Relato real (2026-12-29): com bloqueador, analytics.js era barrado pelo
  // nome e o import de registrarEvento derrubava o app inteiro (página
  // creme em branco). O módulo se chama eventos.js; não pode voltar.
  const modulos = arquivosDe(join(dist, "src")).filter((arquivo) => arquivo.endsWith(".js"));
  for (const modulo of modulos) {
    assert.ok(
      !/(analytics|tracking|tracker|gtag)/i.test(modulo),
      `nome de módulo barrado por bloqueador quebra o app: ./src/${modulo}`,
    );
  }
  assert.ok(urlsDoShell(swDist).includes("./src/lib/eventos.js"), "SHELL precisa incluir eventos.js");
});
