/**
 * Testes das fotos próprias por prato (assets/pratos/<id>.webp).
 *
 * As fotos são geradas em lotes por culinária, então a cobertura ainda é
 * parcial: este teste garante que toda foto declarada em FOTOS_PRATO existe
 * (WebP + .b64 idênticos), que não há arquivo órfão, que receita sem foto
 * própria cai no fallback honesto de categoria — e lista as faltantes no
 * diagnóstico, para o próximo lote saber exatamente o que falta. Quando a
 * cobertura fechar, a lista de faltantes fica vazia.
 */
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { RECEITAS } from "../src/data/recipes.js";
import { FOTOS_PRATO, imagemReceita } from "../src/lib/recipe-image.js";

const PASTA_PRATOS = new URL("../../assets/pratos/", import.meta.url);

test("toda foto própria declarada existe, é leve e aponta para a receita certa", () => {
  const idsReceitas = new Set(RECEITAS.map((r) => r.id));
  for (const id of FOTOS_PRATO) {
    assert.ok(idsReceitas.has(id), `FOTOS_PRATO tem id sem receita: ${id}`);
    const webp = new URL(`${id}.webp`, PASTA_PRATOS);
    const base64 = new URL(`${id}.webp.b64`, PASTA_PRATOS);
    assert.ok(existsSync(base64), `falta assets/pratos/${id}.webp.b64`);
    // O .b64 é a fonte versionada; o .webp solto só existe na
    // máquina de quem gerou a foto (clone limpo e CI não o têm).
    // Quando ele existe, tem que ser idêntico ao restaurado.
    const restaurado = Buffer.from(readFileSync(base64, "utf8").replace(/\s/g, ""), "base64");
    if (existsSync(webp)) {
      assert.ok(restaurado.equals(readFileSync(webp)), `${id}: .b64 difere do .webp`);
    }
    // Alvo ~60 KB por foto (800px); teto folgado para não travar lote novo.
    assert.ok(restaurado.length <= 90_000, `${id}.webp pesado: ${restaurado.length} bytes`);
  }
  for (const r of RECEITAS.filter((receita) => FOTOS_PRATO.has(receita.id))) {
    const imagem = imagemReceita(r);
    assert.equal(imagem.propria, true, r.titulo);
    assert.equal(imagem.src, `./assets/pratos/${r.id}.webp`, r.titulo);
    assert.equal(imagem.selo, "foto ilustrativa do prato", r.titulo);
    assert.match(imagem.alt, /^Foto ilustrativa de /, r.titulo);
    assert.ok(imagem.alt.toLowerCase().includes(r.titulo.toLowerCase()), imagem.alt);
  }
});

test("nenhum arquivo órfão em assets/pratos/", () => {
  const arquivos = existsSync(PASTA_PRATOS) ? readdirSync(PASTA_PRATOS) : [];
  for (const arquivo of arquivos) {
    const id = arquivo.replace(/\.webp(\.b64)?$/, "");
    assert.ok(
      arquivo.endsWith(".webp") || arquivo.endsWith(".webp.b64"),
      `arquivo inesperado em assets/pratos/: ${arquivo}`,
    );
    assert.ok(FOTOS_PRATO.has(id), `foto sem id em FOTOS_PRATO: ${arquivo}`);
  }
});

test("receita sem foto própria usa fallback de categoria honesto (e lista as faltantes)", (t) => {
  const faltantes = RECEITAS.filter((r) => !FOTOS_PRATO.has(r.id));
  for (const r of faltantes) {
    const imagem = imagemReceita(r);
    assert.equal(imagem.propria, false, r.titulo);
    assert.equal(imagem.src, `./assets/receitas/${imagem.categoria}.webp`, r.titulo);
    // Selo de categoria nunca diz "do prato": não fingir foto que não existe.
    assert.equal(imagem.selo, "foto ilustrativa", r.titulo);
  }
  assert.equal(FOTOS_PRATO.size + faltantes.length, RECEITAS.length);
  t.diagnostic(
    `fotos próprias: ${FOTOS_PRATO.size}/${RECEITAS.length}; faltantes: ${faltantes.length}`,
  );
  const porCulinaria = new Map<string, string[]>();
  for (const r of faltantes) {
    porCulinaria.set(r.culinaria, [...(porCulinaria.get(r.culinaria) ?? []), r.id]);
  }
  for (const [culinaria, ids] of porCulinaria) {
    t.diagnostic(`faltantes ${culinaria} (${ids.length}): ${ids.join(", ")}`);
  }
});
