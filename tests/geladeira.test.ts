/**
 * Testes do reconhecimento de foto da geladeira.
 *
 * O modelo de visão é sempre simulado: nenhuma chamada de rede de verdade
 * acontece aqui e nenhuma chave real é usada. A função serverless em
 * api/reconhecer-geladeira.mjs é importada pelo caminho do arquivo porque
 * ela é JavaScript puro fora do tsconfig (ver o cabeçalho dela).
 */
import assert from "node:assert/strict";
import test from "node:test";
import { INGREDIENTES } from "../src/data/ingredients.js";
import {
  TAMANHO_MAXIMO_FOTO_BYTES,
  calcularDimensoesReduzidas,
  filtrarItensReconhecidos,
  interpretarRespostaServidor,
  itensParaConfirmacao,
  validarFotoBase64,
} from "../src/lib/geladeira.js";
import { enviarFotoParaReconhecimento } from "../src/lib/geladeira-cliente.js";

/** Forma mínima da função serverless, para o TypeScript conferir o uso. */
interface ResultadoServidor {
  status: number;
  cabecalhos: Record<string, string>;
  corpo: {
    itens?: { id: string; nome: string; confianca: number }[];
    restantesHoje?: number;
    erro?: string;
    mensagem?: string;
    conferirManualmente?: boolean;
  };
}
interface ModuloApi {
  CATALOGO_GELADEIRA: { id: string; nome: string }[];
  LIMITE_DIARIO_POR_IP: number;
  criarLimitadorDiario: (limite?: number) => {
    registrar: (
      ip: string,
      agora?: Date,
    ) => { permitido: boolean; restantes: number; limite: number };
  };
  processarReconhecimento: (args: Record<string, unknown>) => Promise<ResultadoServidor>;
}

/**
 * Carrega a função serverless. Compilado, este teste mora em dist/tests/
 * (../../api); rodando da fonte, mora em tests/ (../api).
 */
async function carregarApi(): Promise<ModuloApi> {
  for (const relativo of [
    "../../api/reconhecer-geladeira.mjs",
    "../api/reconhecer-geladeira.mjs",
  ]) {
    try {
      return (await import(new URL(relativo, import.meta.url).href)) as ModuloApi;
    } catch {
      // Tenta o próximo caminho.
    }
  }
  throw new Error("api/reconhecer-geladeira.mjs não encontrado");
}

/** Foto falsa pequena, em base64 válido. */
const FOTO_PEQUENA = Buffer.from("foto-falsa-da-geladeira").toString("base64");

/** Resposta simulada do modelo, no formato da API do Gemini. */
function respostaDoModelo(itens: unknown) {
  return {
    ok: true,
    status: 200,
    json: async () => ({
      candidates: [
        { content: { parts: [{ text: JSON.stringify({ itens }) }] } },
      ],
    }),
  };
}

test("catálogo embutido na função serverless é igual ao catálogo do app", async () => {
  const api = await carregarApi();
  assert.equal(api.CATALOGO_GELADEIRA.length, 197);
  assert.deepEqual(
    api.CATALOGO_GELADEIRA,
    INGREDIENTES.map((item) => ({ id: item.id, nome: item.nome })),
  );
});

test("filtragem descarta fora do catálogo, junta duplicados e ordena", () => {
  const itens = filtrarItensReconhecidos(
    [
      { id: "tomate", nome: "nome inventado", confianca: 0.6 },
      { id: "item-que-nao-existe", nome: "???", confianca: 0.99 },
      { id: "ovo", confianca: 85 }, // Porcentagem vira 0,85.
      { id: "tomate", confianca: 0.9 }, // Duplicado: fica a maior confiança.
      { id: "cebola", confianca: "alta" }, // Confiança inválida vira 0.
      "lixo",
      null,
    ],
    INGREDIENTES,
  );
  assert.deepEqual(
    itens.map((item) => item.id),
    ["tomate", "ovo", "cebola"],
  );
  assert.equal(itens[0]?.confianca, 0.9);
  assert.equal(itens[0]?.nome, "Tomate"); // Nome vem do catálogo.
  assert.equal(itens[1]?.confianca, 0.85);
  assert.deepEqual(filtrarItensReconhecidos("não é lista", INGREDIENTES), []);
});

