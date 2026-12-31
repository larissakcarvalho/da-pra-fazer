/**
 * Testes da expansão do catálogo (receitas-expansao.ts).
 *
 * Protegem o mesmo contrato da base principal: sem duplicar receita
 * existente, só ingredientes do catálogo de 202 itens, passos e temperos
 * próprios de cada prato, estimativas em faixas plausíveis, matching
 * estrito funcionando (principal marcado libera, substituto explícito
 * satisfaz o genérico, corte específico não vira outro item) e foto
 * própria por prato em assets/pratos/ no esquema .webp + .webp.b64.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { RECEITAS } from "../src/data/recipes.js";
import { DETALHES_RECEITAS } from "../src/data/detalhes-receitas.js";
import { INGREDIENTES } from "../src/data/ingredients.js";
import { FOTOS_PRATO_EXPANSAO, RECEITAS_EXPANSAO } from "../src/data/receitas-expansao.js";
import { DETALHES_EXPANSAO } from "../src/data/detalhes-expansao.js";
import { RECEITAS_LOTES } from "../src/data/receitas-lotes.js";
import { combinarReceitas } from "../src/lib/matching.js";

const PASTA_PRATOS = new URL("../../assets/pratos/", import.meta.url);

test("expansão tem 64 receitas, sem duplicar título nem id do restante do catálogo", () => {
  assert.equal(RECEITAS_EXPANSAO.length, 64);
  assert.equal(Object.keys(DETALHES_EXPANSAO).length, 64);
  // A expansão já está integrada em RECEITAS: a "base" aqui é o
  // restante do catálogo (principal + base aberta + camadas + lotes
  // de cobertura + ingredientes novos), sem ela.
  const idsExpansao = new Set(RECEITAS_EXPANSAO.map((r) => r.id));
  const restante = RECEITAS.filter((r) => !idsExpansao.has(r.id));
  assert.equal(restante.length, 246);
  const titulosBase = new Set(restante.map((r) => r.titulo));
  const idsBase = new Set(restante.map((r) => r.id));
  const titulos = new Set<string>();
  const ids = new Set<string>();
  for (const receita of RECEITAS_EXPANSAO) {
    assert.ok(!titulosBase.has(receita.titulo), `título duplicado da base: ${receita.titulo}`);
    assert.ok(!idsBase.has(receita.id), `id duplicado da base: ${receita.id}`);
    assert.ok(!titulos.has(receita.titulo), `título repetido na expansão: ${receita.titulo}`);
    assert.ok(!ids.has(receita.id), `id repetido na expansão: ${receita.id}`);
    titulos.add(receita.titulo);
    ids.add(receita.id);
    assert.ok(DETALHES_EXPANSAO[receita.titulo], `sem detalhes: ${receita.titulo}`);
    assert.equal(receita.porcoes, 2, receita.titulo);
  }
});

test("só usa ingredientes do catálogo, com quantidade e unidade do catálogo", () => {
  const catalogo = new Map(INGREDIENTES.map((i) => [i.id, i]));
  assert.equal(INGREDIENTES.length, 202);
  for (const receita of RECEITAS_EXPANSAO) {
    assert.ok(catalogo.has(receita.principalId), `${receita.titulo}: principal fora do catálogo`);
    const principal = receita.ingredientes.find((i) => i.ingredienteId === receita.principalId);
    assert.ok(principal?.essencial, `${receita.titulo}: principal precisa ser essencial`);
    for (const item of receita.ingredientes) {
      const ingrediente = catalogo.get(item.ingredienteId);
      assert.ok(ingrediente, `${receita.titulo}: ingrediente fora do catálogo: ${item.ingredienteId}`);
      assert.equal(item.quantidade, ingrediente.quantidadeExemplo, `${receita.titulo}: ${item.ingredienteId}`);
      assert.equal(item.unidade, ingrediente.unidade, `${receita.titulo}: ${item.ingredienteId}`);
      for (const substituto of item.substitutos ?? []) {
        assert.ok(catalogo.has(substituto), `${receita.titulo}: substituto fora do catálogo: ${substituto}`);
      }
    }
  }
});

test("passos reais de 5 a 6 por receita, únicos e sem texto genérico", () => {
  const conjuntos = new Set<string>();
  for (const receita of RECEITAS_EXPANSAO) {
    assert.ok(
      receita.passos.length >= 5 && receita.passos.length <= 6,
      `${receita.titulo}: ${receita.passos.length} passos`,
    );
    for (const passo of receita.passos) {
      assert.ok(passo.trim().length >= 40, `${receita.titulo}: passo curto demais`);
    }
    const conjunto = receita.passos.join("\n");
    assert.ok(!conjuntos.has(conjunto), `passos repetidos: ${receita.titulo}`);
    conjuntos.add(conjunto);
  }
});

test("temperos próprios: conjunto não se repete na expansão nem colide com a base", () => {
  // A base já garante unicidade dentro da culinária; a expansão é toda
  // "brasileira do dia a dia", então não pode colidir com nenhum conjunto
  // existente dessa culinária nem entre si.
  const idsExpansao = new Set(RECEITAS_EXPANSAO.map((r) => r.id));
  const idsLotes = new Set(RECEITAS_LOTES.map((r) => r.id));
  const conjuntosBase = new Set(
    RECEITAS.filter(
      (r) =>
        r.culinaria === "brasileira do dia a dia" &&
        !idsExpansao.has(r.id) &&
        !idsLotes.has(r.id),
    ).map((r) => r.temperos.map((t) => t.nome).join("|")),
  );
  const conjuntos = new Set<string>();
  for (const receita of RECEITAS_EXPANSAO) {
    assert.ok(receita.temperos.length >= 2, `${receita.titulo}: menos de 2 temperos`);
    for (const tempero of receita.temperos) {
      assert.ok(tempero.nome.trim() && tempero.quantidade.trim(), receita.titulo);
      assert.ok(tempero.momento.trim() && tempero.substituicao.trim(), receita.titulo);
      assert.equal(typeof tempero.essencial, "boolean", receita.titulo);
    }
    const conjunto = receita.temperos.map((t) => t.nome).join("|");
    assert.ok(!conjuntos.has(conjunto), `temperos repetidos na expansão: ${receita.titulo}`);
    assert.ok(!conjuntosBase.has(conjunto), `temperos colidem com a base: ${receita.titulo}`);
    conjuntos.add(conjunto);
  }
  // Detalhes da expansão não reaproveitam título da base.
  for (const titulo of Object.keys(DETALHES_EXPANSAO)) {
    assert.ok(!DETALHES_RECEITAS[titulo], `detalhe duplicado da base: ${titulo}`);
  }
});

test("panelas, dificuldade e estimativas em faixas plausíveis", () => {
  for (const receita of RECEITAS_EXPANSAO) {
    assert.ok([1, 2, 3].includes(receita.panelas), `${receita.titulo}: panelas=${receita.panelas}`);
    assert.ok(["facil", "media"].includes(receita.dificuldade), receita.titulo);
    assert.ok(
      receita.caloriasEstimadas >= 80 && receita.caloriasEstimadas <= 950,
      `${receita.titulo}: ${receita.caloriasEstimadas} kcal fora da faixa`,
    );
    assert.ok(
      receita.proteinaEstimadaGramas >= 2 && receita.proteinaEstimadaGramas <= 80,
      `${receita.titulo}: ${receita.proteinaEstimadaGramas} g de proteína fora da faixa`,
    );
    assert.ok(receita.minutos >= 5 && receita.minutos <= 60, `${receita.titulo}: ${receita.minutos} min`);
  }
});

test("matching estrito: principal marcado libera, sem principal não entra em agora", () => {
  const tapioca = RECEITAS_EXPANSAO.find((r) => r.titulo === "Tapioca de banana com canela");
  assert.ok(tapioca);
  const comTudo = combinarReceitas(
    [tapioca],
    [
      { ingredienteId: "tapioca" },
      { ingredienteId: "banana" },
      { ingredienteId: "canela" },
      { ingredienteId: "pasta-amendoim" },
    ],
    { restricoes: [] },
  );
  assert.equal(comTudo[0]?.camada, "agora");
  // Sem o principal marcado, nunca é "agora", mesmo com o resto em casa.
  const semPrincipal = combinarReceitas(
    [tapioca],
    [{ ingredienteId: "banana" }, { ingredienteId: "canela" }],
    { restricoes: [] },
  );
  assert.notEqual(semPrincipal[0]?.camada, "agora");
  assert.equal(semPrincipal[0]?.principalFaltando, true);
});

test("matching estrito: substituto explícito satisfaz o genérico, e só ele", () => {
  const estrogonofe = RECEITAS_EXPANSAO.find((r) => r.titulo === "Estrogonofe rápido de frango");
  assert.ok(estrogonofe);
  // Peito de frango (substituto explícito) satisfaz o "frango" genérico.
  const comPeito = combinarReceitas(
    [estrogonofe],
    [
      { ingredienteId: "peito-frango" },
      { ingredienteId: "creme-de-leite" },
      { ingredienteId: "molho-tomate" },
      { ingredienteId: "arroz" },
    ],
    { restricoes: [] },
  );
  assert.equal(comPeito[0]?.camada, "agora");
  // Patinho não conta como frango: equivalência automática é proibida.
  const comPatinho = combinarReceitas(
    [estrogonofe],
    [
      { ingredienteId: "patinho" },
      { ingredienteId: "creme-de-leite" },
      { ingredienteId: "molho-tomate" },
      { ingredienteId: "arroz" },
    ],
    { restricoes: [] },
  );
  assert.notEqual(comPatinho[0]?.camada, "agora");
  assert.equal(comPatinho[0]?.principalFaltando, true);
});

test("toda receita da expansão tem foto própria leve, com .b64 idêntico", () => {
  assert.deepEqual(
    [...FOTOS_PRATO_EXPANSAO].sort(),
    RECEITAS_EXPANSAO.map((r) => r.id).sort(),
  );
  for (const id of FOTOS_PRATO_EXPANSAO) {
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
    // Mesmo teto das fotos da base: alvo ~60 KB por foto de 800px.
    assert.ok(restaurado.length <= 90_000, `${id}.webp pesado: ${restaurado.length} bytes`);
    // Assinatura WebP (RIFF....WEBP) para não aceitar arquivo trocado.
    const cabecalho = restaurado.subarray(0, 12).toString("ascii");
    assert.ok(cabecalho.startsWith("RIFF") && cabecalho.endsWith("WEBP"), `${id}: não é WebP`);
  }
});
