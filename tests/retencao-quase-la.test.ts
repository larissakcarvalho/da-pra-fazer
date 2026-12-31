/**
 * Medição dos feedbacks (31/12): retenção "segunda noite" e escolha no
 * "quase lá" (cozinhar mesmo faltando item × lista pra amanhã).
 * Só faixas/rótulos fechados — nunca data, id, ingrediente ou nome.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { diaLocal, diasEntre, faixaDeRetorno, registrarVisita } from "../src/lib/retencao.js";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const main = readFileSync(join(raiz, "src/main.ts"), "utf8");
const eventos = readFileSync(join(raiz, "src/lib/eventos.ts"), "utf8");

test("faixas de retorno cobrem primeira vez, mesmo dia e distâncias", () => {
  assert.equal(faixaDeRetorno(null), "primeira_vez");
  assert.equal(faixaDeRetorno(0), "mesmo_dia");
  assert.equal(faixaDeRetorno(1), "dia_seguinte");
  assert.equal(faixaDeRetorno(5), "2_7_dias");
  assert.equal(faixaDeRetorno(20), "8_30_dias");
  assert.equal(faixaDeRetorno(90), "31_mais_dias");
});

test("registrarVisita guarda só datas locais e tolera dado corrompido", () => {
  const primeira = registrarVisita(null, "2026-12-31");
  assert.equal(primeira.faixa, "primeira_vez");
  assert.deepEqual(primeira.guardar, { primeira: "2026-12-31", ultima: "2026-12-31" });
  const volta = registrarVisita(primeira.guardar, "2027-01-01");
  assert.equal(volta.faixa, "dia_seguinte");
  assert.equal(volta.guardar.primeira, "2026-12-31");
  assert.equal(registrarVisita({ primeira: "x", ultima: "ontem" }, "2027-01-01").faixa, "primeira_vez");
  assert.equal(diasEntre("2026-12-31", "2027-01-07"), 7);
  assert.match(diaLocal(new Date(2026, 11, 31)), /^2026-12-31$/);
});

test("eventos novos estão na lista fechada e ligados sem dado pessoal", () => {
  assert.match(eventos, /"voltou_outro_dia"/);
  assert.match(eventos, /"quase_la_escolha"/);
  assert.match(main, /registrarEvento\("voltou_outro_dia", \{ faixa: visita\.faixa \}\)/);
  assert.match(main, /escolha: "cozinhar"/);
  assert.match(main, /escolha: "lista_amanha"/);
  assert.match(main, /Lista pra amanhã/);
  // Nenhum evento novo carrega ingrediente, nome ou data.
  for (const trecho of main.match(/registrarEvento\("(voltou_outro_dia|quase_la_escolha)"[^)]*\)/g) ?? []) {
    assert.doesNotMatch(trecho, /ingrediente|nome|data|valor/i);
  }
});
