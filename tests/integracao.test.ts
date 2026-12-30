/**
 * Integração das frentes de 28/12: expansão + base aberta no catálogo,
 * sincronização de minhas receitas sem a foto e exportação completa.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { RECEITAS } from "../src/data/recipes.js";
import {
  FOTOS_PRATO_BASE_ABERTA,
  RECEITAS_BASE_ABERTA,
} from "../src/data/receitas-base-aberta.js";
import { imagemReceita } from "../src/lib/recipe-image.js";
import { pacoteExportacao } from "../src/lib/interface.js";
import {
  aplicarPacote,
  limparColecao,
  montarPacote,
  type ArmazenamentoLocal,
} from "../src/lib/sincronizacao.js";
import type { MinhaReceita } from "../src/lib/minhas-receitas.js";

/** Armazenamento em memória para testar a sincronização sem navegador. */
function armazenamentoEmMemoria(inicial: Record<string, string> = {}): ArmazenamentoLocal {
  const dados = new Map(Object.entries(inicial));
  return {
    getItem: (chave) => dados.get(chave) ?? null,
    setItem: (chave, valor) => { dados.set(chave, valor); },
    removeItem: (chave) => { dados.delete(chave); },
  };
}

const MINHA_COM_FOTO: MinhaReceita = {
  id: "minha-teste",
  titulo: "Bolo de teste",
  minutos: 40,
  porcoes: 4,
  dificuldade: "facil",
  panelas: 2,
  refeicoes: ["lanche"],
  principalId: "cenoura",
  ingredientes: [
    { ingredienteId: "cenoura", quantidade: 3, unidade: "unidades", essencial: true },
    { ingredienteId: "ovo", quantidade: 4, unidade: "unidades", essencial: true },
  ],
  passos: ["Bata tudo no liquidificador.", "Asse por 35 minutos."],
  fotoDataUrl: "data:image/jpeg;base64,QUJD",
  criadaEm: "2026-12-28T12:00:00.000Z",
  atualizadaEm: "2026-12-28T12:00:00.000Z",
};

