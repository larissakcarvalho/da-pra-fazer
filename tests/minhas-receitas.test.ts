/**
 * Testes de Minhas receitas: modelo, validação, persistência local,
 * conversão para o formato do app, matching pessoal, exportar/importar
 * e a coleção de sincronização sem foto.
 * Regras protegidas: começa vazio, nada pré-carregado, principal não
 * marcado nunca entra em "agora" nem na receita da própria pessoa.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { RECEITAS } from "../src/data/recipes.js";
import {
  CHAVE_MINHAS_RECEITAS,
  FOTO_TAMANHO_MAXIMO_BYTES,
  atualizarMinhaReceita,
  combinarComMinhasReceitas,
  converterParaReceita,
  criarMinhaReceita,
  daSincronizacao,
  ehIdMinhaReceita,
  exportarMinhasReceitas,
  fotoDaMinhaReceita,
  importarMinhasReceitas,
  inserirOuSubstituirMinhaReceita,
  lerMinhasReceitas,
  paraSincronizacao,
  receitasComMinhas,
  removerMinhaReceita,
  salvarMinhasReceitas,
  sanitizarMinhasReceitas,
  validarEntradaMinhaReceita,
  validarFotoDataUrl,
  type ArmazenamentoMinimo,
  type EntradaMinhaReceita,
  type MinhaReceita,
} from "../src/lib/minhas-receitas.js";
import type { SelectedIngredient } from "../src/types.js";

/** localStorage de mentira, só em memória. */
function armazenamentoFake(inicial: Record<string, string> = {}): ArmazenamentoMinimo & {
  mapa: Map<string, string>;
} {
  const mapa = new Map(Object.entries(inicial));
  return {
    mapa,
    getItem: (chave) => mapa.get(chave) ?? null,
    setItem: (chave, valor) => void mapa.set(chave, valor),
    removeItem: (chave) => void mapa.delete(chave),
  };
}

const AGORA = "2026-12-28T12:00:00.000Z";
const DEPOIS = "2026-12-29T12:00:00.000Z";
/** Foto reduzida de mentira: data URL JPEG pequeno e válido no formato. */
const FOTO_PEQUENA = `data:image/jpeg;base64,${"A".repeat(400)}`;

/** Entrada válida de exemplo, como o formulário entregaria. */
const entradaValida = (): EntradaMinhaReceita => ({
  titulo: "Cuscuz da Manu",
  refeicoes: ["cafe-da-manha"],
  minutos: 15,
  porcoes: 2,
  principalId: "cuscuz",
  ingredientes: [
    { ingredienteId: "cuscuz", quantidade: 1 },
    { ingredienteId: "ovo", quantidade: 2 },
    { ingredienteId: "manteiga", quantidade: 1, essencial: false },
  ],
  passos: ["Hidrata o flocão por 5 minutos.", "Cozinha no vapor e serve com o ovo."],
});

function criarValida(opcoes = {}): MinhaReceita {
  const resultado = criarMinhaReceita(entradaValida(), { agoraIso: AGORA, ...opcoes });
  assert.equal(resultado.ok, true);
  return (resultado as { ok: true; receita: MinhaReceita }).receita;
}

const marcar = (...ids: string[]): SelectedIngredient[] =>
  ids.map((ingredienteId) => ({ ingredienteId }));

/* ------------------------------------------------------------------ */
/* Começo vazio e persistência                                         */
/* ------------------------------------------------------------------ */

test("começa vazio: sem nada guardado, nenhuma receita pré-carregada", () => {
  assert.deepEqual(lerMinhasReceitas(armazenamentoFake()), []);
  assert.deepEqual(sanitizarMinhasReceitas(null), []);
  assert.deepEqual(sanitizarMinhasReceitas("lixo"), []);
});

