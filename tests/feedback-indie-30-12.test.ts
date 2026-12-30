/**
 * Testes das melhorias do feedback Indie Hackers (30/12).
 *
 * - Quantidade aproximada curta (1 ovo para receita de 4): não entra
 *   em "agora" (matching estrito), mas o resultado avisa com números
 *   em vez de dizer só "falta ovo" — e a receita não some da lista.
 * - Frases em português: busca e voz entendem muçarela, pão de sal,
 *   carne seca, cheiro verde sem hífen, ordem trocada e plural.
 * - Auditoria própria (acessibilidade/SEO/performance): link de pular
 *   conteúdo, foco visível em campo, robots/sitemap no build e
 *   preload da fonte do próprio site, sem recurso de terceiros.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { INGREDIENTES } from "../src/data/ingredients.js";
import { RECEITAS } from "../src/data/recipes.js";
import { buscarIngredientes, itensDaFala } from "../src/lib/interface.js";
import { combinarReceitas } from "../src/lib/matching.js";
import type { Recipe, SelectedIngredient } from "../src/types.js";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const filtros = { restricoes: [], assumirBasicosCozinha: true } as const;

/** Receita sintética mínima: omelete de 4 ovos. */
function omelete(): Recipe {
  return {
    id: "omelete-teste",
    titulo: "Omelete de teste",
    culinaria: "brasileira",
    refeicoes: ["cafe-da-manha"],
    minutos: 10,
    porcoes: 2,
    dificuldade: "facil",
    panelas: 1,
    principalId: "ovo",
    ingredientes: [
      { ingredienteId: "ovo", quantidade: 4, unidade: "unidades", essencial: true },
      { ingredienteId: "sal", quantidade: 1, unidade: "colher de chá", essencial: true },
    ],
    temperos: [],
    passos: ["Bata e frite."],
    caloriasEstimadas: 300,
    proteinaEstimadaGramas: 20,
    versaoAdaptada: false,
  };
}

test("quantidade curta: 1 ovo para receita de 4 não entra em agora, mas avisa", () => {
  const marcados: SelectedIngredient[] = [{ ingredienteId: "ovo", quantidadeAproximada: 1 }];
  const [resultado] = combinarReceitas([omelete()], marcados, { ...filtros, restricoes: [] });
  assert.ok(resultado, "receita com quantidade curta não pode sumir da lista");
  assert.notEqual(resultado.camada, "agora", "quantidade curta nunca é 'dá pra fazer agora'");
  assert.deepEqual(resultado.quantidadesInsuficientes, [
    {
      ingredienteId: "ovo",
      marcadoId: "ovo",
      tem: 1,
      precisa: 4,
      unidade: "unidades",
      essencial: true,
    },
  ]);
  assert.match(resultado.explicacao, /Quantidade curta: você marcou 1 unidades de ovo e a receita pede 4 unidades/);
  assert.match(resultado.explicacao, /reduzir a porção ou completar/);
  assert.doesNotMatch(resultado.explicacao, /Falta só: Ovo/, "não pode dizer que falta o que a pessoa tem");
});

test("quantidade suficiente ou não informada continua entrando em agora", () => {
  for (const marcados of [
    [{ ingredienteId: "ovo", quantidadeAproximada: 6 }],
    [{ ingredienteId: "ovo", quantidadeAproximada: 4 }],
    [{ ingredienteId: "ovo" }],
  ] as SelectedIngredient[][]) {
    const [resultado] = combinarReceitas([omelete()], marcados, { ...filtros, restricoes: [] });
    assert.equal(resultado?.camada, "agora");
    assert.deepEqual(resultado?.quantidadesInsuficientes, []);
  }
});

test("quantidade curta no catálogo real: 1 ovo avisa nas receitas de ovo", () => {
  const resultados = combinarReceitas(
    RECEITAS,
    [
      { ingredienteId: "ovo", quantidadeAproximada: 1 },
      { ingredienteId: "arroz" },
      { ingredienteId: "tomate" },
    ],
    { ...filtros, restricoes: [] },
  );
  const comAviso = resultados.filter((r) =>
    r.quantidadesInsuficientes.some((c) => c.ingredienteId === "ovo" && c.tem === 1),
  );
  assert.ok(comAviso.length > 0, "alguma receita de ovo precisa mostrar o aviso");
  for (const resultado of comAviso) {
    assert.notEqual(resultado.camada, "agora");
    assert.match(resultado.explicacao, /Quantidade curta/);
  }
});

