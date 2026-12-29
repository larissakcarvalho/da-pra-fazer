/**
 * Testes de "usar logo", substituição dirigida explícita, exclusão de
 * ingrediente e headers de segurança (CSP/privacidade).
 *
 * Regras protegidas aqui:
 * - "usar logo" prioriza por item aproveitado, sem inventar validade;
 * - substituição só da lista dirigida, nomeada "trocando X por Y" com
 *   nota de preparo, e nunca satisfaz o ingrediente principal;
 * - item excluído tira toda receita que o contém (essencial ou
 *   opcional), vence básico assumido e nunca é sugerido no desbloqueio;
 * - CSP sem quebrar foto/sync/analytics (connect-src 'self') e sem
 *   carregar recurso do Google ao abrir o app.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { INGREDIENTE_POR_ID } from "../src/data/ingredients.js";
import { RECEITAS } from "../src/data/recipes.js";
import {
  SUBSTITUICOES_DIRIGIDAS,
  combinarReceitas,
  itensParaDesbloquear,
  substituicaoDirigida,
} from "../src/lib/matching.js";
import { combinarReceitasImportadas } from "../src/lib/importar-link.js";
import type { Recipe, SelectedIngredient } from "../src/types.js";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const marcar = (...ids: string[]): SelectedIngredient[] =>
  ids.map((ingredienteId) => ({ ingredienteId }));

/** Receita sintética mínima para testar o motor sem depender do catálogo. */
function receitaTeste(parcial: Partial<Recipe>): Recipe {
  return {
    id: "teste",
    titulo: "Receita de teste",
    culinaria: "brasileira",
    refeicoes: ["almoco"],
    minutos: 20,
    porcoes: 2,
    dificuldade: "facil",
    panelas: 1,
    principalId: "frango",
    ingredientes: [
      { ingredienteId: "frango", quantidade: 400, unidade: "g", essencial: true },
      { ingredienteId: "arroz", quantidade: 1, unidade: "xícara", essencial: true },
    ],
    temperos: [],
    passos: ["Cozinhe."],
    caloriasEstimadas: 400,
    proteinaEstimadaGramas: 30,
    versaoAdaptada: false,
    ...parcial,
  };
}

test("usar logo: cada item aproveitado pesa no ranking e é nomeado", () => {
  const comDois = receitaTeste({ id: "dois" });
  const comUm = receitaTeste({
    id: "um",
    ingredientes: [
      { ingredienteId: "frango", quantidade: 400, unidade: "g", essencial: true },
      { ingredienteId: "macarrao", quantidade: 200, unidade: "g", essencial: true },
    ],
  });
  const resultados = combinarReceitas(
    [comUm, comDois],
    [
      { ingredienteId: "frango", usarPrimeiro: true },
      { ingredienteId: "arroz", usarPrimeiro: true },
      { ingredienteId: "macarrao" },
    ],
    { restricoes: [] },
  );
  assert.equal(resultados[0]?.receita.id, "dois");
  assert.deepEqual(resultados[0]?.itensUsarLogo, ["frango", "arroz"]);
  assert.match(resultados[0]?.explicacao ?? "", /Usa logo: frango, arroz/);
  assert.ok(
    (resultados[0]?.pontuacao ?? 0) > (resultados[1]?.pontuacao ?? 0),
    "dois itens usar logo pesam mais que um",
  );
});

test("substituição dirigida: iogurte por creme de leite entra nomeada, com nota", () => {
  // Estrogonofe rápido de frango pede creme de leite essencial; com
  // iogurte marcado (e sem creme de leite), a troca dirigida destrava
  // o "agora" — nomeada no card, com a nota de tirar do fogo.
  const resultados = combinarReceitas(
    RECEITAS,
    marcar("frango", "iogurte", "molho-tomate", "arroz", "alho", "cebola", "azeite-oleo", "sal"),
    { restricoes: [], assumirBasicosCozinha: true },
  );
  const estrogonofe = resultados.find(
    (r) => r.receita.titulo === "Estrogonofe rápido de frango",
  );
  assert.equal(estrogonofe?.camada, "agora");
  assert.deepEqual(estrogonofe?.substituicoesUsadas, [
    {
      deId: "creme-de-leite",
      paraId: "iogurte",
      nota: "mistura com o fogo desligado: iogurte talha se ferver",
    },
  ]);
  assert.match(
    estrogonofe?.explicacao ?? "",
    /Trocando creme de leite por iogurte natural — mistura com o fogo desligado/,
  );
});

