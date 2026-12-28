/**
 * Testes da sincronização por código secreto: geração e conferência
 * do código, mesclagem (última escrita vence por coleção), pacote sem
 * dados pessoais e degradação para somente-local sem servidor.
 */
import assert from "node:assert/strict";
import test from "node:test";
import {
  aplicarPacote,
  apagarNoServidor,
  codigoValido,
  gerarCodigoSecreto,
  guardarCodigo,
  lerCodigoGuardado,
  marcarAlteracao,
  mesclarPacotes,
  montarPacote,
  normalizarCodigo,
  pacoteDoArmazenamento,
  sincronizarAgora,
  type ArmazenamentoLocal,
  type Buscar,
  type PacoteSincronizacao,
} from "../src/lib/sincronizacao.js";

/** localStorage de mentira, só em memória. */
function armazenamentoFake(inicial: Record<string, string> = {}): ArmazenamentoLocal {
  const mapa = new Map(Object.entries(inicial));
  return {
    getItem: (chave) => mapa.get(chave) ?? null,
    setItem: (chave, valor) => void mapa.set(chave, valor),
    removeItem: (chave) => void mapa.delete(chave),
  };
}

const AGORA = "2026-12-28T12:00:00.000Z";
const ANTES = "2026-12-27T12:00:00.000Z";
const DEPOIS = "2026-12-29T12:00:00.000Z";

test("código gerado tem 5 grupos de 4, confere e guarda 95 bits", () => {
  const codigo = gerarCodigoSecreto();
  assert.match(codigo, /^[0-9A-Z]{4}(-[0-9A-Z]{4}){4}$/);
  assert.equal(codigoValido(codigo), true);
  // 19 símbolos sorteados de um alfabeto de 32 = 19 × 5 = 95 bits.
  assert.equal(normalizarCodigo(codigo)?.length, 20);
  // Dois códigos seguidos não se repetem.
  assert.notEqual(gerarCodigoSecreto(), gerarCodigoSecreto());
});

test("geração com aleatoriedade fixa é determinística e válida", () => {
  const fixo = (quantidade: number) => new Uint8Array(quantidade).fill(0);
  const codigo = gerarCodigoSecreto(fixo);
  assert.equal(codigoValido(codigo), true);
  assert.equal(codigo, gerarCodigoSecreto(fixo));
});

test("validação aceita caixa baixa, espaços e trocas de leitura", () => {
  const codigo = gerarCodigoSecreto();
  assert.equal(codigoValido(codigo.toLowerCase()), true);
  assert.equal(codigoValido(codigo.replaceAll("-", " ")), true);
  assert.equal(codigoValido(`  ${codigo}  `), true);
});

test("validação recusa erro de digitação, tamanho errado e lixo", () => {
  const codigo = gerarCodigoSecreto();
  const simbolos = normalizarCodigo(codigo)!;
  // Troca o último símbolo sorteado: o de conferência não bate mais.
  const trocado = simbolos.slice(0, 18) + (simbolos[18] === "0" ? "1" : "0") + simbolos[19];
  assert.equal(codigoValido(trocado), false);
  assert.equal(codigoValido("ABCD-EFGH"), false);
  assert.equal(codigoValido(""), false);
  assert.equal(codigoValido("não é um código secreto válido!"), false);
});

test("código guardado volta normalizado; inválido não é guardado", () => {
  const armazenamento = armazenamentoFake();
  const codigo = gerarCodigoSecreto();
  assert.equal(guardarCodigo(armazenamento, codigo.toLowerCase()), true);
  assert.equal(lerCodigoGuardado(armazenamento), normalizarCodigo(codigo));
  assert.equal(guardarCodigo(armazenamento, "curto"), false);
  assert.equal(lerCodigoGuardado(armazenamento), normalizarCodigo(codigo));
});

