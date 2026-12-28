/**
 * Testes do catálogo expandido de ingredientes marcáveis.
 *
 * Protegem o pedido da Larissa: mais itens em TODAS as seções, cortes de
 * carne e tipos de peixe como itens próprios, e matching estrito — corte
 * específico satisfaz o genérico da receita, nunca outro corte/espécie.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { INGREDIENTES, INGREDIENTE_POR_ID } from "../src/data/ingredients.js";
import { RECEITAS } from "../src/data/recipes.js";
import { combinarReceitas } from "../src/lib/matching.js";
import { itensDaFala, unidadeEsperada } from "../src/lib/interface.js";
import type { SelectedIngredient } from "../src/types.js";

const marcar = (...ids: string[]): SelectedIngredient[] =>
  ids.map((ingredienteId) => ({ ingredienteId }));

/** Contagem por seção antes da expansão (2026-12-28). */
const ANTES = {
  "geladeira-e-freezer": 25,
  hortifruti: 25,
  despensa: 27,
  temperos: 15,
} as const;

test("todas as seções cresceram e o total ficou entre 160 e 200", () => {
  for (const [categoria, antes] of Object.entries(ANTES)) {
    const agora = INGREDIENTES.filter((i) => i.categoria === categoria).length;
    assert.ok(agora > antes, `${categoria}: ${antes} -> ${agora}, não cresceu`);
  }
  assert.ok(INGREDIENTES.length >= 160 && INGREDIENTES.length <= 200,
    `total fora da faixa: ${INGREDIENTES.length}`);
});

test("todo item tem sinônimo, unidade realista, quantidade e id único", () => {
  const ids = new Set<string>();
  for (const item of INGREDIENTES) {
    assert.ok(!ids.has(item.id), `id repetido: ${item.id}`);
    ids.add(item.id);
    assert.ok(item.sinonimos.length >= 1, `${item.id} sem sinônimo`);
    assert.ok(item.unidade.trim() && item.unidade !== "porções",
      `${item.id} sem unidade realista`);
    assert.ok(item.quantidadeExemplo > 0, `${item.id} sem quantidade de exemplo`);
    assert.ok(item.nome.trim(), `${item.id} sem nome`);
  }
});

test("cortes e tipos existem como itens próprios, com flags certas", () => {
  const cortes = [
    "carne-moida", "contrafile", "alcatra", "patinho", "acem", "musculo",
    "costela-bovina", "fraldinha", "picanha", "file-mignon", "carne-de-sol",
    "figado", "coracao", "frango-inteiro", "peito-frango", "coxa-frango",
    "sobrecoxa", "asa-frango", "frango-desfiado", "peru", "pato",
    "lombo-suino", "pernil", "costelinha-suina", "bisteca-suina", "bacon",
    "linguica", "paio", "presunto", "cordeiro", "bode",
  ];
  for (const id of cortes) {
    const item = INGREDIENTE_POR_ID.get(id);
    assert.ok(item, `corte ausente do catálogo: ${id}`);
    assert.ok(item.flags.animal && item.flags.carne, `${id} sem flag de carne`);
    assert.equal(item.categoria, "geladeira-e-freezer", id);
  }
  const peixes = [
    "tilapia", "sardinha", "atum", "salmao", "bacalhau", "tambaqui",
    "pirarucu", "pescada", "camarao", "lula", "polvo", "marisco", "caranguejo",
  ];
  for (const id of peixes) {
    const item = INGREDIENTE_POR_ID.get(id);
    assert.ok(item, `peixe/fruto do mar ausente: ${id}`);
    assert.ok(item.flags.animal && item.flags.peixe, `${id} sem flag de peixe`);
    assert.ok(!item.flags.carne, `${id} não é carne`);
  }
  // Tofu é vegano; leite sem lactose continua sendo leite.
  assert.deepEqual(INGREDIENTE_POR_ID.get("tofu")?.flags, {});
  const semLactose = INGREDIENTE_POR_ID.get("leite-sem-lactose")?.flags;
  assert.ok(semLactose?.leite && !semLactose?.lactose);
});

test("item novo não é enfeite: fora temperos, todo item aparece em receita", () => {
  const usados = new Set<string>();
  for (const receita of RECEITAS) {
    for (const item of receita.ingredientes) {
      usados.add(item.ingredienteId);
      for (const substituto of item.substitutos ?? []) usados.add(substituto);
    }
  }
  for (const item of INGREDIENTES) {
    if (item.categoria === "temperos") continue;
    assert.ok(usados.has(item.id), `${item.id} não aparece em nenhuma receita`);
  }
  // Temperos novos também estão conectados como opcionais/substitutos.
  for (const id of ["alecrim", "tomilho", "alho-po", "cebola-po", "paprica-doce",
    "paprica-picante", "pimenta-siria", "noz-moscada", "cravo", "chimichurri",
    "lemon-pepper", "tempero-baiano", "caldo-galinha", "caldo-carne", "baunilha"]) {
    assert.ok(usados.has(id), `tempero novo sem conexão: ${id}`);
  }
});

