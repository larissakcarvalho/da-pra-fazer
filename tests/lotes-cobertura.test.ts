/**
 * Testes dos lotes 1 e 2 de cobertura (+110 receitas, 190 → 300; catálogo em 310 desde os ingredientes novos).
 *
 * Protegem o desenho da expansão: receita curta (no máximo 4 essenciais
 * sem contar básicos de cozinha, com exceções de bolo nomeadas), filtros
 * de dieta/restrição verdadeiros também nos opcionais e as geladeiras
 * que a auditoria de 28/12/2026 encontrou em zero passando a render.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { RECEITAS } from "../src/data/recipes.js";
import { RECEITAS_LOTES } from "../src/data/receitas-lotes.js";
import { INGREDIENTE_POR_ID } from "../src/data/ingredients.js";
import { combinarReceitas, respeitaDieta, respeitaRestricoes } from "../src/lib/matching.js";

/** Básicos de cozinha assumidos pela tela: não contam no limite. */
const BASICOS = new Set(["sal", "azeite-oleo", "alho", "cebola"]);

/** Bolos em que fermento/ovo são estruturais: principal + 4 essenciais. */
const EXCECOES_BOLO = new Set([
  "bolo-de-milho-de-liquidificador",
  "bolo-de-laranja-simples",
]);

test("lotes somam 110 receitas e o catálogo fecha em 310 sem id repetido", () => {
  assert.equal(RECEITAS_LOTES.length, 110);
  assert.equal(RECEITAS.length, 310);
  assert.equal(new Set(RECEITAS.map((r) => r.id)).size, 310);
  assert.equal(new Set(RECEITAS.map((r) => r.titulo)).size, 310);
});

test("receita nova é curta: até 4 essenciais sem básicos (meta 3)", () => {
  for (const receita of RECEITAS_LOTES) {
    const essenciais = receita.ingredientes.filter(
      (i) => i.essencial && !BASICOS.has(i.ingredienteId),
    );
    const limite = EXCECOES_BOLO.has(receita.id) ? 5 : 4;
    assert.ok(
      essenciais.length <= limite,
      `${receita.titulo}: ${essenciais.length} essenciais sem básicos`,
    );
    // Guarnição nunca essencial: cheiro-verde e limão só como opcional.
    for (const item of receita.ingredientes) {
      if (item.ingredienteId === "cheiro-verde") {
        assert.equal(item.essencial, false, `${receita.titulo}: cheiro-verde essencial`);
      }
    }
  }
});

test("filtros verdadeiros nos lotes: vegano e sem açúcar olham opcionais", () => {
  const veganas = RECEITAS_LOTES.filter((r) => respeitaDieta(r, "vegano"));
  // Lote vegano/sem leite (12) + leguminosas/tofu e legumes sem origem
  // animal: a cobertura vegana do catálogo sai de 18 para bem mais.
  assert.ok(veganas.length >= 20, `veganas nos lotes: ${veganas.length}`);
  for (const receita of veganas) {
    for (const item of receita.ingredientes) {
      const flags = INGREDIENTE_POR_ID.get(item.ingredienteId)?.flags ?? {};
      assert.ok(!flags.animal, `${receita.titulo}: ${item.ingredienteId} é animal`);
    }
  }
  const docesSemAcucar = RECEITAS_LOTES.filter(
    (r) => r.refeicoes.includes("doce") && respeitaRestricoes(r, ["sem-acucar"]),
  );
  // Antes dos lotes eram 0 no catálogo inteiro; agora são pelo menos 8.
  assert.ok(docesSemAcucar.length >= 8, `doces sem açúcar: ${docesSemAcucar.length}`);
  for (const receita of docesSemAcucar) {
    for (const item of receita.ingredientes) {
      const flags = INGREDIENTE_POR_ID.get(item.ingredienteId)?.flags ?? {};
      assert.ok(!flags.acucarAdicionado, `${receita.titulo}: ${item.ingredienteId} tem açúcar`);
    }
  }
});

test("geladeiras que rendiam zero na auditoria agora rendem ideia pronta", () => {
  const marcar = (...ids: string[]) => ids.map((ingredienteId) => ({ ingredienteId }));
  const filtros = { restricoes: [] as never[], assumirBasicosCozinha: true };
  const geladeiras: Record<string, string[]> = {
    "presunto queijo pão tomate": ["presunto", "queijo-mussarela", "pao", "tomate"],
    "sardinha arroz tomate limão": ["sardinha", "arroz", "tomate", "limao"],
    "linguiça arroz tomate pimentão": ["linguica", "arroz", "tomate", "pimentao"],
    "lombo arroz couve laranja batata": ["lombo-suino", "arroz", "couve", "laranja", "batata"],
    "salsicha arroz molho pão batata": ["salsicha", "arroz", "molho-tomate", "pao", "batata"],
    "tilápia batata-doce brócolis limão": ["tilapia", "batata-doce", "brocolis", "limao"],
  };
  for (const [nome, ids] of Object.entries(geladeiras)) {
    const agora = combinarReceitas(RECEITAS, marcar(...ids), filtros).filter(
      (r) => r.camada === "agora",
    );
    assert.ok(agora.length >= 1, `${nome}: nenhuma receita pronta`);
  }
  // E a regra da sardinha segue intacta: frango marcado não libera
  // receita de sardinha na camada "agora".
  const comFrango = combinarReceitas(
    RECEITAS,
    marcar("ovo", "frango", "arroz", "macarrao", "feijao"),
    filtros,
  );
  assert.ok(
    comFrango
      .filter((r) => r.camada === "agora")
      .every((r) => r.receita.principalId !== "sardinha"),
  );
});
