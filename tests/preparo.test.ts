/**
 * Testes do atributo de preparo ("patinho, moído").
 *
 * Caso real trazido por um leitor: comprar meio quilo de patinho e
 * pedir para moer no açougue é um item só. Marcar patinho + carne
 * moída duplicaria a quantidade; marcar só patinho não destravava
 * receita de carne moída. O preparo declarado resolve sem afrouxar
 * o matching estrito nem o teste da sardinha.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { RECEITAS } from "../src/data/recipes.js";
import {
  combinarReceitas,
  oportunidadePreparo,
  preparosDaFala,
  preparosDoIngrediente,
} from "../src/lib/matching.js";
import type { Recipe, SelectedIngredient } from "../src/types.js";

const marcar = (...ids: string[]): SelectedIngredient[] =>
  ids.map((ingredienteId) => ({ ingredienteId }));

/** Receita mínima de carne moída para isolar a regra do preparo. */
function receitaCarneMoida(): Recipe {
  return {
    id: "teste-carne-moida",
    titulo: "Teste de carne moída",
    culinaria: "brasileira do dia a dia",
    refeicoes: ["almoco"],
    minutos: 20,
    porcoes: 2,
    dificuldade: "facil",
    panelas: 1,
    principalId: "carne-moida",
    ingredientes: [
      { ingredienteId: "carne-moida", quantidade: 250, unidade: "g", essencial: true },
      { ingredienteId: "batata", quantidade: 3, unidade: "unidades", essencial: true },
    ],
    temperos: [],
    passos: ["Refoga.", "Serve."],
    caloriasEstimadas: 400,
    proteinaEstimadaGramas: 30,
    versaoAdaptada: false,
  };
}

test("patinho moído satisfaz carne moída e entra em agora, nomeado", () => {
  const resultados = combinarReceitas(
    [receitaCarneMoida()],
    [
      { ingredienteId: "patinho", preparo: "moido", quantidadeAproximada: 500 },
      ...marcar("batata"),
    ],
    { restricoes: [] },
  );
  assert.equal(resultados[0]?.camada, "agora");
  assert.equal(resultados[0]?.principalFaltando, false);
  // Um item só: o patinho aparece uma vez nos aproveitados.
  assert.deepEqual(
    resultados[0]?.aproveitados.filter((id) => id === "patinho").length,
    1,
  );
  assert.deepEqual(resultados[0]?.preparosUsados, [
    { ingredienteId: "patinho", preparo: "moido", satisfazId: "carne-moida" },
  ]);
  assert.match(resultados[0]?.explicacao ?? "", /Entra como moído: Patinho moído conta como carne moída/);
});

test("patinho sem moído NÃO conta como carne moída", () => {
  const resultados = combinarReceitas(
    [receitaCarneMoida()],
    marcar("patinho", "batata"),
    { restricoes: [] },
  );
  assert.notEqual(resultados[0]?.camada, "agora");
  assert.equal(resultados[0]?.principalFaltando, true);
  assert.deepEqual(resultados[0]?.preparosUsados, []);
});

test("patinho moído não conta duas vezes: carne moída + carne na mesma receita", () => {
  const receita = receitaCarneMoida();
  receita.ingredientes.push({
    ingredienteId: "carne",
    quantidade: 250,
    unidade: "g",
    essencial: true,
    substitutos: ["patinho", "acem"],
  });
  const resultados = combinarReceitas(
    [receita],
    [{ ingredienteId: "patinho", preparo: "moido" }, ...marcar("batata")],
    { restricoes: [] },
  );
  // O pedaço único fica com o principal (carne moída); "carne" falta.
  assert.notEqual(resultados[0]?.camada, "agora");
  assert.ok(resultados[0]?.faltantesEssenciais.includes("carne"));
  assert.equal(
    resultados[0]?.aproveitados.filter((id) => id === "patinho").length,
    1,
  );
});