test("substituto nunca adiciona flag que o item genérico não tem", () => {
  for (const receita of RECEITAS) {
    for (const item of receita.ingredientes) {
      const base = INGREDIENTE_POR_ID.get(item.ingredienteId)?.flags ?? {};
      for (const id of item.substitutos ?? []) {
        const flags = INGREDIENTE_POR_ID.get(id)?.flags ?? {};
        for (const [flag, valor] of Object.entries(flags)) {
          if (valor) {
            assert.ok(base[flag as keyof typeof base],
              `${id} adiciona flag ${flag} sobre ${item.ingredienteId} em ${receita.titulo}`);
          }
        }
      }
    }
  }
});

test("patinho satisfaz carne genérica, mas não carne moída nem frango", () => {
  const lomo = combinarReceitas(RECEITAS,
    marcar("patinho", "batata", "cebola", "tomate", "shoyu", "arroz"),
    { restricoes: [] }).find((r) => r.receita.titulo.includes("Lomo"));
  assert.equal(lomo?.camada, "agora", "patinho devia liberar o lomo (carne genérica)");

  const bolonhesa = combinarReceitas(RECEITAS,
    marcar("patinho", "macarrao", "molho-tomate", "cebola", "cenoura", "alho"),
    { restricoes: [] }).find((r) => r.receita.titulo.includes("bolonhesa"));
  assert.notEqual(bolonhesa?.camada, "agora", "patinho não conta como carne moída");

  const galinhada = combinarReceitas(RECEITAS,
    marcar("patinho", "arroz", "tomate", "cebola", "alho"),
    { restricoes: [] }).find((r) => r.receita.titulo.includes("Galinhada brasiliense"));
  assert.notEqual(galinhada?.camada, "agora", "patinho não conta como frango");
});

test("peito de frango satisfaz frango genérico; tilápia, peixe genérico", () => {
  const galinhada = combinarReceitas(RECEITAS,
    marcar("peito-frango", "arroz", "tomate", "cebola", "alho"),
    { restricoes: [] }).find((r) => r.receita.titulo.includes("Galinhada brasiliense"));
  assert.equal(galinhada?.camada, "agora");

  const moqueca = combinarReceitas(RECEITAS,
    marcar("tilapia", "leite-coco", "dende", "tomate", "cebola", "pimentao"),
    { restricoes: [] }).find((r) => r.receita.titulo.includes("Moqueca baiana"));
  assert.equal(moqueca?.camada, "agora");

  // E o teste da sardinha continua de pé com peixe por tipo.
  const puttanesca = combinarReceitas(RECEITAS,
    marcar("tilapia", "macarrao", "molho-tomate", "alho", "azeite-oleo"),
    { restricoes: [] }).find((r) => r.receita.titulo.includes("Puttanesca"));
  assert.notEqual(puttanesca?.camada, "agora", "tilápia não conta como sardinha");
});

test("principal específico não aceita substituto genérico", () => {
  for (const receita of RECEITAS) {
    const principal = receita.ingredientes.find(
      (i) => i.ingredienteId === receita.principalId);
    if (["sardinha", "carne-moida", "carne-de-sol", "tambaqui", "bacalhau"]
      .includes(receita.principalId)) {
      assert.ok(!principal?.substitutos?.length,
        `${receita.titulo}: principal específico com substituto`);
    }
  }
});

test("voz entende o item específico, não o genérico", () => {
  assert.deepEqual(itensDaFala("tenho peito de frango e tomate", INGREDIENTES),
    ["peito-frango", "tomate"]);
  assert.deepEqual(itensDaFala("comprei carne moída", INGREDIENTES), ["carne-moida"]);
  assert.deepEqual(itensDaFala("tem tilápia e patinho", INGREDIENTES),
    ["tilapia", "patinho"]);
});

test("unidade do catálogo serve de reserva, sem 'porções' genérica", () => {
  const reserva = unidadeEsperada("item-sem-receita", RECEITAS,
    [{ id: "item-sem-receita", unidade: "g", quantidadeExemplo: 300 }]);
  assert.deepEqual(reserva, { unidade: "g", exemplo: 300 });
  for (const item of INGREDIENTES) {
    const { unidade } = unidadeEsperada(item.id, RECEITAS, INGREDIENTES);
    assert.notEqual(unidade, "porções", `${item.id} caiu em porções`);
  }
});
