/**
 * Testes da camada de dados das receitas.
 *
 * Protegem o que a pessoa lê na tela: cada receita tem passos próprios (nada
 * do texto genérico antigo repetido em todas), temperos do prato, número de
 * panelas e dificuldade reais do preparo, estimativas que variam de verdade
 * e quantidades com unidade realista para a interface mostrar.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { RECEITAS } from "../src/data/recipes.js";
import { DETALHES_RECEITAS } from "../src/data/detalhes-receitas.js";
import { DETALHES_EXPANSAO } from "../src/data/detalhes-expansao.js";
import { DETALHES_BASE_ABERTA } from "../src/data/detalhes-base-aberta.js";
import { DETALHES_CAMADAS } from "../src/data/detalhes-camadas.js";
import { DETALHES_LOTES } from "../src/data/receitas-lotes.js";
import { DETALHES_NOVOS_INGREDIENTES } from "../src/data/receitas-novos-ingredientes.js";
import { INGREDIENTES } from "../src/data/ingredients.js";

/** Passos genéricos que montar() gerava para todas as receitas. */
const PASSOS_GENERICOS_ANTIGOS = [
  "Separe e prepare todos os ingredientes antes de ligar o fogo; isso evita correria no meio do preparo.",
  "Aqueça a panela, refogue a base aromática e os temperos indicados, sem deixar queimar.",
  "Junte o ingrediente principal e os demais itens na ordem do mais demorado para o mais rápido, ajustando sal e líquidos aos poucos.",
  "Cozinhe até o ponto seguro do ingrediente principal, prove, ajuste o tempero e sirva em seguida.",
];

const porTitulo = (titulo: string) => {
  const receita = RECEITAS.find((r) => r.titulo === titulo);
  assert.ok(receita, `receita não encontrada: ${titulo}`);
  return receita;
};

test("são 310 receitas, todas com detalhes próprios e porções base 2", () => {
  // 109 da base principal + 64 da expansão + 5 da base aberta
  // + 12 das camadas regional/fitness + 110 dos lotes de cobertura
  // + 10 dos ingredientes novos (margarina, mexerica, banana-da-terra,
  // farofa pronta e cará).
  assert.equal(RECEITAS.length, 310);
  assert.equal(Object.keys(DETALHES_RECEITAS).length, 109);
  assert.equal(Object.keys(DETALHES_EXPANSAO).length, 64);
  assert.equal(Object.keys(DETALHES_BASE_ABERTA).length, 5);
  assert.equal(Object.keys(DETALHES_CAMADAS).length, 12);
  assert.equal(Object.keys(DETALHES_LOTES).length, 110);
  assert.equal(Object.keys(DETALHES_NOVOS_INGREDIENTES).length, 10);
  const detalhes = { ...DETALHES_RECEITAS, ...DETALHES_EXPANSAO, ...DETALHES_BASE_ABERTA, ...DETALHES_CAMADAS, ...DETALHES_LOTES, ...DETALHES_NOVOS_INGREDIENTES };
  assert.equal(Object.keys(detalhes).length, 310);
  for (const receita of RECEITAS) {
    assert.ok(detalhes[receita.titulo], `sem detalhes: ${receita.titulo}`);
    assert.equal(receita.porcoes, 2, receita.titulo);
  }
});

test("passos são únicos por receita, sem nenhum passo genérico antigo", () => {
  const conjuntos = new Set<string>();
  for (const receita of RECEITAS) {
    assert.ok(receita.passos.length >= 4, `${receita.titulo}: menos de 4 passos`);
    assert.ok(receita.passos.length <= 7, `${receita.titulo}: mais de 7 passos`);
    for (const passo of receita.passos) {
      assert.ok(!PASSOS_GENERICOS_ANTIGOS.includes(passo), `${receita.titulo}: passo genérico antigo`);
      assert.ok(passo.trim().length >= 40, `${receita.titulo}: passo curto demais`);
    }
    const conjunto = receita.passos.join("\n");
    assert.ok(!conjuntos.has(conjunto), `conjunto de passos repetido: ${receita.titulo}`);
    conjuntos.add(conjunto);
  }
  assert.equal(conjuntos.size, RECEITAS.length);
});

test("passos trazem o preparo real de pratos conhecidos", () => {
  const moqueca = porTitulo("Moqueca baiana de peixe");
  assert.ok(moqueca.passos.some((p) => p.includes("dendê")));
  const carbonara = porTitulo("Carbonara adaptada sem creme");
  assert.ok(carbonara.passos.some((p) => p.includes("fora do fogo")));
  const ceviche = porTitulo("Ceviche de peixe com limão");
  assert.ok(
    ceviche.passos.some((p) => p.includes("cru") && p.includes("não 'cozinha' de verdade")),
    "ceviche precisa avisar que limão não cozinha o peixe",
  );
});

test("temperos são do prato: variam dentro da mesma culinária", () => {
  for (const receita of RECEITAS) {
    assert.ok(receita.temperos.length >= 2, `${receita.titulo}: menos de 2 temperos`);
    for (const tempero of receita.temperos) {
      assert.ok(tempero.nome.trim(), receita.titulo);
      assert.ok(tempero.quantidade.trim(), `${receita.titulo}: tempero sem quantidade`);
      assert.ok(tempero.momento.trim(), `${receita.titulo}: tempero sem momento`);
      assert.ok(tempero.substituicao.trim(), `${receita.titulo}: tempero sem substituição`);
      assert.equal(typeof tempero.essencial, "boolean", receita.titulo);
    }
  }
  // Nenhum conjunto de temperos se repete entre receitas da mesma culinária.
  const porCulinaria = new Map<string, Set<string>>();
  for (const receita of RECEITAS) {
    const conjunto = receita.temperos.map((t) => t.nome).join("|");
    const vistos = porCulinaria.get(receita.culinaria) ?? new Set<string>();
    assert.ok(!vistos.has(conjunto), `temperos repetidos em ${receita.culinaria}: ${receita.titulo}`);
    vistos.add(conjunto);
    porCulinaria.set(receita.culinaria, vistos);
  }
});