test("salva e lê de volta na chave própria, sem tocar nas outras", () => {
  const armazenamento = armazenamentoFake({ "dpf-favoritas": '["cuscuz-com-ovo"]' });
  const receita = criarValida();
  const gravacao = salvarMinhasReceitas(armazenamento, [receita]);
  assert.equal(gravacao.ok, true);
  assert.ok(armazenamento.mapa.has(CHAVE_MINHAS_RECEITAS));
  assert.equal(armazenamento.mapa.get("dpf-favoritas"), '["cuscuz-com-ovo"]');
  assert.deepEqual(lerMinhasReceitas(armazenamento), [receita]);
});

test("valor corrompido na chave vira lista vazia, sem quebrar", () => {
  const armazenamento = armazenamentoFake({ [CHAVE_MINHAS_RECEITAS]: "{quebrado" });
  assert.deepEqual(lerMinhasReceitas(armazenamento), []);
});

test("falta de espaço no navegador vira mensagem, nunca exceção", () => {
  const semEspaco: ArmazenamentoMinimo = {
    getItem: () => null,
    setItem: () => {
      throw new Error("QuotaExceededError");
    },
    removeItem: () => undefined,
  };
  const resultado = salvarMinhasReceitas(semEspaco, [criarValida()]);
  assert.equal(resultado.ok, false);
  if (!resultado.ok) assert.equal(resultado.motivo, "sem-espaco");
});

test("lista grande demais para o aparelho é recusada antes de gravar", () => {
  // 20 receitas com foto perto do teto passam do limite da chave.
  const fotoGrande = `data:image/jpeg;base64,${"A".repeat(4 * Math.ceil((FOTO_TAMANHO_MAXIMO_BYTES * 4) / 3 / 4))}`;
  const muitas = Array.from({ length: 20 }, (_, indice) => ({
    ...criarValida(),
    id: `minha-${indice}`,
    fotoDataUrl: fotoGrande,
  }));
  const resultado = salvarMinhasReceitas(armazenamentoFake(), muitas);
  assert.equal(resultado.ok, false);
  if (!resultado.ok) assert.equal(resultado.motivo, "grande-demais");
});

/* ------------------------------------------------------------------ */
/* Criar, validar, editar, excluir                                     */
/* ------------------------------------------------------------------ */

test("criar gera id com prefixo, carimba datas e usa a unidade do catálogo", () => {
  const receita = criarValida();
  assert.ok(ehIdMinhaReceita(receita.id));
  assert.equal(receita.criadaEm, AGORA);
  assert.equal(receita.atualizadaEm, AGORA);
  // Unidade omitida no formulário vem do catálogo (ovo = unidades).
  assert.equal(receita.ingredientes.find((i) => i.ingredienteId === "ovo")?.unidade, "unidades");
  assert.equal(receita.dificuldade, "facil");
  assert.equal(receita.panelas, 1);
});

test("principal é sempre essencial, mesmo se o formulário disser o contrário", () => {
  const entrada = entradaValida();
  entrada.ingredientes = [
    { ingredienteId: "cuscuz", quantidade: 1, essencial: false },
    { ingredienteId: "ovo", quantidade: 2 },
  ];
  const resultado = criarMinhaReceita(entrada, { agoraIso: AGORA });
  assert.equal(resultado.ok, true);
  if (resultado.ok) {
    assert.equal(
      resultado.receita.ingredientes.find((i) => i.ingredienteId === "cuscuz")?.essencial,
      true,
    );
  }
});

test("quantidade com vírgula decimal é aceita, como a pessoa digita", () => {
  const entrada = entradaValida();
  entrada.ingredientes = [{ ingredienteId: "leite", quantidade: "1,5" }];
  entrada.principalId = "leite";
  const resultado = validarEntradaMinhaReceita(entrada);
  assert.equal(resultado.ok, true);
  if (resultado.ok) assert.equal(resultado.valor.ingredientes[0]?.quantidade, 1.5);
});