test("base aberta: 5 receitas do Based Cooking com fonte e licença na observação", () => {
  assert.equal(RECEITAS_BASE_ABERTA.length, 5);
  for (const receita of RECEITAS_BASE_ABERTA) {
    assert.match(receita.observacao ?? "", /Based Cooking/);
    assert.match(receita.observacao ?? "", /domínio público \/ The Unlicense/);
    assert.match(receita.observacao ?? "", /https:\/\/based\.cooking\//);
    // Integradas de verdade no catálogo, não só definidas.
    assert.ok(RECEITAS.some((r) => r.id === receita.id), receita.id);
  }
  assert.equal(RECEITAS.length, 310);
});

test("base aberta: as 5 receitas têm foto própria do prato", () => {
  assert.equal(FOTOS_PRATO_BASE_ABERTA.length, 5);
  for (const id of FOTOS_PRATO_BASE_ABERTA) {
    const receita = RECEITAS.find((r) => r.id === id)!;
    const imagem = imagemReceita(receita);
    assert.equal(imagem.src, `./assets/pratos/${id}.webp`);
    assert.equal(imagem.selo, "foto ilustrativa do prato");
  }
});

test("camadas: Ceará com peixada, cuscuz completo e mungunzá, sem duplicar baião", () => {
  const ceara = RECEITAS.filter((r) => r.uf === "CE").map((r) => r.titulo);
  assert.ok(ceara.includes("Baião de dois rápido"));
  assert.ok(ceara.includes("Peixada cearense com leite de coco"));
  assert.ok(ceara.includes("Cuscuz com ovo e queijo coalho"));
  assert.ok(ceara.includes("Mungunzá salgado com carne de sol"));
  // Cada região tem pelo menos 3 pratos com UF registrada.
  const regioes: Record<string, string[]> = {
    norte: ["AC", "AP", "AM", "PA", "RO", "RR", "TO"],
    nordeste: ["AL", "BA", "CE", "MA", "PB", "PE", "PI", "RN", "SE"],
    "centro-oeste": ["DF", "GO", "MT", "MS"],
    sudeste: ["ES", "MG", "RJ", "SP"],
    sul: ["PR", "RS", "SC"],
  };
  for (const [regiao, ufs] of Object.entries(regioes)) {
    const total = RECEITAS.filter((r) => r.uf && ufs.includes(r.uf)).length;
    assert.ok(total >= 3, `${regiao}: só ${total} pratos regionais`);
  }
});

test("camadas fitness/restrições: proteicas rápidas e sem glúten/leite de verdade", async () => {
  const { respeitaRestricoes, respeitaDieta } = await import("../src/lib/matching.js");
  const porId = (id: string) => RECEITAS.find((r) => r.id === id)!;
  const marmita = porId("marmita-proteica-de-frango-batata-doce-e-brocolis");
  assert.ok(marmita.proteinaEstimadaGramas >= 40);
  assert.ok(marmita.minutos <= 25);
  assert.ok(respeitaRestricoes(marmita, ["sem-gluten", "sem-leite"]));
  const bolo = porId("bolo-de-cenoura-sem-gluten-e-sem-leite");
  assert.ok(respeitaRestricoes(bolo, ["sem-gluten", "sem-leite", "sem-lactose"]));
  const tofu = porId("tofu-mexido-proteico-com-legumes");
  assert.ok(respeitaDieta(tofu, "vegano"));
  assert.ok(respeitaRestricoes(tofu, ["sem-gluten", "sem-leite", "sem-ovo"]));
  const crepioca = porId("crepioca-proteica-de-frango-desfiado");
  assert.ok(respeitaRestricoes(crepioca, ["sem-gluten"]));
  assert.ok(crepioca.proteinaEstimadaGramas >= 30);
});

test("sincronização de minhas receitas: a foto nunca entra no pacote", () => {
  const limpa = limparColecao("minhas-receitas", [MINHA_COM_FOTO]);
  assert.ok(limpa);
  assert.equal(JSON.stringify(limpa).includes("fotoDataUrl"), false);
  assert.equal(JSON.stringify(limpa).includes("data:image"), false);

  const pacote = montarPacote(
    { "minhas-receitas": [MINHA_COM_FOTO] },
    { "minhas-receitas": "2026-12-28T12:00:00.000Z" },
    "2026-12-28T12:00:00.000Z",
  );
  assert.equal(JSON.stringify(pacote).includes("fotoDataUrl"), false);
});

test("sincronização de minhas receitas: aplicar preserva a foto local", () => {
  const armazenamento = armazenamentoEmMemoria({
    "dpf-minhas-receitas": JSON.stringify([MINHA_COM_FOTO]),
  });
  // Pacote vindo de outro aparelho: mesma receita, título editado, sem foto.
  const { fotoDataUrl: _foto, ...semFoto } = MINHA_COM_FOTO;
  aplicarPacote(armazenamento, {
    versao: 1,
    colecoes: {
      "minhas-receitas": {
        atualizadoEm: "2026-12-28T13:00:00.000Z",
        dados: [{ ...semFoto, titulo: "Bolo de teste editado" }],
      },
    },
  });
  const aplicadas = JSON.parse(
    armazenamento.getItem("dpf-minhas-receitas") ?? "[]",
  ) as MinhaReceita[];
  assert.equal(aplicadas.length, 1);
  assert.equal(aplicadas[0]!.titulo, "Bolo de teste editado");
  assert.equal(aplicadas[0]!.fotoDataUrl, MINHA_COM_FOTO.fotoDataUrl);
});

test("exportação de dados inclui minhas receitas", () => {
  const pacote = pacoteExportacao({
    favoritas: [],
    lista: [],
    semana: { versao: 2, dias: [null, null, null, null, null, null, null] },
    preferencias: { fonteGrande: false, altoContraste: false },
    validacoes: [],
    minhasReceitas: [MINHA_COM_FOTO],
    exportadoEm: "2026-12-28T12:00:00.000Z",
  });
  assert.deepEqual(pacote.minhasReceitas, [MINHA_COM_FOTO]);
});