test("validação de foto: tamanho máximo, formato e vazio", () => {
  assert.equal(validarFotoBase64(FOTO_PEQUENA).ok, true);

  // Base64 válido, mas decodificado passa de 1,5 MiB.
  const grande = "A".repeat(2_200_000);
  const validacaoGrande = validarFotoBase64(grande);
  assert.equal(validacaoGrande.ok, false);
  assert.equal(validacaoGrande.codigo, "foto-grande");
  assert.ok(validacaoGrande.bytes > TAMANHO_MAXIMO_FOTO_BYTES);

  assert.equal(validarFotoBase64("não é base64!!").codigo, "foto-invalida");
  assert.equal(validarFotoBase64("").codigo, "foto-invalida");
  assert.equal(validarFotoBase64(undefined).codigo, "foto-invalida");
});

test("redução mantém proporção e nunca amplia foto pequena", () => {
  assert.deepEqual(calcularDimensoesReduzidas(4032, 3024), {
    largura: 1024,
    altura: 768,
  });
  assert.deepEqual(calcularDimensoesReduzidas(3024, 4032), {
    largura: 768,
    altura: 1024,
  });
  assert.deepEqual(calcularDimensoesReduzidas(800, 600), {
    largura: 800,
    altura: 600,
  });
});

test("confirmação item a item sabe o que já estava marcado", () => {
  const paraConfirmar = itensParaConfirmacao(
    [
      { id: "ovo", nome: "Ovo", confianca: 0.95 },
      { id: "leite", nome: "Leite", confianca: 0.5 },
      { id: "tomate", nome: "Tomate", confianca: 0.99 },
    ],
    new Set(["tomate"]),
  );
  assert.equal(paraConfirmar[0]?.sugeridoConfirmado, true);
  assert.equal(paraConfirmar[1]?.sugeridoConfirmado, false);
  assert.equal(paraConfirmar[2]?.jaMarcado, true);
  assert.equal(paraConfirmar[2]?.sugeridoConfirmado, false);
});

test("cliente interpreta sucesso filtrando e erros com código próprio", () => {
  const sucesso = interpretarRespostaServidor(
    200,
    {
      itens: [
        { id: "ovo", confianca: 0.9 },
        { id: "fora-do-catalogo", confianca: 1 },
      ],
      restantesHoje: 9,
    },
    INGREDIENTES,
  );
  assert.equal(sucesso.ok, true);
  if (sucesso.ok) {
    assert.deepEqual(
      sucesso.itens.map((item) => item.id),
      ["ovo"],
    );
    assert.equal(sucesso.restantesHoje, 9);
  }

  const limite = interpretarRespostaServidor(429, { erro: "limite-diario" }, INGREDIENTES);
  assert.equal(limite.ok, false);
  if (!limite.ok) assert.equal(limite.codigo, "limite-diario");

  const semChave = interpretarRespostaServidor(503, { erro: "indisponivel" }, INGREDIENTES);
  assert.equal(semChave.ok, false);
  if (!semChave.ok) assert.equal(semChave.codigo, "indisponivel");
});