test("validação recusa nome curto, tempo e porções fora do limite", () => {
  const resultado = validarEntradaMinhaReceita({
    ...entradaValida(),
    titulo: " ",
    minutos: 0,
    porcoes: 99,
  });
  assert.equal(resultado.ok, false);
  if (!resultado.ok) {
    const campos = resultado.erros.map((e) => e.campo);
    assert.ok(campos.includes("titulo"));
    assert.ok(campos.includes("minutos"));
    assert.ok(campos.includes("porcoes"));
    assert.ok(resultado.erros.every((e) => e.mensagem.length > 0));
  }
});

test("ingrediente fora do catálogo e repetido são recusados com mensagem", () => {
  const fora = validarEntradaMinhaReceita({
    ...entradaValida(),
    ingredientes: [{ ingredienteId: "ingrediente-inventado", quantidade: 1 }],
    principalId: "ingrediente-inventado",
  });
  assert.equal(fora.ok, false);
  if (!fora.ok) assert.ok(fora.erros.some((e) => e.codigo === "ingrediente-fora-do-catalogo"));

  const repetido = validarEntradaMinhaReceita({
    ...entradaValida(),
    ingredientes: [
      { ingredienteId: "ovo", quantidade: 2 },
      { ingredienteId: "ovo", quantidade: 3 },
    ],
    principalId: "ovo",
  });
  assert.equal(repetido.ok, false);
  if (!repetido.ok) assert.ok(repetido.erros.some((e) => e.codigo === "ingrediente-repetido"));
});

test("principal fora dos ingredientes e passos vazios são recusados", () => {
  const resultado = validarEntradaMinhaReceita({
    ...entradaValida(),
    principalId: "frango",
    passos: [" ", ""],
  });
  assert.equal(resultado.ok, false);
  if (!resultado.ok) {
    assert.ok(resultado.erros.some((e) => e.codigo === "principal-ausente"));
    assert.ok(resultado.erros.some((e) => e.codigo === "passos-vazios"));
  }
});

test("editar mantém id e cadastro, renova a atualização; excluir remove", () => {
  const original = criarValida();
  const editada = atualizarMinhaReceita(
    original,
    { ...entradaValida(), titulo: "Cuscuz da Manu (versão nova)" },
    { agoraIso: DEPOIS },
  );
  assert.equal(editada.ok, true);
  if (!editada.ok) return;
  assert.equal(editada.receita.id, original.id);
  assert.equal(editada.receita.criadaEm, AGORA);
  assert.equal(editada.receita.atualizadaEm, DEPOIS);

  const lista = inserirOuSubstituirMinhaReceita([original], editada.receita);
  assert.equal(lista.length, 1);
  assert.equal(lista[0]?.titulo, "Cuscuz da Manu (versão nova)");
  assert.deepEqual(removerMinhaReceita(lista, original.id), []);
  assert.equal(removerMinhaReceita(lista, "minha-nao-existe").length, 1);
});

test("sanitizar derruba item inválido sozinho e fica com a edição mais nova", () => {
  const antiga = criarValida();
  const nova = { ...antiga, titulo: "Editada depois", atualizadaEm: DEPOIS };
  const lista = sanitizarMinhasReceitas([
    antiga,
    { id: "sem-prefixo", titulo: "Não é receita própria" },
    { ...antiga, id: "minha-quebrada", ingredientes: [] },
    "lixo",
    nova,
  ]);
  assert.equal(lista.length, 1);
  assert.equal(lista[0]?.titulo, "Editada depois");
});

/* ------------------------------------------------------------------ */
/* Foto                                                                */
/* ------------------------------------------------------------------ */

