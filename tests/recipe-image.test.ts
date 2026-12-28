/**
 * Testes das imagens das receitas: nenhuma sem imagem, distribuição
 * variada e coerência básica entre prato e foto ilustrativa.
 */
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { RECEITAS } from "../src/data/recipes.js";
import { CATEGORIAS_IMAGEM, categoriaImagemReceita, imagemReceita } from "../src/lib/recipe-image.js";

test("toda receita tem imagem ilustrativa com arquivo existente e alt honesto", () => {
  assert.equal(RECEITAS.length, 300);
  for (const r of RECEITAS) {
    const imagem = imagemReceita(r);
    assert.ok(CATEGORIAS_IMAGEM.includes(imagem.categoria), r.titulo);
    // No repositório a foto fica em base64 (.webp.b64) e o build restaura
    // o WebP; localmente o .webp também pode existir. Um dos dois basta.
    const webp = new URL(`../../assets/receitas/${imagem.categoria}.webp`, import.meta.url);
    const base64 = new URL(`../../assets/receitas/${imagem.categoria}.webp.b64`, import.meta.url);
    assert.ok(existsSync(webp) || existsSync(base64), imagem.src);
    assert.match(imagem.alt, /^Foto ilustrativa de /);
  }
});

test("distribuição variada: nenhuma imagem em mais de 15% das receitas", () => {
  const contagem = new Map<string, number>();
  for (const r of RECEITAS) {
    const c = categoriaImagemReceita(r);
    contagem.set(c, (contagem.get(c) ?? 0) + 1);
  }
  assert.ok(contagem.size >= 16, `só ${contagem.size} categorias usadas`);
  for (const [categoria, total] of contagem) {
    assert.ok(total / RECEITAS.length <= 0.15, `${categoria} em ${total} receitas`);
  }
});

test("coerência: peixe não mostra frango/carne e doce não mostra sopa", () => {
  const peixes = new Set(["peixe", "atum", "sardinha", "bacalhau", "tambaqui", "pacu", "sururu"]);
  for (const r of RECEITAS) {
    const categoria = categoriaImagemReceita(r);
    if (peixes.has(r.principalId) && r.culinaria.startsWith("brasileira")) {
      assert.ok(["peixe", "salada-vegetariano"].includes(categoria), r.titulo);
    }
    if (r.principalId === "camarao" && r.culinaria.startsWith("brasileira")) {
      assert.equal(categoria, "camarao", r.titulo);
    }
    if (r.refeicoes.includes("doce") && !r.refeicoes.includes("almoco")) {
      assert.equal(categoria, "doce", r.titulo);
    }
    if (r.culinaria === "italiana") assert.equal(categoria, "massa-italiana", r.titulo);
  }
});
