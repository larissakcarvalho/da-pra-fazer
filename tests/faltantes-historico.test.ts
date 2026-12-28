/**
 * Testes dos itens locais que faltavam em relação à versão original:
 * histórico "fiz essa", básicos configuráveis, filtro de faltantes,
 * lista com comprados e cronômetro guiado da validação.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { INGREDIENTES } from "../src/data/ingredients.js";
import { RECEITAS } from "../src/data/recipes.js";
import {
  BASICOS_SUGERIDOS,
  basicosParaMatching,
  cronometroZerado,
  decorridoCronometro,
  feitaEm,
  formatarCronometro,
  iniciarCronometro,
  limparComprados,
  migrarLista,
  pausarCronometro,
  registrarFeita,
  removerFeita,
  sanitizarHistorico,
  sanitizarPerfil,
  segundosCronometro,
  textoListaParaEnviar,
  type Perfil,
} from "../src/lib/interface.js";
import { combinarReceitas } from "../src/lib/matching.js";
import type { SelectedIngredient } from "../src/types.js";

const IDS = new Set(RECEITAS.map((r) => r.id));
const marcar = (...ids: string[]): SelectedIngredient[] =>
  ids.map((ingredienteId) => ({ ingredienteId }));

test("histórico: marcar, atualizar data, desfazer e sanitizar", () => {
  const [a, b] = RECEITAS;
  let historico = registrarFeita([], a!.id, "2026-12-20T12:00:00.000Z");
  historico = registrarFeita(historico, b!.id, "2026-12-21T12:00:00.000Z");
  assert.equal(historico[0]?.receitaId, b!.id, "mais recente primeiro");
  // Fazer de novo atualiza a data, sem duplicar o registro.
  historico = registrarFeita(historico, a!.id, "2026-12-28T12:00:00.000Z");
  assert.equal(historico.length, 2);
  assert.equal(feitaEm(historico, a!.id), "2026-12-28T12:00:00.000Z");
  historico = removerFeita(historico, a!.id);
  assert.equal(feitaEm(historico, a!.id), undefined);
  assert.equal(historico.length, 1);
  // Lixo salvo não quebra nem inventa registro.
  assert.deepEqual(sanitizarHistorico("lixo", IDS), []);
  const limpo = sanitizarHistorico([
    { receitaId: b!.id, feitaEm: "2026-12-21T12:00:00.000Z" },
    { receitaId: "nao-existe", feitaEm: "2026-12-21T12:00:00.000Z" },
    { receitaId: a!.id, feitaEm: "data-invalida" },
    { receitaId: b!.id, feitaEm: "2026-12-22T12:00:00.000Z" },
  ], IDS);
  assert.deepEqual(limpo, [{ receitaId: b!.id, feitaEm: "2026-12-22T12:00:00.000Z" }]);
});

const perfilBase: Perfil = {
  consentimentoEm: "2026-12-28T10:00:00.000Z",
  despensa: [],
  basicos: ["sal", "azeite-oleo", "alho"],
  basicosAtivos: false,
  restricoes: [],
};

test("básicos: só entram configurados, consentidos e ligados", () => {
  assert.deepEqual(basicosParaMatching(undefined), [], "sem perfil, começo limpo");
  assert.deepEqual(basicosParaMatching(perfilBase), [], "desligado não conta");
  assert.deepEqual(
    basicosParaMatching({ ...perfilBase, basicosAtivos: true }),
    ["sal", "azeite-oleo", "alho"],
  );
  assert.deepEqual(
    basicosParaMatching({ ...perfilBase, basicos: [], basicosAtivos: true }),
    [],
    "ligado sem lista não inventa básico",
  );
  // Perfil antigo, sem os campos novos, nasce desligado.
  const antigo = sanitizarPerfil({
    consentimentoEm: "2026-12-27T10:00:00.000Z",
    despensa: ["ovo"],
    restricoes: [],
  });
  assert.deepEqual(antigo?.basicos, []);
  assert.equal(antigo?.basicosAtivos, false);
  // Ativo salvo sem lista também não liga sozinho.
  const estranho = sanitizarPerfil({
    consentimentoEm: "2026-12-27T10:00:00.000Z",
    despensa: [],
    basicos: [],
    basicosAtivos: true,
    restricoes: [],
  });
  assert.equal(estranho?.basicosAtivos, false);
  // Sugestões da tela existem de verdade no catálogo.
  const catalogo = new Set(INGREDIENTES.map((i) => i.id));
  assert.ok(BASICOS_SUGERIDOS.every((id) => catalogo.has(id)));
});

test("básicos ligados ajudam no matching sem quebrar a regra da sardinha", () => {
  const marcados = marcar("frango", "tomate", "cebola", "arroz");
  const semBasicos = combinarReceitas(RECEITAS, marcados, { restricoes: [] });
  const comBasicos = combinarReceitas(
    RECEITAS,
    [...marcados, ...basicosParaMatching({ ...perfilBase, basicosAtivos: true })
      .map((ingredienteId) => ({ ingredienteId }))],
    { restricoes: [] },
  );
  const agoraSem = semBasicos.filter((r) => r.camada === "agora").length;
  const agoraCom = comBasicos.filter((r) => r.camada === "agora").length;
  assert.ok(agoraCom >= agoraSem, "básicos nunca pioram o resultado");
  assert.ok(
    comBasicos.filter((r) => r.camada === "agora")
      .every((r) => r.receita.principalId !== "sardinha"),
    "básico não é principal: sardinha continua fora do agora",
  );
});

test("filtro de faltantes máximos: 0, 1, 2 e qualquer", () => {
  const marcados = marcar("frango", "tomate", "cebola", "alho", "arroz", "azeite-oleo", "sal");
  const qualquer = combinarReceitas(RECEITAS, marcados, { restricoes: [] });
  for (const maximo of [0, 1, 2]) {
    const filtrados = combinarReceitas(RECEITAS, marcados, {
      restricoes: [],
      faltantesMaximos: maximo,
    });
    assert.ok(filtrados.length <= qualquer.length);
    assert.ok(
      filtrados.every((r) => r.faltantesEssenciais.length <= maximo),
      `nenhum resultado passa de ${maximo} faltante(s)`,
    );
    if (maximo === 0) {
      assert.ok(filtrados.every((r) => r.camada === "agora"), "0 faltantes = só agora");
    }
  }
  // Combinável com tempo máximo além de 15/30.
  const ate45 = combinarReceitas(RECEITAS, marcados, {
    restricoes: [],
    minutosMaximos: 45,
    faltantesMaximos: 1,
  });
  assert.ok(ate45.every((r) => r.receita.minutos <= 45 && r.faltantesEssenciais.length <= 1));
  const ate60 = combinarReceitas(RECEITAS, marcados, { restricoes: [], minutosMaximos: 60 });
  assert.ok(ate60.every((r) => r.receita.minutos <= 60));
});

test("lista: migra formato antigo, comprado sai do envio e limpa", () => {
  const migrada = migrarLista(["café", { texto: "queijo", comprado: true }, 42, ""]);
  assert.deepEqual(migrada, [
    { texto: "café", comprado: false },
    { texto: "queijo", comprado: true },
  ]);
  assert.deepEqual(migrarLista("lixo"), []);
  assert.equal(textoListaParaEnviar(migrada), "• café", "comprado não vai no WhatsApp/copiar");
  assert.deepEqual(limparComprados(migrada), [{ texto: "café", comprado: false }]);
});

test("cronômetro guiado: iniciar, pausar, retomar, parar e formatar", () => {
  let cronometro = cronometroZerado();
  assert.equal(decorridoCronometro(cronometro, 10_000), 0);
  cronometro = iniciarCronometro(cronometro, 10_000);
  assert.equal(decorridoCronometro(cronometro, 52_000), 42_000);
  cronometro = pausarCronometro(cronometro, 52_000);
  assert.equal(decorridoCronometro(cronometro, 99_000), 42_000, "pausado congela");
  cronometro = iniciarCronometro(cronometro, 100_000);
  cronometro = pausarCronometro(cronometro, 118_000);
  assert.equal(segundosCronometro(cronometro, 200_000), 60, "retomar soma ao acumulado");
  // Iniciar rodando e pausar parado não mudam nada.
  const rodando = iniciarCronometro(cronometroZerado(), 0);
  assert.equal(iniciarCronometro(rodando, 5_000), rodando);
  assert.equal(pausarCronometro(cronometroZerado(), 5_000).acumuladoMs, 0);
  assert.equal(formatarCronometro(42_000), "0:42");
  assert.equal(formatarCronometro(725_000), "12:05");
  assert.equal(formatarCronometro(3_723_000), "1:02:03");
});
