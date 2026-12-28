/**
 * Regressão do bug reportado pela Larissa em 2026-12-28: marcando
 * ovo, frango, arroz, macarrão e feijão, o app mostrava só 2 ideias,
 * nenhuma em "dá pra fazer agora". A causa era o corte de camadas
 * (quase lá só até 2 faltantes) somado a alho/cebola/óleo como
 * essenciais comuns: tomate+cebola+alho já eliminava a galinhada.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { RECEITAS } from "../src/data/recipes.js";
import {
  BASICOS_COZINHA,
  combinarReceitas,
  itensParaDesbloquear,
} from "../src/lib/matching.js";
import type { SelectedIngredient } from "../src/types.js";

const marcar = (...ids: string[]): SelectedIngredient[] =>
  ids.map((ingredienteId) => ({ ingredienteId }));

/** Exemplo exato dos prints da Larissa. */
const EXEMPLO = marcar("ovo", "frango", "arroz", "macarrao", "feijao");

test("exemplo da Larissa gera lista generosa, não 2 ideias", () => {
  const resultados = combinarReceitas(RECEITAS, EXEMPLO, {
    restricoes: [],
    assumirBasicosCozinha: true,
  });
  assert.ok(
    resultados.length >= 30,
    `esperava lista generosa, veio ${resultados.length}`,
  );
  const agora = resultados.filter((r) => r.camada === "agora");
  const quase = resultados.filter((r) => r.camada === "quase-la");
  const vale = resultados.filter((r) => r.camada === "vale-comprar");
  assert.ok(agora.length >= 1, "tem que haver algo pra fazer agora");
  assert.ok(quase.length >= 10, "quase lá generoso");
  assert.ok(vale.length >= 5, "vale comprar um item aparece");

  const titulos = new Set(resultados.map((r) => r.receita.titulo));
  for (const esperado of [
    "Galinhada brasiliense",
    "Penne com frango e tomate",
    "Arroz com ovo e tomate",
    "Espaguete alho e óleo",
    "Frango refogado com tomate",
  ]) {
    assert.ok(titulos.has(esperado), `faltou ${esperado}`);
  }

  // Principal não marcado nunca entra como disponível (sardinha).
  assert.ok(agora.every((r) => !r.principalFaltando));
  assert.ok(agora.every((r) => r.receita.principalId !== "sardinha"));
});

test("básicos assumidos são nomeados e desligar não esvazia a lista", () => {
  const comBasicos = combinarReceitas(RECEITAS, EXEMPLO, {
    restricoes: [],
    assumirBasicosCozinha: true,
  });
  const espaguete = comBasicos.find(
    (r) => r.receita.titulo === "Espaguete alho e óleo",
  );
  assert.equal(espaguete?.camada, "agora");
  assert.deepEqual(
    [...(espaguete?.basicosAssumidos ?? [])].sort(),
    ["alho", "azeite-oleo"],
  );
  assert.match(espaguete?.explicacao ?? "", /Assumindo básico de cozinha/);

  const semBasicos = combinarReceitas(RECEITAS, EXEMPLO, {
    restricoes: [],
    assumirBasicosCozinha: false,
  });
  assert.ok(
    semBasicos.length >= 25,
    `sem básicos também não pode esvaziar, veio ${semBasicos.length}`,
  );
  assert.ok(semBasicos.every((r) => r.basicosAssumidos.length === 0));
  // Sem assumir, nada entra em "agora" fingindo que tem o básico.
  assert.ok(
    semBasicos
      .filter((r) => r.camada === "agora")
      .every((r) => r.faltantesEssenciais.length === 0),
  );
});

test("painel de desbloqueio mede o ganho real de cada item", () => {
  const filtros = { restricoes: [], assumirBasicosCozinha: true };
  const painel = itensParaDesbloquear(RECEITAS, EXEMPLO, filtros);
  assert.ok(painel.length >= 3, "painel tem que ter itens");
  // Tomate é o maior destrave do exemplo: vira receitas prontas.
  assert.equal(painel[0]?.ingredienteId, "tomate");
  assert.ok((painel[0]?.novasAgora ?? 0) >= 3);
  assert.ok((painel[0]?.novasReceitas ?? 0) >= 5);
  // Básico já assumido e item já marcado não aparecem no painel.
  assert.ok(painel.every((item) => !BASICOS_COZINHA.includes(item.ingredienteId)));
  assert.ok(
    painel.every(
      (item) => !EXEMPLO.some((m) => m.ingredienteId === item.ingredienteId),
    ),
  );

  // "Tenho isso": marcar o tomate recalcula e libera as prontas.
  const comTomate = combinarReceitas(
    RECEITAS,
    [...EXEMPLO, { ingredienteId: "tomate" }],
    filtros,
  );
  const agoraAntes = combinarReceitas(RECEITAS, EXEMPLO, filtros).filter(
    (r) => r.camada === "agora",
  ).length;
  const agoraDepois = comTomate.filter((r) => r.camada === "agora").length;
  assert.equal(agoraDepois - agoraAntes, painel[0]?.novasAgora);
});
