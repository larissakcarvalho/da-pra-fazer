/**
 * Testes de 30/12/2026: páginas por par de ingredientes e catálogo novo.
 *
 * Pares: página só para combinação com pelo menos 2 receitas reais que
 * usam os dois itens como essenciais, URL canônica em português, meta/OG
 * na página gerada, sitemap com os pares e link que abre o app com os
 * dois itens marcados (única exceção ao começo limpo).
 *
 * Catálogo: margarina, mexerica/tangerina, banana-da-terra, farofa
 * pronta e cará como itens próprios, com sinônimos de busca/voz,
 * receitas honestas que os usam e matching estrito — banana comum não
 * conta como banana-da-terra, farinha crua não conta como farofa pronta.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { INGREDIENTES, INGREDIENTE_POR_ID } from "../src/data/ingredients.js";
import { RECEITAS } from "../src/data/recipes.js";
import { RECEITAS_NOVOS_INGREDIENTES } from "../src/data/receitas-novos-ingredientes.js";
import { buscarIngredientes, itensDaFala } from "../src/lib/interface.js";
import { combinarReceitas, substituicaoDirigida } from "../src/lib/matching.js";
import {
  MINIMO_RECEITAS_PAR,
  gerarPares,
  ingredientesDoLink,
  linkAppComIngredientes,
  nomeCurtoIngrediente,
  slugDoPar,
} from "../src/lib/pares.js";
import { imagemReceita } from "../src/lib/recipe-image.js";
import type { SelectedIngredient } from "../src/types.js";

// O teste compilado roda de dist/tests/; a raiz fica dois níveis acima.
const raiz = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const marcar = (...ids: string[]): SelectedIngredient[] =>
  ids.map((ingredienteId) => ({ ingredienteId }));

test("par só ganha página com 2+ receitas reais usando os dois como essenciais", () => {
  const pares = gerarPares(RECEITAS, INGREDIENTES);
  assert.ok(pares.length >= 300, `poucos pares: ${pares.length}`);
  assert.ok(pares.length < 1000, `pares demais (página vazia?): ${pares.length}`);
  const slugs = new Set<string>();
  for (const par of pares) {
    assert.ok(!slugs.has(par.slug), `slug repetido: ${par.slug}`);
    slugs.add(par.slug);
    assert.ok(par.receitas.length >= MINIMO_RECEITAS_PAR, par.slug);
    assert.equal(par.slug, slugDoPar(par.ids[0], par.ids[1]), par.slug);
    for (const receita of par.receitas) {
      const essenciais = new Set(
        receita.ingredientes.filter((i) => i.essencial).map((i) => i.ingredienteId),
      );
      assert.ok(essenciais.has(par.ids[0]), `${par.slug}: ${receita.titulo} sem ${par.ids[0]} essencial`);
      assert.ok(essenciais.has(par.ids[1]), `${par.slug}: ${receita.titulo} sem ${par.ids[1]} essencial`);
    }
    // Tempero e azeite/óleo não viram página: ninguém procura isso.
    for (const id of par.ids) {
      assert.notEqual(INGREDIENTE_POR_ID.get(id)?.categoria, "temperos", par.slug);
      assert.notEqual(id, "azeite-oleo", par.slug);
    }
  }
  // O exemplo clássico existe, com a pergunta em português.
  const frangoOvo = pares.find((par) => par.slug === "frango-e-ovo");
  assert.ok(frangoOvo, "par frango-e-ovo ausente");
  assert.equal(frangoOvo.pergunta, "O que fazer com frango e ovo?");
  assert.ok(frangoOvo.receitas.length >= 2);
  // Ordem da pergunta não muda a URL canônica.
  assert.equal(slugDoPar("ovo", "frango"), "frango-e-ovo");
  assert.equal(nomeCurtoIngrediente(INGREDIENTE_POR_ID.get("mexerica")!), "mexerica");
  assert.equal(nomeCurtoIngrediente(INGREDIENTE_POR_ID.get("carne")!), "carne");
});

test("página do par é gerada no build com meta, OG, receitas e link pro app", () => {
  const caminho = join(raiz, "dist/o-que-fazer-com/frango-e-ovo/index.html");
  assert.ok(existsSync(caminho), "build não gerou a página frango-e-ovo");
  const html = readFileSync(caminho, "utf8");
  assert.match(html, /<title>O que fazer com frango e ovo\? \d+ receitas rápidas \| Dá pra Fazer<\/title>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/da-pra-fazer-two\.vercel\.app\/o-que-fazer-com\/frango-e-ovo\/" \/>/);
  assert.match(html, /property="og:title" content="O que fazer com frango e ovo\?/);
  assert.match(html, /property="og:image" content="https:\/\/da-pra-fazer-two\.vercel\.app\/assets\/og\.png"/);
  assert.match(html, /name="description" content="Tem frango e ovo em casa\?/);
  assert.match(html, /<h1>O que fazer com frango e ovo\?<\/h1>/);
  assert.match(html, /href="\/\?ingredientes=frango,ovo"/, "link abre o app com os dois marcados");
  assert.match(html, /#receita=/, "cada receita linka para o detalhe no app");
  assert.match(html, /Também pede:/, "página diz o que mais cada receita pede");
  // Sem estilo inline nem script executável: a CSP do site não aceita.
  assert.ok(!/<style[\s>]/.test(html), "página de par com <style> quebra a CSP");
  assert.match(html, /href="\/pares\.css"/);
  assert.ok(existsSync(join(raiz, "dist/pares.css")), "build não copiou pares.css");
  // Índice dos pares existe e lista o exemplo.
  const indice = readFileSync(join(raiz, "dist/o-que-fazer-com/index.html"), "utf8");
  assert.match(indice, /href="\/o-que-fazer-com\/frango-e-ovo\/"/);
});

test("sitemap publicado inclui índice e pares, sem URL repetida", () => {
  const sitemap = readFileSync(join(raiz, "dist/sitemap.xml"), "utf8");
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1] as string);
  assert.ok(urls.includes("https://da-pra-fazer-two.vercel.app/"));
  assert.ok(urls.includes("https://da-pra-fazer-two.vercel.app/o-que-fazer-com/"));
  assert.ok(urls.includes("https://da-pra-fazer-two.vercel.app/o-que-fazer-com/frango-e-ovo/"));
  assert.equal(new Set(urls).size, urls.length, "sitemap com URL repetida");
  const pares = gerarPares(RECEITAS, INGREDIENTES);
  assert.equal(urls.length, pares.length + 2, "sitemap fora de sincronia com os pares");
  for (const par of pares) {
    assert.ok(
      existsSync(join(raiz, `dist/o-que-fazer-com/${par.slug}/index.html`)),
      `sitemap aponta para página que não existe: ${par.slug}`,
    );
  }
});

test("link de par marca só ids do catálogo, sem repetir e com teto", () => {
  assert.equal(linkAppComIngredientes(["frango", "ovo"]), "/?ingredientes=frango,ovo");
  assert.deepEqual(ingredientesDoLink("?ingredientes=frango,ovo", INGREDIENTES), ["frango", "ovo"]);
  assert.deepEqual(ingredientesDoLink("", INGREDIENTES), []);
  assert.deepEqual(ingredientesDoLink("?outra=frango", INGREDIENTES), []);
  assert.deepEqual(
    ingredientesDoLink("?ingredientes=frango,nao-existe,frango,ovo", INGREDIENTES),
    ["frango", "ovo"],
  );
  const muitos = INGREDIENTES.slice(0, 30).map((i) => i.id).join(",");
  assert.equal(ingredientesDoLink(`?ingredientes=${muitos}`, INGREDIENTES).length, 10);
});

test("ingredientes novos existem como itens próprios, com categoria e flags", () => {
  assert.equal(INGREDIENTES.length, 202);
  const esperado: Record<string, string> = {
    margarina: "geladeira-e-freezer",
    mexerica: "hortifruti",
    "banana-da-terra": "hortifruti",
    "farofa-pronta": "despensa",
    cara: "hortifruti",
  };
  for (const [id, categoria] of Object.entries(esperado)) {
    const item = INGREDIENTE_POR_ID.get(id);
    assert.ok(item, `ingrediente novo ausente: ${id}`);
    assert.equal(item.categoria, categoria, id);
    assert.ok(item.sinonimos.length >= 2, `${id} com poucos sinônimos`);
  }
  // Margarina pode levar leite/soro: filtro sem leite e vegano excluem,
  // igual à manteiga. Os outros quatro são vegetais sem glúten.
  assert.deepEqual(INGREDIENTE_POR_ID.get("margarina")?.flags,
    { animal: true, leite: true, lactose: true });
  for (const id of ["mexerica", "banana-da-terra", "farofa-pronta", "cara"]) {
    assert.deepEqual(INGREDIENTE_POR_ID.get(id)?.flags, {}, id);
  }
});

test("busca e voz em português acham os ingredientes novos pelos sinônimos", () => {
  const busca = (termo: string) => buscarIngredientes(INGREDIENTES, termo).map((i) => i.id);
  assert.ok(busca("tangerina").includes("mexerica"));
  assert.ok(busca("bergamota").includes("mexerica"));
  assert.ok(busca("mimosa").includes("mexerica"));
  assert.ok(busca("banana da terra").includes("banana-da-terra"));
  assert.ok(busca("farofa").includes("farofa-pronta"));
  assert.ok(busca("margarina").includes("margarina"));
  assert.ok(busca("cará").includes("cara"));
  assert.deepEqual(itensDaFala("tenho tangerina e margarina", INGREDIENTES),
    ["mexerica", "margarina"]);
  // Banana-da-terra falada é o item específico, não a banana comum.
  assert.deepEqual(itensDaFala("comprei banana da terra e farofa pronta", INGREDIENTES),
    ["banana-da-terra", "farofa-pronta"]);
  assert.deepEqual(itensDaFala("tem cará e ovo", INGREDIENTES), ["cara", "ovo"]);
});

test("cada ingrediente novo tem receitas honestas que o usam de verdade", () => {
  assert.equal(RECEITAS_NOVOS_INGREDIENTES.length, 10);
  assert.equal(RECEITAS.length, 310);
  for (const id of ["margarina", "mexerica", "banana-da-terra", "farofa-pronta", "cara"]) {
    const usando = RECEITAS_NOVOS_INGREDIENTES.filter((receita) =>
      receita.ingredientes.some((item) => item.ingredienteId === id && item.essencial));
    assert.ok(usando.length >= 2, `${id} usado como essencial em ${usando.length} receitas novas`);
  }
  // Sem foto própria ainda: fallback de categoria com selo honesto,
  // nunca foto de outro prato fingindo ser a receita.
  for (const receita of RECEITAS_NOVOS_INGREDIENTES) {
    const imagem = imagemReceita(receita);
    assert.equal(imagem.propria, false, receita.titulo);
    assert.equal(imagem.selo, "foto ilustrativa", receita.titulo);
  }
});

test("matching estrito: item parecido não conta como o item novo", () => {
  // Banana comum não libera a banana-da-terra frita.
  const comBanana = combinarReceitas(RECEITAS,
    marcar("banana", "queijo-coalho", "azeite-oleo"), { restricoes: [] })
    .find((r) => r.receita.id === "banana-da-terra-frita-com-queijo-coalho");
  assert.notEqual(comBanana?.camada, "agora", "banana comum não é banana-da-terra");
  const comTerra = combinarReceitas(RECEITAS,
    marcar("banana-da-terra", "queijo-coalho", "azeite-oleo"), { restricoes: [] })
    .find((r) => r.receita.id === "banana-da-terra-frita-com-queijo-coalho");
  assert.equal(comTerra?.camada, "agora");
  // Farinha de mandioca crua não conta como farofa pronta temperada.
  const comFarinha = combinarReceitas(RECEITAS,
    marcar("farinha-mandioca", "ovo", "cebola", "margarina"), { restricoes: [] })
    .find((r) => r.receita.id === "farofa-pronta-com-ovo-e-cebola");
  assert.notEqual(comFarinha?.camada, "agora", "farinha crua não é farofa pronta");
  const comFarofa = combinarReceitas(RECEITAS,
    marcar("farofa-pronta", "ovo", "cebola", "margarina"), { restricoes: [] })
    .find((r) => r.receita.id === "farofa-pronta-com-ovo-e-cebola");
  assert.equal(comFarofa?.camada, "agora");
  // Cará cozido libera com cará marcado; inhame só entra como troca
  // dirigida nomeada, nunca em silêncio.
  const comCara = combinarReceitas(RECEITAS,
    marcar("cara", "manteiga", "cheiro-verde"), { restricoes: [] })
    .find((r) => r.receita.id === "cara-cozido-com-manteiga-e-cheiro-verde");
  assert.equal(comCara?.camada, "agora");
});

test("trocas dirigidas novas são nomeadas e seguras; as proibidas não existem", () => {
  assert.equal(substituicaoDirigida("manteiga", new Set(["margarina"]))?.paraId, "margarina");
  assert.equal(substituicaoDirigida("margarina", new Set(["manteiga"]))?.paraId, "manteiga");
  assert.equal(substituicaoDirigida("laranja", new Set(["mexerica"]))?.paraId, "mexerica");
  assert.equal(substituicaoDirigida("inhame", new Set(["cara"]))?.paraId, "cara");
  // Banana-da-terra não troca com banana comum, farofa pronta não troca
  // com farinha crua: uso culinário diferente, troca seria desonesta.
  assert.equal(substituicaoDirigida("banana-da-terra", new Set(["banana"])), undefined);
  assert.equal(substituicaoDirigida("banana", new Set(["banana-da-terra"])), undefined);
  assert.equal(substituicaoDirigida("farofa-pronta", new Set(["farinha-mandioca"])), undefined);
  assert.equal(substituicaoDirigida("farinha-mandioca", new Set(["farofa-pronta"])), undefined);
});