test("foto válida é data URL de imagem dentro do teto; externa e grande, não", () => {
  assert.equal(validarFotoDataUrl(FOTO_PEQUENA).ok, true);
  assert.equal(validarFotoDataUrl("https://exemplo.com/foto.jpg").ok, false);
  const grande = `data:image/jpeg;base64,${"A".repeat(400_000)}`;
  assert.equal(validarFotoDataUrl(grande).ok, false);

  const comFoto = criarMinhaReceita(
    { ...entradaValida(), fotoDataUrl: FOTO_PEQUENA },
    { agoraIso: AGORA },
  );
  assert.equal(comFoto.ok, true);
  if (comFoto.ok) {
    assert.equal(fotoDaMinhaReceita([comFoto.receita], comFoto.receita.id), FOTO_PEQUENA);
  }
  const comFotoRuim = criarMinhaReceita(
    { ...entradaValida(), fotoDataUrl: "https://exemplo.com/foto.jpg" },
    { agoraIso: AGORA },
  );
  assert.equal(comFotoRuim.ok, false);
});

/* ------------------------------------------------------------------ */
/* Conversão e matching pessoal                                        */
/* ------------------------------------------------------------------ */

test("conversão para Recipe: sem refeição marcada entra em qualquer horário", () => {
  const minha = { ...criarValida(), refeicoes: [] as MinhaReceita["refeicoes"] };
  const receita = converterParaReceita(minha);
  assert.equal(receita.id, minha.id);
  assert.equal(receita.culinaria, "Minhas receitas");
  assert.equal(receita.refeicoes.length, 5);
  // Estimativa nutricional nunca é inventada para receita da pessoa.
  assert.equal(receita.caloriasEstimadas, 0);
  assert.equal(receita.proteinaEstimadaGramas, 0);
  assert.match(receita.observacao ?? "", /Receita sua/);
  assert.equal(receitasComMinhas(RECEITAS, [minha]).length, RECEITAS.length + 1);
});

test("matching pessoal: com principal e essenciais marcados, entra em agora", () => {
  const minha = criarValida();
  // Manteiga é opcional nesta receita: faltar não bloqueia o "agora".
  const resultados = combinarComMinhasReceitas(
    RECEITAS,
    [minha],
    marcar("cuscuz", "ovo"),
    { restricoes: [] },
  );
  const dela = resultados.find((r) => r.receita.id === minha.id);
  assert.equal(dela?.camada, "agora");
  assert.equal(dela?.principalFaltando, false);
});

test("matching pessoal: principal não marcado nunca entra em agora", () => {
  const minha = criarValida();
  const resultados = combinarComMinhasReceitas(
    RECEITAS,
    [minha],
    marcar("ovo", "manteiga"),
    { restricoes: [] },
  );
  const dela = resultados.find((r) => r.receita.id === minha.id);
  assert.notEqual(dela?.camada, "agora");
});

test("matching pessoal: nada marcado, receita própria também não entra", () => {
  const resultados = combinarComMinhasReceitas(RECEITAS, [criarValida()], [], {
    restricoes: [],
  });
  assert.equal(resultados.length, 0);
});

test("matching pessoal respeita dieta, refeição e quantidade insuficiente", () => {
  const minha = criarValida();
  const marcados = marcar("cuscuz", "ovo", "manteiga");

  // Tem ovo: dieta vegana exclui a receita própria como qualquer outra.
  const vegano = combinarComMinhasReceitas(RECEITAS, [minha], marcados, {
    restricoes: [],
    dieta: "vegano",
  });
  assert.equal(vegano.some((r) => r.receita.id === minha.id), false);

  // Cadastrada para café da manhã: filtro de janta exclui.
  const janta = combinarComMinhasReceitas(RECEITAS, [minha], marcados, {
    restricoes: [],
    refeicao: "janta",
  });
  assert.equal(janta.some((r) => r.receita.id === minha.id), false);

  // Só 1 ovo em casa e a receita pede 2: sai do "agora".
  const poucoOvo = combinarComMinhasReceitas(
    RECEITAS,
    [minha],
    [{ ingredienteId: "cuscuz" }, { ingredienteId: "ovo", quantidadeAproximada: 1 }],
    { restricoes: [] },
  );
  assert.notEqual(poucoOvo.find((r) => r.receita.id === minha.id)?.camada, "agora");
});