test("substituição nunca satisfaz o principal: principal não marcado fora do agora", () => {
  // Mousse rápida de maracujá tem creme de leite como principal: mesmo
  // com iogurte marcado, ela não entra em "agora" por troca nenhuma.
  const resultados = combinarReceitas(
    RECEITAS,
    marcar("iogurte", "leite-condensado", "maracuja", "limao"),
    { restricoes: [] },
  );
  const mousse = resultados.find(
    (r) => r.receita.titulo === "Mousse rápida de maracujá adaptada",
  );
  assert.notEqual(mousse?.camada, "agora");
  if (mousse) {
    assert.ok(mousse.principalFaltando);
    assert.deepEqual(mousse.substituicoesUsadas, []);
  }
});

test("fora da lista dirigida, nada substitui: peixe não vira sardinha", () => {
  assert.equal(substituicaoDirigida("sardinha", new Set(["peixe"])), undefined);
  assert.equal(substituicaoDirigida("creme-de-leite", new Set(["leite"])), undefined);
  const troca = substituicaoDirigida("creme-de-leite", new Set(["iogurte"]));
  assert.equal(troca?.paraId, "iogurte");
  // Item excluído nunca entra como substituto.
  assert.equal(
    substituicaoDirigida("creme-de-leite", new Set(["iogurte"]), new Set(["iogurte"])),
    undefined,
  );
});

test("lista dirigida é fechada e sã: ids existem, de diferente de para", () => {
  assert.ok(SUBSTITUICOES_DIRIGIDAS.length >= 20);
  for (const troca of SUBSTITUICOES_DIRIGIDAS) {
    assert.ok(INGREDIENTE_POR_ID.has(troca.deId), `deId fora do catálogo: ${troca.deId}`);
    assert.ok(INGREDIENTE_POR_ID.has(troca.paraId), `paraId fora do catálogo: ${troca.paraId}`);
    assert.notEqual(troca.deId, troca.paraId);
  }
});

test("excluir ingrediente tira receita com item essencial e com opcional", () => {
  const marcados = marcar("frango", "tomate", "cebola", "alho", "arroz", "azeite-oleo", "sal");
  const semExclusao = combinarReceitas(RECEITAS, marcados, { restricoes: [] });
  assert.ok(semExclusao.length > 0);
  // Essencial: excluir frango tira toda receita que contém frango.
  const semFrango = combinarReceitas(RECEITAS, marcados, {
    restricoes: [],
    excluidos: ["frango"],
  });
  assert.ok(
    semFrango.every(
      (r) => !r.receita.ingredientes.some((i) => i.ingredienteId === "frango"),
    ),
  );
  // Opcional: cheiro-verde opcional também tira a receita dos resultados.
  const comOpcional = receitaTeste({
    ingredientes: [
      { ingredienteId: "frango", quantidade: 400, unidade: "g", essencial: true },
      { ingredienteId: "arroz", quantidade: 1, unidade: "xícara", essencial: true },
      { ingredienteId: "cheiro-verde", quantidade: 1, unidade: "maço", essencial: false },
    ],
  });
  assert.equal(
    combinarReceitas([comOpcional], marcar("frango", "arroz"), { restricoes: [] }).length,
    1,
  );
  assert.equal(
    combinarReceitas([comOpcional], marcar("frango", "arroz"), {
      restricoes: [],
      excluidos: ["cheiro-verde"],
    }).length,
    0,
  );
});

test("exclusão vence básico assumido e o desbloqueio não sugere o item", () => {
  const comCebola = receitaTeste({
    ingredientes: [
      { ingredienteId: "frango", quantidade: 400, unidade: "g", essencial: true },
      { ingredienteId: "arroz", quantidade: 1, unidade: "xícara", essencial: true },
      { ingredienteId: "cebola", quantidade: 1, unidade: "unidade", essencial: true },
    ],
  });
  // Com básicos assumidos, cebola não bloqueia; excluída, a receita sai.
  assert.equal(
    combinarReceitas([comCebola], marcar("frango", "arroz"), {
      restricoes: [],
      assumirBasicosCozinha: true,
    }).length,
    1,
  );
  assert.equal(
    combinarReceitas([comCebola], marcar("frango", "arroz"), {
      restricoes: [],
      assumirBasicosCozinha: true,
      excluidos: ["cebola"],
    }).length,
    0,
  );
  const sugestoes = itensParaDesbloquear(
    RECEITAS,
    marcar("ovo", "arroz"),
    { restricoes: [], excluidos: ["frango", "queijo-mussarela"] },
  );
  assert.ok(
    sugestoes.every(
      (item) => item.ingredienteId !== "frango" && item.ingredienteId !== "queijo-mussarela",
    ),
  );
});