test("servidor reconhece com modelo simulado e filtra fora do catálogo", async () => {
  const api = await carregarApi();
  const chamadas: { url: string; init: { headers: Record<string, string>; body: string } }[] =
    [];
  const buscarSimulado = async (url: string, init: never) => {
    chamadas.push({ url, init });
    return respostaDoModelo([
      { id: "ovo", confianca: 0.92 },
      { id: "pizza-pronta", confianca: 0.99 }, // Fora do catálogo: cai fora.
      { id: "leite", confianca: 0.7 },
    ]);
  };

  const resultado = await api.processarReconhecimento({
    metodo: "POST",
    ip: "203.0.113.10",
    corpo: { fotoBase64: FOTO_PEQUENA, mimeType: "image/jpeg" },
    chaveApi: "chave-de-teste",
    buscar: buscarSimulado,
    limitador: api.criarLimitadorDiario(),
  });

  assert.equal(resultado.status, 200);
  assert.deepEqual(
    resultado.corpo.itens?.map((item) => item.id),
    ["ovo", "leite"],
  );
  assert.equal(resultado.corpo.itens?.[0]?.nome, "Ovo");
  assert.equal(resultado.corpo.restantesHoje, 9);
  assert.equal(resultado.cabecalhos["X-Restantes-Hoje"], "9");

  // A chamada ao modelo: chave no cabeçalho, foto e catálogo no corpo,
  // e a chave nunca aparece no corpo nem na URL.
  assert.equal(chamadas.length, 1);
  const chamada = chamadas[0] as (typeof chamadas)[number];
  assert.match(chamada.url, /generativelanguage\.googleapis\.com/);
  assert.match(chamada.url, /flash-lite/);
  assert.equal(chamada.init.headers["x-goog-api-key"], "chave-de-teste");
  assert.ok(chamada.init.body.includes(FOTO_PEQUENA));
  assert.ok(chamada.init.body.includes("ovo = Ovo"));
  assert.ok(!chamada.init.body.includes("chave-de-teste"));
  assert.ok(!chamada.url.includes("chave-de-teste"));
});

test("servidor sem chave responde indisponível sem chamar o modelo", async () => {
  const api = await carregarApi();
  let chamou = false;
  const resultado = await api.processarReconhecimento({
    metodo: "POST",
    ip: "203.0.113.11",
    corpo: { fotoBase64: FOTO_PEQUENA, mimeType: "image/jpeg" },
    chaveApi: undefined,
    buscar: async () => {
      chamou = true;
      return respostaDoModelo([]);
    },
    limitador: api.criarLimitadorDiario(),
  });
  assert.equal(resultado.status, 503);
  assert.equal(resultado.corpo.erro, "indisponivel");
  assert.equal(resultado.corpo.conferirManualmente, true);
  assert.equal(chamou, false);
});

test("limite diário: 10 por IP, a 11ª é recusada e outro IP segue livre", async () => {
  const api = await carregarApi();
  const limitador = api.criarLimitadorDiario();
  const agora = new Date("2026-12-28T12:00:00-03:00");
  const reconhecer = (ip: string, quando = agora) =>
    api.processarReconhecimento({
      metodo: "POST",
      ip,
      corpo: { fotoBase64: FOTO_PEQUENA, mimeType: "image/jpeg" },
      chaveApi: "chave-de-teste",
      buscar: async () => respostaDoModelo([{ id: "ovo", confianca: 0.9 }]),
      limitador,
      agora: quando,
    });

  for (let vez = 1; vez <= api.LIMITE_DIARIO_POR_IP; vez++) {
    const resultado = await reconhecer("203.0.113.20");
    assert.equal(resultado.status, 200, `vez ${vez} deveria passar`);
    assert.equal(resultado.corpo.restantesHoje, api.LIMITE_DIARIO_POR_IP - vez);
  }

  const recusada = await reconhecer("203.0.113.20");
  assert.equal(recusada.status, 429);
  assert.equal(recusada.corpo.erro, "limite-diario");
  assert.equal(recusada.cabecalhos["X-Restantes-Hoje"], "0");
  assert.ok(Number(recusada.cabecalhos["Retry-After"]) > 0);

  // Outro IP não é afetado, e no dia seguinte o mesmo IP volta a poder.
  assert.equal((await reconhecer("203.0.113.21")).status, 200);
  const amanha = new Date(agora.getTime() + 24 * 60 * 60 * 1000);
  assert.equal((await reconhecer("203.0.113.20", amanha)).status, 200);
});