test("mesclagem: última escrita vence por coleção, sem misturar itens", () => {
  const local: PacoteSincronizacao = {
    versao: 1,
    colecoes: {
      favoritas: { dados: ["ovo-mexido"], atualizadoEm: DEPOIS },
      lista: { dados: [{ texto: "leite", comprado: false }], atualizadoEm: ANTES },
    },
  };
  const servidor: PacoteSincronizacao = {
    versao: 1,
    colecoes: {
      favoritas: { dados: ["arroz-soltinho"], atualizadoEm: ANTES },
      lista: { dados: [{ texto: "ovos", comprado: true }], atualizadoEm: DEPOIS },
      historico: {
        dados: [{ receitaId: "ovo-mexido", feitaEm: ANTES }],
        atualizadoEm: ANTES,
      },
    },
  };
  const { pacote, vindasDoServidor } = mesclarPacotes(local, servidor);
  // Favoritas locais são mais novas: ficam, inteiras.
  assert.deepEqual(pacote.colecoes.favoritas?.dados, ["ovo-mexido"]);
  // Lista do servidor é mais nova: vence inteira, sem juntar os itens.
  assert.deepEqual(pacote.colecoes.lista?.dados, [{ texto: "ovos", comprado: true }]);
  // Coleção que só existe no servidor é mantida e marcada para aplicar.
  assert.deepEqual(vindasDoServidor.sort(), ["historico", "lista"]);
});

test("mesclagem: empate de carimbo mantém a versão local", () => {
  const local: PacoteSincronizacao = {
    versao: 1,
    colecoes: { favoritas: { dados: ["daqui"], atualizadoEm: AGORA } },
  };
  const servidor: PacoteSincronizacao = {
    versao: 1,
    colecoes: { favoritas: { dados: ["de-la"], atualizadoEm: AGORA } },
  };
  const { pacote, vindasDoServidor } = mesclarPacotes(local, servidor);
  assert.deepEqual(pacote.colecoes.favoritas?.dados, ["daqui"]);
  assert.deepEqual(vindasDoServidor, []);
});

test("pacote não carrega nome, e-mail nem campo fora da lista permitida", () => {
  const pacote = montarPacote(
    {
      favoritas: ["ovo-mexido", 42, "ovo-mexido"],
      perfil: {
        consentimentoEm: ANTES,
        despensa: ["ovo"],
        basicos: ["sal"],
        basicosAtivos: true,
        restricoes: ["sem-gluten"],
        nome: "Pessoa Exemplo",
        email: "pessoa@exemplo.com",
        telefone: "0000",
      },
      preferencias: { fonteGrande: true, altoContraste: false, apelido: "x" },
    },
    { favoritas: AGORA, perfil: AGORA, preferencias: AGORA },
    AGORA,
  );
  const texto = JSON.stringify(pacote);
  assert.equal(texto.includes("Pessoa Exemplo"), false);
  assert.equal(texto.includes("pessoa@exemplo.com"), false);
  assert.equal(texto.includes("apelido"), false);
  assert.deepEqual(pacote.colecoes.favoritas?.dados, ["ovo-mexido"]);
  assert.deepEqual(pacote.colecoes.perfil?.dados, {
    consentimentoEm: ANTES,
    despensa: ["ovo"],
    basicos: ["sal"],
    basicosAtivos: true,
    restricoes: ["sem-gluten"],
  });
});

test("perfil sem consentimento não entra; perfil apagado sincroniza null", () => {
  const semConsentimento = montarPacote(
    { perfil: { despensa: ["ovo"] } },
    { perfil: AGORA },
    AGORA,
  );
  assert.equal(semConsentimento.colecoes.perfil, undefined);
  const apagado = montarPacote({ perfil: null }, { perfil: AGORA }, AGORA);
  assert.equal(apagado.colecoes.perfil?.dados, null);
});

test("aparelho novo e vazio não apaga o servidor: pacote sai vazio", () => {
  const armazenamento = armazenamentoFake({
    "dpf-favoritas": "[]",
    "dpf-lista": "[]",
    "dpf-preferencias": JSON.stringify({ fonteGrande: false, altoContraste: false }),
  });
  const pacote = pacoteDoArmazenamento(armazenamento, AGORA);
  assert.deepEqual(pacote.colecoes, {});
});

