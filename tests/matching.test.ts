/**
 * Testes do motor de combinação e dos filtros.
 * O teste da sardinha protege a regra central do produto.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { RECEITAS } from "../src/data/recipes.js";
import { combinarReceitas, respeitaDieta, respeitaRestricoes } from "../src/lib/matching.js";
import type { SelectedIngredient } from "../src/types.js";

const marcar = (...ids: string[]): SelectedIngredient[] =>
  ids.map((ingredienteId) => ({ ingredienteId }));

test("teste da sardinha: principal não marcado nunca entra em agora", () => {
  const resultados = combinarReceitas(
    RECEITAS,
    marcar("frango", "tomate", "cebola", "alho", "arroz", "azeite-oleo", "sal"),
    { restricoes: [] },
  );
  const agora = resultados.filter((r) => r.camada === "agora");
  assert.ok(agora.length > 0, "deve haver receitas possíveis com frango");
  assert.ok(
    agora.every((r) => r.receita.principalId !== "sardinha"),
    "sardinha não pode aparecer como dá pra fazer agora",
  );
  assert.ok(agora.every((r) => !r.principalFaltando));
});

test("peixe genérico não conta como sardinha", () => {
  const resultados = combinarReceitas(
    RECEITAS,
    marcar("peixe", "macarrao", "molho-tomate", "alho", "azeite-oleo"),
    { restricoes: [] },
  );
  const puttanesca = resultados.find((r) => r.receita.titulo.includes("Puttanesca"));
  assert.notEqual(puttanesca?.camada, "agora");
});

test("começo limpo: nada marcado, nada em agora", () => {
  const resultados = combinarReceitas(RECEITAS, [], { restricoes: [] });
  assert.equal(resultados.filter((r) => r.camada === "agora").length, 0);
});

test("quantidade aproximada insuficiente tira a receita do agora", () => {
  const resultados = combinarReceitas(
    RECEITAS,
    [
      { ingredienteId: "ovo", quantidadeAproximada: 1 },
      ...marcar("cuscuz", "manteiga"),
    ],
    { restricoes: [] },
  );
  const cuscuz = resultados.find((r) => r.receita.titulo === "Cuscuz com ovo");
  assert.notEqual(cuscuz?.camada, "agora");
});

test("usar logo sobe no ranking e é explicado, sem validade inventada", () => {
  const resultados = combinarReceitas(
    RECEITAS,
    [
      { ingredienteId: "frango", usarPrimeiro: true },
      ...marcar("tomate", "cebola", "alho", "arroz"),
    ],
    { restricoes: [] },
  );
  assert.ok(resultados[0]?.salvaItemQueVaiVencer);
  assert.match(resultados[0]?.explicacao ?? "", /Usa logo: frango/);
  assert.doesNotMatch(resultados[0]?.explicacao ?? "", /vencer|validade/);
});

test("dietas e restrições são respeitadas de verdade", () => {
  for (const receita of RECEITAS) {
    if (respeitaDieta(receita, "vegano")) {
      assert.ok(respeitaRestricoes(receita, ["sem-ovo", "sem-leite"]));
    }
    if (respeitaDieta(receita, "pescetariano")) {
      assert.ok(!receita.ingredientes.some((i) => i.ingredienteId === "frango"));
    }
  }
  const semGluten = combinarReceitas(RECEITAS, marcar("ovo", "cuscuz", "manteiga"), {
    restricoes: ["sem-gluten"],
  });
  assert.ok(semGluten.every((r) => respeitaRestricoes(r.receita, ["sem-gluten"])));
});

test("cobertura: 310 receitas, 27 UFs e italianas em destaque", () => {
  // 109 da base principal + 64 da expansão + 5 da base aberta
  // + 12 das camadas regional/fitness + 110 dos lotes de cobertura.
  assert.equal(RECEITAS.length, 310);
  assert.equal(new Set(RECEITAS.map((r) => r.uf).filter(Boolean)).size, 27);
  assert.equal(RECEITAS.filter((r) => r.culinaria === "italiana").length, 9);
  for (const culinaria of ["japonesa", "indiana", "peruana"]) {
    assert.equal(RECEITAS.filter((r) => r.culinaria === culinaria).length, 4);
  }
  // Mexicana: 4 da base principal + 2 do lote da base aberta.
  assert.equal(RECEITAS.filter((r) => r.culinaria === "mexicana").length, 6);
});