test("servidor recusa foto grande, método errado e falha do modelo", async () => {
  const api = await carregarApi();
  let chamou = false;
  const buscarContando = async () => {
    chamou = true;
    return respostaDoModelo([]);
  };
  const base = {
    ip: "203.0.113.30",
    chaveApi: "chave-de-teste",
    buscar: buscarContando,
    limitador: api.criarLimitadorDiario(),
  };

  const grande = await api.processarReconhecimento({
    ...base,
    metodo: "POST",
    corpo: { fotoBase64: "A".repeat(2_200_000), mimeType: "image/jpeg" },
  });
  assert.equal(grande.status, 413);
  assert.equal(grande.corpo.erro, "foto-grande");

  const metodoErrado = await api.processarReconhecimento({
    ...base,
    metodo: "GET",
    corpo: null,
  });
  assert.equal(metodoErrado.status, 405);
  assert.equal(chamou, false);

  // Modelo fora do ar ou respondendo lixo: indisponível, sem vazar detalhe.
  const modeloFalhou = await api.processarReconhecimento({
    ...base,
    metodo: "POST",
    corpo: { fotoBase64: FOTO_PEQUENA, mimeType: "image/jpeg" },
    buscar: async () => ({ ok: false, status: 500, json: async () => ({}) }),
  });
  assert.equal(modeloFalhou.status, 502);
  assert.equal(modeloFalhou.corpo.conferirManualmente, true);

  const modeloLixo = await api.processarReconhecimento({
    ...base,
    metodo: "POST",
    corpo: { fotoBase64: FOTO_PEQUENA, mimeType: "image/jpeg" },
    buscar: async () => ({
      ok: true,
      status: 200,
      json: async () => ({ candidates: [{ content: { parts: [{ text: "oi" }] } }] }),
    }),
  });
  assert.equal(modeloLixo.status, 502);
});

test("cliente envia foto reduzida, trata limite e falha de rede", async () => {
  const sucesso = await enviarFotoParaReconhecimento(
    { base64: FOTO_PEQUENA, mimeType: "image/jpeg" },
    {
      fetchImpl: async () =>
        new Response(
          JSON.stringify({
            itens: [
              { id: "tomate", confianca: 0.8 },
              { id: "fora-do-catalogo", confianca: 1 },
            ],
            restantesHoje: 9,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
    },
  );
  assert.equal(sucesso.ok, true);
  if (sucesso.ok) {
    assert.deepEqual(
      sucesso.itens.map((item) => item.id),
      ["tomate"],
    );
  }

  const limite = await enviarFotoParaReconhecimento(
    { base64: FOTO_PEQUENA, mimeType: "image/jpeg" },
    {
      fetchImpl: async () =>
        new Response(JSON.stringify({ erro: "limite-diario", mensagem: "Acabou por hoje." }), {
          status: 429,
        }),
    },
  );
  assert.equal(limite.ok, false);
  if (!limite.ok) {
    assert.equal(limite.codigo, "limite-diario");
    assert.equal(limite.mensagem, "Acabou por hoje.");
  }

  const semRede = await enviarFotoParaReconhecimento(
    { base64: FOTO_PEQUENA, mimeType: "image/jpeg" },
    {
      fetchImpl: async () => {
        throw new Error("sem rede");
      },
    },
  );
  assert.equal(semRede.ok, false);
  if (!semRede.ok) assert.equal(semRede.codigo, "erro-rede");

  // Foto grande é barrada no aparelho, sem gastar rede nem limite diário.
  let chamou = false;
  const grande = await enviarFotoParaReconhecimento(
    { base64: "A".repeat(2_200_000), mimeType: "image/jpeg" },
    {
      fetchImpl: async () => {
        chamou = true;
        return new Response("{}", { status: 200 });
      },
    },
  );
  assert.equal(grande.ok, false);
  if (!grande.ok) assert.equal(grande.codigo, "foto-grande");
  assert.equal(chamou, false);
});