test("corte inelegível moído não vira carne moída (espécie não troca em silêncio)", () => {
  const resultados = combinarReceitas(
    [receitaCarneMoida()],
    [{ ingredienteId: "lombo-suino", preparo: "moido" }, ...marcar("batata")],
    { restricoes: [] },
  );
  assert.notEqual(resultados[0]?.camada, "agora");
  assert.deepEqual(preparosDoIngrediente("lombo-suino"), []);
  assert.deepEqual(preparosDoIngrediente("patinho"), ["moido"]);
  assert.deepEqual(preparosDoIngrediente("peito-frango"), ["desfiado"]);
});

test("peito desfiado satisfaz frango desfiado; peito comum, não", () => {
  const receita: Recipe = {
    ...receitaCarneMoida(),
    id: "teste-frango-desfiado",
    titulo: "Teste de frango desfiado",
    principalId: "frango-desfiado",
    ingredientes: [
      { ingredienteId: "frango-desfiado", quantidade: 2, unidade: "xícaras", essencial: true },
      { ingredienteId: "batata", quantidade: 3, unidade: "unidades", essencial: true },
    ],
  };
  const comPreparo = combinarReceitas(
    [receita],
    [{ ingredienteId: "peito-frango", preparo: "desfiado" }, ...marcar("batata")],
    { restricoes: [] },
  );
  assert.equal(comPreparo[0]?.camada, "agora");
  assert.match(comPreparo[0]?.explicacao ?? "", /Entra como desfiado/);
  const semPreparo = combinarReceitas(
    [receita],
    marcar("peito-frango", "batata"),
    { restricoes: [] },
  );
  assert.notEqual(semPreparo[0]?.camada, "agora");
});

test("oportunidade de preparo: corte marcado sem preparo vira 'tenho moído'", () => {
  assert.deepEqual(
    oportunidadePreparo(marcar("patinho", "batata"), "carne-moida"),
    { ingredienteId: "patinho", preparo: "moido" },
  );
  // Já declarado: nada a oferecer. Sem corte elegível: nada também.
  assert.equal(
    oportunidadePreparo([{ ingredienteId: "patinho", preparo: "moido" }], "carne-moida"),
    undefined,
  );
  assert.equal(oportunidadePreparo(marcar("ovo", "batata"), "carne-moida"), undefined);
});

test("voz: 'patinho moído' declara preparo; 'carne moída' não declara nada", () => {
  assert.deepEqual(
    [...preparosDaFala("patinho moído e batata", ["patinho", "batata"])],
    [["patinho", "moido"]],
  );
  assert.deepEqual(
    [...preparosDaFala("carne moída e batata", ["carne-moida", "batata"])],
    [],
  );
  // Dois cortes e singular: ambíguo, não chuta. Plural: vale para os dois.
  assert.deepEqual(
    [...preparosDaFala("patinho, acém moído", ["patinho", "acem"])],
    [],
  );
  assert.deepEqual(
    [...preparosDaFala("patinho e acém moídos", ["patinho", "acem"])],
    [["patinho", "moido"], ["acem", "moido"]],
  );
});

test("catálogo real: patinho moído destrava receitas de carne moída em agora", () => {
  const base = marcar("batata", "cebola", "alho", "tomate", "azeite-oleo", "sal");
  const semPreparo = combinarReceitas(
    RECEITAS,
    [{ ingredienteId: "patinho" }, ...base],
    { restricoes: [] },
  );
  const comPreparo = combinarReceitas(
    RECEITAS,
    [{ ingredienteId: "patinho", preparo: "moido" }, ...base],
    { restricoes: [] },
  );
  const agoraMoida = (resultados: typeof comPreparo) =>
    resultados.filter(
      (r) => r.camada === "agora" && r.receita.principalId === "carne-moida",
    );
  assert.equal(agoraMoida(semPreparo).length, 0);
  assert.ok(agoraMoida(comPreparo).length > 0);
  assert.ok(
    agoraMoida(comPreparo).every((r) =>
      r.preparosUsados.some((uso) => uso.ingredienteId === "patinho"),
    ),
  );
});