test("carimbo de alteração entra no pacote montado do armazenamento", () => {
  const armazenamento = armazenamentoFake({
    "dpf-favoritas": JSON.stringify(["ovo-mexido"]),
  });
  marcarAlteracao(armazenamento, "favoritas", ANTES);
  const pacote = pacoteDoArmazenamento(armazenamento, AGORA);
  assert.equal(pacote.colecoes.favoritas?.atualizadoEm, ANTES);
});

test("aplicar pacote grava nas chaves locais e perfil null remove a chave", () => {
  const armazenamento = armazenamentoFake({
    "dpf-perfil": JSON.stringify({ consentimentoEm: ANTES, despensa: [] }),
  });
  const aplicadas = aplicarPacote(armazenamento, {
    versao: 1,
    colecoes: {
      favoritas: { dados: ["ovo-mexido"], atualizadoEm: DEPOIS },
      perfil: { dados: null, atualizadoEm: DEPOIS },
    },
  });
  assert.deepEqual(aplicadas.sort(), ["favoritas", "perfil"]);
  assert.equal(armazenamento.getItem("dpf-favoritas"), JSON.stringify(["ovo-mexido"]));
  assert.equal(armazenamento.getItem("dpf-perfil"), null);
});

test("sem servidor (rede falhando), sincronizar degrada para somente-local", async () => {
  const armazenamento = armazenamentoFake({
    "dpf-favoritas": JSON.stringify(["ovo-mexido"]),
  });
  const semRede: Buscar = async () => {
    throw new Error("sem rede");
  };
  const resultado = await sincronizarAgora(armazenamento, gerarCodigoSecreto(), {
    buscar: semRede,
    agoraIso: AGORA,
  });
  assert.deepEqual(resultado, {
    estado: "somente-local",
    motivo: "sem-servidor",
    aplicadas: [],
  });
  // Nada local foi tocado.
  assert.equal(armazenamento.getItem("dpf-favoritas"), JSON.stringify(["ovo-mexido"]));
});

test("sem variáveis no servidor (503), degrada para somente-local", async () => {
  const armazenamento = armazenamentoFake();
  const naoConfigurado: Buscar = async () => ({
    ok: false,
    status: 503,
    json: async () => ({ erro: "sincronizacao-nao-configurada" }),
  });
  const resultado = await sincronizarAgora(armazenamento, gerarCodigoSecreto(), {
    buscar: naoConfigurado,
    agoraIso: AGORA,
  });
  assert.equal(resultado.estado, "somente-local");
  assert.equal(resultado.estado === "somente-local" && resultado.motivo, "sem-servidor");
});

test("código inválido nem chama o servidor", async () => {
  let chamou = false;
  const espiao: Buscar = async () => {
    chamou = true;
    throw new Error("não deveria chamar");
  };
  const resultado = await sincronizarAgora(armazenamentoFake(), "codigo-errado", {
    buscar: espiao,
    agoraIso: AGORA,
  });
  assert.equal(chamou, false);
  assert.equal(resultado.estado === "somente-local" && resultado.motivo, "codigo-invalido");
});