/* ------------------------------------------------------------------ */
/* Exportar e importar                                                 */
/* ------------------------------------------------------------------ */

test("exportar e importar de volta preserva receita e foto", () => {
  const comFoto = { ...criarValida(), fotoDataUrl: FOTO_PEQUENA };
  const texto = exportarMinhasReceitas([comFoto], AGORA);
  const pacote = JSON.parse(texto) as { tipo: string; versao: number };
  assert.equal(pacote.tipo, "minhas-receitas");
  assert.equal(pacote.versao, 1);

  const importacao = importarMinhasReceitas(texto, []);
  assert.equal(importacao.ok, true);
  if (importacao.ok) {
    assert.equal(importacao.importadas, 1);
    assert.deepEqual(importacao.receitas, [comFoto]);
  }
});

test("importar mescla: edição mais nova troca, cópia velha é ignorada", () => {
  const daqui = criarValida();
  const maisNova = { ...daqui, titulo: "Versão do outro aparelho", atualizadaEm: DEPOIS };
  const troca = importarMinhasReceitas(exportarMinhasReceitas([maisNova], DEPOIS), [daqui]);
  assert.equal(troca.ok, true);
  if (troca.ok) {
    assert.equal(troca.atualizadas, 1);
    assert.equal(troca.receitas[0]?.titulo, "Versão do outro aparelho");
  }

  const velha = importarMinhasReceitas(exportarMinhasReceitas([daqui], AGORA), [maisNova]);
  assert.equal(velha.ok, true);
  if (velha.ok) {
    assert.equal(velha.atualizadas, 0);
    assert.equal(velha.ignoradas, 1);
    assert.equal(velha.receitas[0]?.titulo, "Versão do outro aparelho");
  }
});

test("importar pula item inválido contando, e recusa arquivo que não é exportação", () => {
  const boa = criarValida();
  const texto = JSON.stringify({
    tipo: "minhas-receitas",
    versao: 1,
    receitas: [boa, { id: "minha-quebrada" }, 42],
  });
  const resultado = importarMinhasReceitas(texto, []);
  assert.equal(resultado.ok, true);
  if (resultado.ok) {
    assert.equal(resultado.importadas, 1);
    assert.equal(resultado.ignoradas, 2);
  }

  assert.equal(importarMinhasReceitas("{quebrado", []).ok, false);
  assert.equal(importarMinhasReceitas('{"tipo":"outra-coisa","receitas":[]}', []).ok, false);
  const versaoNova = JSON.stringify({ tipo: "minhas-receitas", versao: 99, receitas: [] });
  assert.equal(importarMinhasReceitas(versaoNova, []).ok, false);
  // Lista pura (formato da chave local) também entra.
  assert.equal(importarMinhasReceitas(JSON.stringify([boa]), []).ok, true);
});

/* ------------------------------------------------------------------ */
/* Sincronização sem foto                                              */
/* ------------------------------------------------------------------ */

test("para sincronização a foto fica; ao aplicar, a foto local volta", () => {
  const comFoto = { ...criarValida(), fotoDataUrl: FOTO_PEQUENA };
  const paraEnviar = paraSincronizacao([comFoto]);
  assert.equal(paraEnviar.length, 1);
  assert.equal("fotoDataUrl" in paraEnviar[0]!, false);
  assert.equal(JSON.stringify(paraEnviar).includes("base64"), false);

  // Servidor devolve a mesma receita sem foto: a daqui é preservada.
  const aplicadas = daSincronizacao(paraEnviar, [comFoto]);
  assert.equal(aplicadas[0]?.fotoDataUrl, FOTO_PEQUENA);

  // Receita que só existe no servidor entra sem foto, sem inventar uma.
  const soDoServidor = daSincronizacao(paraEnviar, []);
  assert.equal(soDoServidor[0]?.fotoDataUrl, undefined);
  assert.deepEqual(daSincronizacao("lixo", [comFoto]), []);
});
