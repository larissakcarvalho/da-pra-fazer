/**
 * Testes das correções da auditoria de 31/12/2026: servidor local
 * sem path traversal, service worker fora da API, .env.example
 * completo, sincronizar.ts dentro do typecheck, manifest sem
 * orientação travada e teto global diário nas APIs com custo.
 * Os caminhos são ../../ porque a suíte roda compilada em
 * dist/tests/ (npm test compila antes), não a partir de tests/.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const ler = (caminho: string): string =>
  readFileSync(new URL(caminho, import.meta.url), "utf8");

test("serve.mjs confere que o arquivo fica dentro de dist/", () => {
  const serve = ler("../../scripts/serve.mjs");
  assert.ok(serve.includes("startsWith(raiz + sep)"));
  assert.ok(serve.includes("403"));
});

test("service worker nunca intercepta /api/", () => {
  const sw = ler("../../sw.js");
  assert.ok(sw.includes('url.pathname.startsWith("/api/")'));
});

test(".env.example lista as variáveis das APIs, sem valor", () => {
  const exemplo = ler("../../.env.example");
  for (const nome of ["GEMINI_API_KEY", "SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"]) {
    assert.ok(exemplo.includes(`${nome}=\n`) || exemplo.includes(`${nome}=`), nome);
  }
  assert.ok(!/=(?!\s*$).+/m.test(exemplo.replace(/^#.*$/gm, "")), "valor de verdade no exemplo");
});

test("typecheck inclui api/sincronizar.ts", () => {
  const tsconfig = JSON.parse(ler("../../tsconfig.typecheck.json")) as {
    include: string[];
  };
  assert.ok(tsconfig.include.includes("api/**/*.ts"));
  const pkg = JSON.parse(ler("../../package.json")) as {
    scripts: Record<string, string>;
  };
  assert.ok(pkg.scripts["typecheck"]?.includes("tsconfig.typecheck.json"));
});

test("manifest sem orientação travada", () => {
  const manifest = JSON.parse(ler("../../manifest.webmanifest")) as Record<string, unknown>;
  assert.equal(manifest["orientation"], undefined);
});

test("APIs com custo têm teto global diário por instância", () => {
  for (const arquivo of ["../../api/reconhecer-geladeira.mjs", "../../api/importar-receita.mjs"]) {
    const codigo = ler(arquivo);
    assert.ok(codigo.includes("LIMITE_GLOBAL_DIARIO"), arquivo);
    assert.ok(codigo.includes('motivo: "global"'), arquivo);
  }
});
