/**
 * Testes da lógica pura da interface: perfil com consentimento, semana
 * com variedade, quantidades com unidade, voz, hash e exportações.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { INGREDIENTES } from "../src/data/ingredients.js";
import { RECEITAS } from "../src/data/recipes.js";
import {
  alternativasDoDia,
  cartaoCompartilhavel,
  escalarQuantidade,
  gerarSemana,
  hashDaReceita,
  idDaHash,
  interpretarComandoVoz,
  itensDaFala,
  listaDaSemana,
  migrarSemana,
  pacoteExportacao,
  rotuloPanelas,
  sanitizarPerfil,
  sanitizarPreferencias,
  textoValidacoes,
  unidadeEsperada,
} from "../src/lib/interface.js";

const IDS = new Set(RECEITAS.map((r) => r.id));
const POR_ID = new Map(RECEITAS.map((r) => [r.id, r]));

test("perfil sem consentimento registrado não é aproveitado", () => {
  assert.equal(sanitizarPerfil({ despensa: ["ovo"] }), undefined);
  assert.equal(sanitizarPerfil(null), undefined);
  const perfil = sanitizarPerfil({
    consentimentoEm: "2026-12-28T10:00:00.000Z",
    despensa: ["ovo", "ovo", 42],
    restricoes: ["sem-gluten", "inventada"],
    dieta: "vegetariano",
    metaProteinaGramas: 30,
  });
  assert.deepEqual(perfil?.despensa, ["ovo"]);
  assert.deepEqual(perfil?.restricoes, ["sem-gluten"]);
  assert.equal(perfil?.dieta, "vegetariano");
  assert.equal(perfil?.metaProteinaGramas, 30);
});

test("preferências estranhas viram o padrão desligado", () => {
  assert.deepEqual(sanitizarPreferencias("lixo"), { fonteGrande: false, altoContraste: false });
  assert.deepEqual(
    sanitizarPreferencias({ fonteGrande: true, altoContraste: "sim" }),
    { fonteGrande: true, altoContraste: false },
  );
});

test("semana antiga (lista de ids) migra sem perder receitas válidas", () => {
  const [a, b] = RECEITAS;
  const migrada = migrarSemana([a!.id, "nao-existe", b!.id, a!.id], IDS);
  assert.equal(migrada.versao, 2);
  assert.equal(migrada.dias.length, 7);
  assert.equal(migrada.dias[0], a!.id);
  assert.equal(migrada.dias[1], null);
  assert.equal(migrada.dias[2], b!.id);
  assert.equal(migrada.dias[3], null, "repetida vira dia livre");
  assert.deepEqual(migrarSemana(migrada, IDS), migrada, "formato novo passa intacto");
  assert.deepEqual(migrarSemana(undefined, IDS).dias, Array(7).fill(null));
});

test("semana gerada tem 7 dias, sem repetir receita nem principal seguido", () => {
  for (const semente of [0, 7, 42, 1000]) {
    const semana = gerarSemana(RECEITAS, { semente });
    const receitas = semana.dias.map((id) => POR_ID.get(id!));
    assert.ok(receitas.every(Boolean), `semente ${semente}: 7 dias preenchidos`);
    assert.equal(new Set(semana.dias).size, 7, "nenhuma receita repetida");
    for (let dia = 1; dia < 7; dia += 1) {
      assert.notEqual(
        receitas[dia]!.principalId,
        receitas[dia - 1]!.principalId,
        `semente ${semente}: principal não repete em dias seguidos`,
      );
      assert.notEqual(
        receitas[dia]!.culinaria,
        receitas[dia - 1]!.culinaria,
        `semente ${semente}: culinária não repete em dias seguidos`,
      );
    }
  }
});

test("alternativas do dia ficam fora da semana e combinam com os vizinhos", () => {
  const semana = gerarSemana(RECEITAS, { semente: 3 });
  const alternativas = alternativasDoDia(RECEITAS, semana, 2);
  assert.ok(alternativas.length > 0 && alternativas.length <= 4);
  for (const alternativa of alternativas) {
    assert.ok(!semana.dias.includes(alternativa.id));
  }
});

test("lista da semana agrega quantidades e não duplica o que já está lá", () => {
  const semana = gerarSemana(RECEITAS, { semente: 5 });
  const receitas = semana.dias.map((id) => POR_ID.get(id!)!);
  const nome = (id: string) => INGREDIENTES.find((i) => i.id === id)?.nome ?? id;
  const lista = listaDaSemana(receitas, nome, []);
  assert.ok(lista.length > 0);
  assert.ok(lista.every((item) => item.includes("(semana)")));
  const deNovo = listaDaSemana(receitas, nome, lista);
  assert.deepEqual(deNovo, [], "gerar de novo não duplica nada");
  const parcial = listaDaSemana(receitas, nome, [nome(receitas[0]!.principalId)]);
  assert.ok(!parcial.some((item) => item.startsWith(nome(receitas[0]!.principalId))));
});

test("quantidade escala por porções com arredondamento prático", () => {
  assert.equal(escalarQuantidade(400, 2, 4, "g"), 800);
  assert.equal(escalarQuantidade(400, 2, 1, "g"), 200);
  assert.equal(escalarQuantidade(1.5, 2, 3, "xícaras"), 2.25);
  assert.equal(escalarQuantidade(4, 2, 6, "unidades"), 12);
});

test("unidade esperada vem das receitas reais do ingrediente", () => {
  const frango = unidadeEsperada("frango", RECEITAS);
  assert.equal(frango.unidade, "g");
  assert.ok(frango.exemplo > 0, "exemplo é uma quantidade típica real");
  assert.match(unidadeEsperada("ovo", RECEITAS).unidade, /unidade/);
  assert.match(unidadeEsperada("arroz", RECEITAS).unidade, /xícara/);
  assert.deepEqual(unidadeEsperada("inexistente", RECEITAS), { unidade: "porções", exemplo: 1 });
});

test("uma panela usa o dado real receita.panelas", () => {
  const uma = RECEITAS.find((r) => r.panelas === 1)!;
  const duas = RECEITAS.find((r) => r.panelas > 1)!;
  assert.equal(rotuloPanelas(uma), "Uma panela");
  assert.equal(rotuloPanelas(duas), `${duas.panelas} panelas`);
});

test("comandos de voz do modo cozinhar, com e sem acento", () => {
  assert.equal(interpretarComandoVoz("próximo passo"), "proximo");
  assert.equal(interpretarComandoVoz("volta um"), "anterior");
  assert.equal(interpretarComandoVoz("repete aí"), "repetir");
  assert.equal(interpretarComandoVoz("parar"), "parar");
  assert.equal(interpretarComandoVoz("que horas são"), undefined);
});

test("voz de entrada reconhece itens e sinônimos do catálogo", () => {
  const achados = itensDaFala("tenho ovo, tomate e flocão em casa", INGREDIENTES);
  assert.ok(achados.includes("ovo"));
  assert.ok(achados.includes("tomate"));
  assert.ok(achados.includes("cuscuz"), "sinônimo flocão vira cuscuz");
  assert.deepEqual(itensDaFala("não tenho nada", INGREDIENTES), []);
});

test("hash da receita vai e volta; hash estranha não abre nada", () => {
  const id = RECEITAS[0]!.id;
  assert.equal(idDaHash(hashDaReceita(id)), id);
  assert.equal(idDaHash("#outra-coisa"), undefined);
  assert.equal(idDaHash(""), undefined);
});

test("card compartilhável: chamada, resumo público e link direto da receita", () => {
  const receita = RECEITAS.find((r) => r.titulo === "Cuscuz com ovo") ?? RECEITAS[0]!;
  const url = `https://da-pra-fazer-two.vercel.app/${hashDaReceita(receita.id)}`;
  const cartao = cartaoCompartilhavel(receita, url);
  assert.equal(cartao.chamada, `Hoje dá pra fazer ${receita.titulo}`);
  assert.equal(cartao.url, url);
  assert.match(cartao.resumo, new RegExp(`${receita.minutos} min`));
  assert.match(cartao.texto, /Hoje dá pra fazer/);
  assert.match(cartao.texto, /Dá pra Fazer/);
  // O link volta para a mesma receita ao ser aberto por outra pessoa.
  assert.equal(idDaHash(new URL(cartao.url).hash), receita.id);
});

test("card compartilhável não carrega ingredientes nem dados pessoais", () => {
  // Mesmo para receitas com muitos itens, o card só tem título, resumo
  // público (tempo/porções/dificuldade/panelas) e o link: nenhum nome
  // de ingrediente da receita pode aparecer no texto compartilhado.
  for (const receita of RECEITAS.slice(0, 40)) {
    const cartao = cartaoCompartilhavel(receita, `https://exemplo.test/${hashDaReceita(receita.id)}`);
    const tudo = `${cartao.chamada}\n${cartao.resumo}\n${cartao.texto}\n${cartao.url}`.toLowerCase();
    for (const item of receita.ingredientes) {
      const nome = INGREDIENTES.find((i) => i.id === item.ingredienteId)?.nome.toLowerCase();
      if (!nome || receita.titulo.toLowerCase().includes(nome)) continue;
      assert.ok(!tudo.includes(nome), `${receita.titulo}: card vazou o ingrediente ${nome}`);
    }
    assert.ok(!/despensa|perfil|geladeira|marcad/.test(tudo), `${receita.titulo}: card citou dados da pessoa`);
  }
});

test("texto de validação e pacote de exportação carregam os dados", () => {
  const texto = textoValidacoes([{ tempo: "42", nota: "5", travou: "na busca" }]);
  assert.match(texto, /Tempo: 42 segundos/);
  assert.match(texto, /Onde travou: na busca/);
  const pacote = pacoteExportacao({
    favoritas: ["a"],
    lista: ["café"],
    semana: { versao: 2, dias: Array(7).fill(null) },
    preferencias: { fonteGrande: true, altoContraste: false },
    validacoes: [],
    exportadoEm: "2026-12-28T10:00:00.000Z",
  });
  assert.equal(pacote.perfil, null, "sem perfil, exporta null em vez de inventar");
  assert.deepEqual(pacote.favoritas, ["a"]);
});