test("temperos coerentes: dendê na baiana, pimenta-do-reino na carbonara, brigadeiro sem sal de refogado", () => {
  const moqueca = porTitulo("Moqueca baiana de peixe");
  assert.ok(moqueca.temperos.some((t) => t.nome.includes("dendê") && t.essencial));
  assert.ok(moqueca.temperos.some((t) => t.nome.includes("coentro")));
  const carbonara = porTitulo("Carbonara adaptada sem creme");
  assert.ok(carbonara.temperos.some((t) => t.nome.includes("pimenta-do-reino") && t.essencial));
  const brigadeiro = porTitulo("Brigadeiro de colher");
  assert.ok(!brigadeiro.temperos.some((t) => t.momento.includes("refogado")));
  assert.ok(!brigadeiro.temperos.some((t) => t.nome === "sal" && t.essencial));
});

test("panelas é dado real do preparo, não heurística de minutos", () => {
  for (const receita of RECEITAS) {
    assert.ok([1, 2, 3].includes(receita.panelas), `${receita.titulo}: panelas=${receita.panelas}`);
  }
  // Se fosse conta de tempo, toda receita rápida seria 1 panela e toda
  // demorada seria 2. Não é: massa rápida suja panela e frigideira, e
  // moqueca demorada faz tudo numa panela só.
  assert.ok(RECEITAS.some((r) => r.minutos <= 15 && r.panelas >= 2), "rápida com 2+ panelas");
  assert.ok(RECEITAS.some((r) => r.minutos > 15 && r.panelas === 1), "demorada com 1 panela");
  assert.ok(RECEITAS.some((r) => r.panelas === 3), "existe prato de 3 panelas");
  assert.equal(porTitulo("Espaguete alho e óleo").panelas, 2);
  assert.equal(porTitulo("Moqueca baiana de peixe").panelas, 1);
  assert.equal(porTitulo("Guacamole com torradas").panelas, 1);
  assert.equal(porTitulo("Virado paulista rápido").panelas, 3);
});

test("dificuldade segue a técnica, não só os minutos", () => {
  assert.ok(RECEITAS.some((r) => r.dificuldade === "facil" && r.minutos > 20), "fácil demorada");
  assert.ok(RECEITAS.some((r) => r.dificuldade === "media" && r.minutos <= 20), "média rápida");
  assert.equal(porTitulo("Carbonara adaptada sem creme").dificuldade, "media");
  assert.equal(porTitulo("Guacamole com torradas").dificuldade, "facil");
});

test("calorias e proteína variam de verdade e ficam em faixas plausíveis", () => {
  const calorias = new Set(RECEITAS.map((r) => r.caloriasEstimadas));
  const proteinas = new Set(RECEITAS.map((r) => r.proteinaEstimadaGramas));
  assert.ok(calorias.size >= 50, `só ${calorias.size} valores de calorias`);
  assert.ok(proteinas.size >= 30, `só ${proteinas.size} valores de proteína`);
  for (const receita of RECEITAS) {
    assert.ok(
      receita.caloriasEstimadas >= 80 && receita.caloriasEstimadas <= 950,
      `${receita.titulo}: ${receita.caloriasEstimadas} kcal fora da faixa`,
    );
    assert.ok(
      receita.proteinaEstimadaGramas >= 2 && receita.proteinaEstimadaGramas <= 80,
      `${receita.titulo}: ${receita.proteinaEstimadaGramas} g de proteína fora da faixa`,
    );
  }
  // A estimativa soma a receita inteira: salada leve abaixo de prato com
  // bacon e queijo, e doce com leite condensado no topo.
  const salada = porTitulo("Salada de pepino e amendoim");
  const carbonara = porTitulo("Carbonara adaptada sem creme");
  const brigadeiro = porTitulo("Brigadeiro de colher");
  assert.ok(salada.caloriasEstimadas < carbonara.caloriasEstimadas);
  assert.ok(brigadeiro.caloriasEstimadas > 600, "brigadeiro tem que ser calórico");
  assert.ok(carbonara.proteinaEstimadaGramas > salada.proteinaEstimadaGramas);
});

test("toda quantidade tem unidade realista, sem 'porção' genérica", () => {
  const unidadesRealistas = new Set([
    "g", "unidade", "unidades", "xícara", "xícaras", "xícaras cozido",
    "xícaras em cubos", "xícaras de folhas", "colher de chá",
    "colheres de sopa", "colher de sopa", "dentes", "fatias", "folhas", "maço", "pé",
    "lata", "latas", "caixa", "garrafinha", "potes", "pacotes",
  ]);
  const idsUsados = new Set<string>();
  for (const receita of RECEITAS) {
    assert.ok(receita.ingredientes.length >= 2, receita.titulo);
    for (const item of receita.ingredientes) {
      idsUsados.add(item.ingredienteId);
      assert.notEqual(item.unidade, "porção", `${receita.titulo}: ${item.ingredienteId} sem unidade`);
      assert.ok(
        unidadesRealistas.has(item.unidade),
        `${receita.titulo}: unidade inesperada "${item.unidade}"`,
      );
      assert.ok(item.quantidade > 0, `${receita.titulo}: quantidade zerada`);
    }
  }
  // Todo ingrediente usado existe no catálogo selecionável.
  const catalogo = new Set(INGREDIENTES.map((i) => i.id));
  for (const id of idsUsados) assert.ok(catalogo.has(id), `ingrediente fora do catálogo: ${id}`);
});