test("sincronização completa baixa, mescla, aplica e envia de volta", async () => {
  const armazenamento = armazenamentoFake({
    "dpf-favoritas": JSON.stringify(["daqui"]),
    "dpf-lista": JSON.stringify([{ texto: "leite", comprado: false }]),
  });
  marcarAlteracao(armazenamento, "favoritas", DEPOIS);
  marcarAlteracao(armazenamento, "lista", ANTES);

  const pedidos: { acao: string; codigo: string; colecoes?: unknown }[] = [];
  const servidorFake: Buscar = async (_url, init) => {
    const pedido = JSON.parse(init.body) as (typeof pedidos)[number];
    pedidos.push(pedido);
    if (pedido.acao === "baixar") {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          versao: 1,
          colecoes: {
            favoritas: { dados: ["de-la"], atualizadoEm: ANTES },
            lista: { dados: [{ texto: "ovos", comprado: true }], atualizadoEm: DEPOIS },
          },
        }),
      };
    }
    return { ok: true, status: 200, json: async () => ({ gravadas: ["favoritas"] }) };
  };

  const codigo = gerarCodigoSecreto();
  const resultado = await sincronizarAgora(armazenamento, codigo, {
    buscar: servidorFake,
    agoraIso: AGORA,
  });
  assert.equal(resultado.estado, "sincronizado");
  assert.deepEqual(
    resultado.estado === "sincronizado" ? resultado.aplicadas : [],
    ["lista"],
  );
  // Lista mais nova do servidor foi aplicada; favoritas locais ficaram.
  assert.equal(
    armazenamento.getItem("dpf-lista"),
    JSON.stringify([{ texto: "ovos", comprado: true }]),
  );
  assert.equal(armazenamento.getItem("dpf-favoritas"), JSON.stringify(["daqui"]));
  // O código viaja normalizado, no corpo, e o envio leva o mesclado.
  assert.deepEqual(pedidos.map((p) => p.acao), ["baixar", "enviar"]);
  assert.equal(pedidos[0]?.codigo, normalizarCodigo(codigo));
  const enviado = pedidos[1]?.colecoes as PacoteSincronizacao["colecoes"];
  assert.deepEqual(enviado.favoritas?.dados, ["daqui"]);
  assert.deepEqual(enviado.lista?.dados, [{ texto: "ovos", comprado: true }]);
});

test("apagar no servidor pede a ação certa e degrada sem servidor", async () => {
  const acoes: string[] = [];
  const ok: Buscar = async (_url, init) => {
    acoes.push((JSON.parse(init.body) as { acao: string }).acao);
    return { ok: true, status: 200, json: async () => ({ apagado: true }) };
  };
  assert.deepEqual(await apagarNoServidor(gerarCodigoSecreto(), { buscar: ok }), {
    estado: "apagado",
  });
  assert.deepEqual(acoes, ["apagar"]);

  const fora: Buscar = async () => {
    throw new Error("sem rede");
  };
  assert.deepEqual(await apagarNoServidor(gerarCodigoSecreto(), { buscar: fora }), {
    estado: "somente-local",
    motivo: "sem-servidor",
  });
  assert.deepEqual(await apagarNoServidor("errado", { buscar: ok }), {
    estado: "somente-local",
    motivo: "codigo-invalido",
  });
});

test("função do servidor manda chave sb_secret só no apikey, sem Bearer", async () => {
  // A chave nova do Supabase (sb_secret_...) não é JWT: se ela for
  // também em "Authorization: Bearer", o PostgREST recusa a chamada
  // e a sincronização responde banco-indisponivel.
  const { POST } = await import("../api/sincronizar.js");
  const cabecalhosVistos: Record<string, string>[] = [];
  const fetchOriginal = globalThis.fetch;
  const urlOriginal = process.env.SUPABASE_URL;
  const chaveOriginal = process.env.SUPABASE_SERVICE_ROLE_KEY;
  process.env.SUPABASE_URL = "https://exemplo.supabase.co";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "sb_secret_de_teste";
  globalThis.fetch = (async (_url: unknown, init?: { headers?: Record<string, string> }) => {
    cabecalhosVistos.push(init?.headers ?? {});
    return new Response(JSON.stringify([]), { status: 200 });
  }) as typeof fetch;
  try {
    const resposta = await POST(
      new Request("https://exemplo.test/api/sincronizar", {
        method: "POST",
        body: JSON.stringify({ acao: "baixar", codigo: gerarCodigoSecreto() }),
      }),
    );
    assert.equal(resposta.status, 200);
    assert.equal(cabecalhosVistos[0]?.apikey, "sb_secret_de_teste");
    assert.equal(cabecalhosVistos[0]?.authorization, undefined);
  } finally {
    globalThis.fetch = fetchOriginal;
    if (urlOriginal === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = urlOriginal;
    if (chaveOriginal === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = chaveOriginal;
  }
});