test("exclusão vale também na coleção pessoal importada", () => {
  const importada = {
    id: "imp-teste",
    titulo: "Frango importado",
    ingredientes: [
      { texto: "500 g de frango", ingredienteId: "frango" },
      { texto: "1 xícara de arroz", ingredienteId: "arroz" },
      { texto: "cheiro-verde a gosto", ingredienteId: "cheiro-verde" },
    ],
    passos: ["Cozinhe."],
    origem: "texto-colado" as const,
    importadaEm: "2026-12-29T00:00:00.000Z",
  };
  assert.equal(
    combinarReceitasImportadas([importada], ["frango", "arroz"], {}).length,
    1,
  );
  assert.equal(
    combinarReceitasImportadas([importada], ["frango", "arroz"], {
      excluidos: ["cheiro-verde"],
    }).length,
    0,
  );
});

test("CSP e headers de segurança no vercel.json, sem quebrar os recursos", () => {
  const vercel = JSON.parse(readFileSync(join(raiz, "vercel.json"), "utf8")) as {
    headers: { source: string; headers: { key: string; value: string }[] }[];
  };
  const cabecalhos = new Map(
    vercel.headers.flatMap((regra) => regra.headers.map((h) => [h.key, h.value])),
  );
  const csp = cabecalhos.get("Content-Security-Policy") ?? "";
  // connect-src 'self' cobre /api/* (foto, sync, importação), o
  // analytics da Vercel e o fetch do service worker, sem terceiros.
  assert.match(csp, /connect-src 'self'(;|$)/);
  assert.match(csp, /script-src 'self'(;|$)/);
  assert.match(csp, /font-src 'self'(;|$)/);
  assert.match(csp, /frame-ancestors 'none'/);
  assert.match(csp, /object-src 'none'/);
  // Foto da receita importada carrega do site de origem (https:), e a
  // prévia da foto da geladeira usa blob:; foto própria usa data:.
  assert.match(csp, /img-src 'self' data: blob: https:/);
  assert.equal(cabecalhos.get("X-Content-Type-Options"), "nosniff");
  assert.equal(cabecalhos.get("X-Frame-Options"), "DENY");
  assert.match(cabecalhos.get("Referrer-Policy") ?? "", /strict-origin/);
  // Câmera/microfone só para o próprio site (foto e voz); resto fechado.
  assert.match(cabecalhos.get("Permissions-Policy") ?? "", /camera=\(self\)/);
  assert.match(cabecalhos.get("Permissions-Policy") ?? "", /microphone=\(self\)/);
  assert.match(cabecalhos.get("Permissions-Policy") ?? "", /geolocation=\(\)/);
});

test("abrir o app não carrega recurso do Google: fonte é do próprio site", () => {
  const index = readFileSync(join(raiz, "index.html"), "utf8");
  assert.ok(!index.includes("fonts.googleapis.com"), "Google Fonts voltou ao index");
  assert.ok(!index.includes("fonts.gstatic.com"), "Google Fonts voltou ao index");
  const css = readFileSync(join(raiz, "src", "styles.css"), "utf8");
  assert.match(css, /@font-face/);
  assert.match(css, /assets\/fontes\/bricolage-latin\.woff2/);
  // Build restaura a fonte local no dist (o teste roda depois do build).
  assert.ok(existsSync(join(raiz, "dist", "assets", "fontes", "bricolage-latin.woff2")));
  assert.ok(
    existsSync(join(raiz, "dist", "assets", "fontes", "bricolage-latin-ext.woff2")),
  );
});

test("privacidade e contato explicam foto, Google, consentimento e confirmação", () => {
  const main = readFileSync(join(raiz, "src", "main.ts"), "utf8");
  assert.match(main, /Privacidade e contato/);
  assert.match(main, /consentimento explícito/);
  assert.match(main, /Google \(modelo de visão Gemini\)/);
  assert.match(main, /não armazena a foto/);
  assert.match(main, /confirmar item a item/);
  // Atalho de comuns e painel de exclusão existem na tela de itens.
  assert.match(main, /Começa pelos mais comuns/);
  assert.match(main, /Não tenho ou não quero algum item/);
  assert.match(main, /Usar logo — prioriza receitas/);
});