test("busca pt-BR: sinônimo, hífen, ordem trocada e plural acham o item", () => {
  const ids = (termo: string) => buscarIngredientes(INGREDIENTES, termo).map((i) => i.id);
  assert.ok(ids("muçarela").includes("queijo-mussarela"), "muçarela é grafia comum");
  assert.ok(ids("mussarela queijo").includes("queijo-mussarela"), "ordem trocada");
  assert.ok(ids("cheiro verde").includes("cheiro-verde"), "sem hífen");
  assert.ok(ids("cheiro-verde").includes("cheiro-verde"), "com hífen");
  assert.ok(ids("batata doce").includes("batata-doce"));
  assert.ok(ids("pão de sal").includes("pao"));
  assert.ok(ids("cacetinho").includes("pao"));
  assert.ok(ids("carne seca").includes("carne-de-sol"));
  assert.ok(ids("jabá").includes("carne-de-sol"));
  assert.ok(ids("tomate cereja").includes("tomate"));
  assert.ok(ids("cebola roxa").includes("cebola"));
  assert.ok(ids("pimentão amarelo").includes("pimentao"));
  assert.ok(ids("limão siciliano").includes("limao"));
  assert.ok(ids("abóbora cabotiá").includes("abobora"));
  assert.ok(ids("parafuso").includes("macarrao"));
  assert.ok(ids("frangos").includes("frango"), "plural simples");
  assert.ok(ids("pimentões").includes("pimentao"), "plural em -ões");
  assert.ok(ids("limões").includes("limao"));
  assert.deepEqual(ids("xyzzy-inexistente"), []);
  assert.equal(ids("").length, INGREDIENTES.length, "busca vazia devolve o catálogo");
});

test("voz pt-BR: frase comum não marca item errado", () => {
  // "Pão de sal" não pode marcar sal junto; o termo longo vence.
  assert.deepEqual(itensDaFala("tenho pão de sal e manteiga", INGREDIENTES), ["pao", "manteiga"]);
  // "Carne seca" é charque/carne de sol, não carne genérica.
  assert.deepEqual(itensDaFala("carne seca e macaxeira", INGREDIENTES), ["carne-de-sol", "mandioca"]);
  assert.deepEqual(itensDaFala("muçarela e tomate", INGREDIENTES), ["queijo-mussarela", "tomate"]);
  assert.deepEqual(itensDaFala("cheiro verde e ovo", INGREDIENTES), ["cheiro-verde", "ovo"]);
  // Plural falado reconhece o mesmo item.
  assert.deepEqual(itensDaFala("frangos, cebolas e pimentões", INGREDIENTES), [
    "frango",
    "cebola",
    "pimentao",
  ]);
  // Preparo continua explícito: patinho moído não vira carne moída sozinho.
  assert.deepEqual(itensDaFala("patinho moído", INGREDIENTES), ["patinho"]);
});

test("auditoria: pular conteúdo, foco visível, robots/sitemap e preload", () => {
  const main = readFileSync(join(raiz, "src/main.ts"), "utf8");
  const css = readFileSync(join(raiz, "src/styles.css"), "utf8");
  const index = readFileSync(join(raiz, "index.html"), "utf8");

  assert.match(main, /class="pular-conteudo" href="#conteudo"/, "link de pular para o conteúdo");
  assert.match(main, /<main id="conteudo" tabindex="-1"/);
  assert.match(css, /\.pular-conteudo:focus-visible/);
  assert.doesNotMatch(css, /outline: none/, "campo focado precisa de anel visível");
  assert.match(main, /pilula-quantidade-curta/, "card mostra a pílula de quantidade curta");
  assert.doesNotMatch(main, /aria-current="false"/, "aba inativa não declara aria-current");

  assert.ok(existsSync(join(raiz, "robots.txt")), "robots.txt na raiz do projeto");
  assert.ok(existsSync(join(raiz, "sitemap.xml")), "sitemap.xml na raiz do projeto");
  assert.ok(existsSync(join(raiz, "dist/robots.txt")), "build copia robots.txt para o dist");
  assert.ok(existsSync(join(raiz, "dist/sitemap.xml")), "build copia sitemap.xml para o dist");
  assert.match(readFileSync(join(raiz, "robots.txt"), "utf8"), /Sitemap: https:\/\/da-pra-fazer-two\.vercel\.app\/sitemap\.xml/);

  // Preload só da fonte do próprio site; nada de terceiros ao abrir.
  assert.match(index, /rel="preload" href="\.\/assets\/fontes\/bricolage-latin\.woff2" as="font"/);
  assert.match(index, /property="og:image:type" content="image\/png"/);
});
