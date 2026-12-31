/**
 * Busca da página de uma receita para importação pessoal
 * (função serverless da Vercel).
 *
 * Por que .mjs autossuficiente, sem importar do app: mesmo motivo de
 * api/reconhecer-geladeira.mjs — o tsconfig só inclui src/ e tests/,
 * então aqui é JavaScript puro que roda do jeito que está no
 * repositório. Só entram módulos do próprio Node (http, https, dns,
 * net, zlib), nenhum pacote externo.
 *
 * O que esta rota faz e o que ela NÃO faz: ela só busca o HTML do link
 * que a pessoa colou e devolve esse HTML para o aparelho dela, onde a
 * extração acontece (src/lib/importar-link.ts). Nada é gravado em
 * disco, banco ou log — este arquivo não tem nenhum console.log — e a
 * receita importada nunca entra no catálogo público do app.
 *
 * Proteção contra SSRF (o servidor buscando um endereço que a pessoa
 * escolheu é exatamente a superfície desse ataque):
 * - só http/https, sem usuário/senha embutidos, só porta padrão;
 * - nome precisa ser de site público: nada de localhost, *.local,
 *   *.internal, nome sem ponto nem IP literal;
 * - o nome é resolvido no DNS e TODOS os endereços precisam ser IP
 *   público — um único endereço privado/reservado na resposta barra;
 * - a conexão usa o IP já conferido (lookup fixado), então uma segunda
 *   resolução com outro endereço não troca o destino no meio do caminho;
 *   no https, o certificado continua conferido contra o nome do site;
 * - redirecionamento é seguido na mão, no máximo 3, e cada destino
 *   passa pela mesma conferência completa;
 * - tempo máximo por busca e tamanho máximo da página (depois de
 *   descomprimir), só conteúdo HTML.
 *
 * Sem variável de ambiente e sem segredo: buscar página pública não
 * precisa de chave nenhuma.
 */
import { lookup } from "node:dns/promises";
import { request as requisicaoHttp } from "node:http";
import { request as requisicaoHttps } from "node:https";
import { isIP } from "node:net";
import { createBrotliDecompress, createGunzip, createInflate } from "node:zlib";

/** Tamanho máximo da página aceita, já descomprimida: 1,5 MiB. */
export const TAMANHO_MAXIMO_PAGINA_BYTES = Math.floor(1.5 * 1024 * 1024);

/** Tempo máximo de cada busca (conexão + leitura da página). */
export const TEMPO_MAXIMO_BUSCA_MS = 10_000;

/** Redirecionamentos seguidos, cada um reconferido do zero. */
export const MAX_REDIRECIONAMENTOS = 3;

/** Teto diário somando todos os IPs, por instância (freio de custo). */
export const LIMITE_GLOBAL_DIARIO = 500;
/** Importações por dia e por IP (freio de abuso, não garantia). */
export const LIMITE_DIARIO_POR_IP = 30;

/** Quem somos para o site de origem: identificação honesta, sem disfarce. */
const AGENTE_USUARIO =
  "DaPraFazer/1.0 (+https://da-pra-fazer-two.vercel.app) importacao pessoal de receita";

/** Tipos de conteúdo que são página de verdade. */
const TIPOS_HTML = new Set(["text/html", "application/xhtml+xml"]);

/* ------------------------------------------------------------------ */
/* IP público ou não                                                   */
/* ------------------------------------------------------------------ */

/**
 * Verdadeiro só para IP público roteável. Barra loopback, rede privada,
 * link-local, CGNAT, multicast, reservado, documentação e o resto das
 * faixas especiais — é a lista que impede o servidor de buscar a rede
 * interna da plataforma ou da casa de alguém.
 */
export function ipEhPublico(ip) {
  if (typeof ip !== "string") return false;
  const familia = isIP(ip);
  if (familia === 4) return ipv4EhPublico(ip);
  if (familia === 6) return ipv6EhPublico(ip.toLowerCase());
  return false;
}

function ipv4EhPublico(ip) {
  const partes = ip.split(".").map(Number);
  if (partes.length !== 4 || partes.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return false;
  }
  const [a, b, c] = partes;
  if (a === 0) return false; // "esta rede" / não especificado
  if (a === 10) return false; // privada
  if (a === 127) return false; // loopback
  if (a === 169 && b === 254) return false; // link-local (metadados de nuvem)
  if (a === 172 && b >= 16 && b <= 31) return false; // privada
  if (a === 192 && b === 168) return false; // privada
  if (a === 100 && b >= 64 && b <= 127) return false; // CGNAT
  if (a === 192 && b === 0 && c === 0) return false; // especial IETF
  if (a === 192 && b === 0 && c === 2) return false; // TEST-NET-1
  if (a === 198 && b === 51 && c === 100) return false; // TEST-NET-2
  if (a === 203 && b === 0 && c === 113) return false; // TEST-NET-3
  if (a === 198 && (b === 18 || b === 19)) return false; // benchmarking
  if (a === 192 && b === 88 && c === 99) return false; // 6to4 relay (depreciado)
  if (a >= 224) return false; // multicast, reservado e broadcast
  return true;
}

function ipv6EhPublico(ip) {
  // IPv4 mapeado/embutido (::ffff:1.2.3.4) vale pelo IPv4 de dentro.
  const mapeado = /::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/.exec(ip);
  if (mapeado) return ipv4EhPublico(mapeado[1]);
  if (ip === "::" || ip === "::1") return false; // não especificado e loopback
  const primeiroGrupo = ip.split(":")[0];
  const valor = primeiroGrupo ? Number.parseInt(primeiroGrupo, 16) : 0;
  if ((valor & 0xffc0) === 0xfe80) return false; // fe80::/10 link-local
  if ((valor & 0xfe00) === 0xfc00) return false; // fc00::/7 única local (privada)
  if ((valor & 0xff00) === 0xff00) return false; // ff00::/8 multicast
  if (ip.startsWith("2001:db8:") || ip === "2001:db8::") return false; // documentação
  if (ip.startsWith("64:ff9b:")) return false; // tradução NAT64, pode embutir privado
  if (ip.startsWith("100::") || ip.startsWith("0100:")) return false; // descarte
  // Fora do bloco global 2000::/3 não é endereço público comum.
  if ((valor & 0xe000) !== 0x2000) return false;
  return true;
}

/* ------------------------------------------------------------------ */
/* Validação do link                                                   */
/* ------------------------------------------------------------------ */

const MENSAGEM_LINK_INVALIDO =
  "Esse link não é de um site público de receita. Cola o endereço da " +
  "página da receita (começando com https://) ou cola o texto dela aqui embaixo.";

/**
 * Confere a forma do link antes de qualquer DNS: esquema, porta, nome
 * público. Quem confere o IP de verdade é o passo seguinte, depois de
 * resolver o nome.
 */
export function validarUrlPublica(texto) {
  const invalida = { ok: false, status: 400, erro: "link-invalido", mensagem: MENSAGEM_LINK_INVALIDO };
  if (typeof texto !== "string" || texto.trim().length === 0 || texto.length > 2048) {
    return invalida;
  }
  let url;
  try {
    url = new URL(texto.trim());
  } catch {
    return invalida;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return invalida;
  if (url.username || url.password) return invalida;
  const portaPadrao = url.protocol === "https:" ? "443" : "80";
  if (url.port && url.port !== portaPadrao) return invalida;
  const hospedeiro = url.hostname.toLowerCase().replace(/\.$/, "");
  if (
    !hospedeiro ||
    hospedeiro === "localhost" ||
    hospedeiro.endsWith(".localhost") ||
    hospedeiro.endsWith(".local") ||
    hospedeiro.endsWith(".internal") ||
    hospedeiro.endsWith(".home") ||
    hospedeiro.endsWith(".lan") ||
    !hospedeiro.includes(".") ||
    isIP(hospedeiro) !== 0 ||
    hospedeiro.startsWith("[")
  ) {
    return invalida;
  }
  url.hostname = hospedeiro;
  url.hash = "";
  return { ok: true, url };
}

/* ------------------------------------------------------------------ */
/* Limitador diário por IP (mesmo desenho do reconhecimento de foto)   */
/* ------------------------------------------------------------------ */

/** Dia atual no fuso de São Paulo, no formato AAAA-MM-DD. */
function diaAtual(agora = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(agora);
}

/** Segundos até a meia-noite de São Paulo, para o cabeçalho Retry-After. */
function segundosAteMeiaNoite(agora = new Date()) {
  const partes = new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(agora);
  const valor = (tipo) => Number(partes.find((parte) => parte.type === tipo)?.value ?? 0);
  const decorridos = valor("hour") * 3600 + valor("minute") * 60 + valor("second");
  return Math.max(1, 86_400 - decorridos);
}

/**
 * Limitador diário por IP guardado na memória da instância. Mesmo limite
 * honesto da rota da geladeira: instâncias diferentes têm memórias
 * diferentes e quem divide o mesmo IP divide o limite. É freio de abuso
 * casual, não garantia.
 */
export function criarLimitadorDiario(
  limite = LIMITE_DIARIO_POR_IP,
  limiteGlobal = LIMITE_GLOBAL_DIARIO,
) {
  const contagemPorIp = new Map();
  // Teto do dia inteiro nesta instância, somando todos os IPs: é o
  // freio de custo quando muita gente (ou um ataque distribuído)
  // chama ao mesmo tempo. Continua sendo por instância — teto
  // global de verdade pede contador compartilhado (KV/Upstash) ou
  // alerta de orçamento no provedor; isto aqui só impede a conta
  // de disparar sem nenhum teto enquanto isso não existe.
  let globalDoDia = { dia: "", usados: 0 };
  return {
    registrar(ip, agora = new Date()) {
      const dia = diaAtual(agora);
      if (contagemPorIp.size > 10_000) {
        for (const [chave, registro] of contagemPorIp) {
          if (registro.dia !== dia) contagemPorIp.delete(chave);
        }
      }
      if (globalDoDia.dia !== dia) globalDoDia = { dia, usados: 0 };
      if (globalDoDia.usados >= limiteGlobal) {
        return { permitido: false, restantes: 0, limite, motivo: "global" };
      }
      const registro = contagemPorIp.get(ip);
      const usados = registro?.dia === dia ? registro.usados : 0;
      if (usados >= limite) return { permitido: false, restantes: 0, limite };
      contagemPorIp.set(ip, { dia, usados: usados + 1 });
      globalDoDia.usados += 1;
      return { permitido: true, restantes: limite - usados - 1, limite };
    },
  };
}

const limiteGlobalDaEnv = Number.parseInt(process.env.IMPORTACAO_LIMITE_GLOBAL_DIA ?? "", 10);
const limitadorDaInstancia = criarLimitadorDiario(
  LIMITE_DIARIO_POR_IP,
  Number.isFinite(limiteGlobalDaEnv) && limiteGlobalDaEnv > 0
    ? limiteGlobalDaEnv
    : LIMITE_GLOBAL_DIARIO,
);

/* ------------------------------------------------------------------ */
/* Busca de verdade, com o IP conferido fixado na conexão             */
/* ------------------------------------------------------------------ */

/** Resolve o nome e devolve todos os endereços (IPv4 e IPv6). */
async function resolverDnsPadrao(hospedeiro) {
  const resultados = await lookup(hospedeiro, { all: true, verbatim: true });
  return resultados.map((resultado) => resultado.address);
}

/**
 * Busca uma página conectando no IP já conferido. O `lookup` fixado
 * impede que uma nova resolução DNS troque o destino depois da
 * conferência; o nome do site continua valendo para o Host e para o
 * certificado TLS. O corpo volta como Buffer já descomprimido, com o
 * teto de tamanho aplicado durante a leitura (página gigante é
 * cortada no meio, não depois de baixar inteira).
 */
export function buscarPaginaPadrao(url, enderecos, { tempoMaximoMs = TEMPO_MAXIMO_BUSCA_MS } = {}) {
  return new Promise((resolve, reject) => {
    const endereco = enderecos[0];
    const familia = isIP(endereco);
    const requisitar = url.protocol === "https:" ? requisicaoHttps : requisicaoHttp;
    const pedido = requisitar(
      url,
      {
        method: "GET",
        // Conexão direta, sem agente nem proxy de ambiente: um proxy
        // resolveria o nome por conta própria e furaria a conferência
        // de IP acima (o destino deixaria de ser o endereço conferido).
        agent: false,
        headers: {
          "User-Agent": AGENTE_USUARIO,
          Accept: "text/html,application/xhtml+xml",
          "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.5",
          "Accept-Encoding": "gzip, deflate, br",
        },
        lookup: (_hospedeiro, opcoes, retorno) => {
          const chamar = typeof opcoes === "function" ? opcoes : retorno;
          if (typeof opcoes === "object" && opcoes?.all) {
            chamar(null, [{ address: endereco, family: familia }]);
          } else {
            chamar(null, endereco, familia);
          }
        },
        ...(url.protocol === "https:" ? { servername: url.hostname } : {}),
      },
      (resposta) => {
        const codificacao = String(resposta.headers["content-encoding"] ?? "").toLowerCase();
        let fluxo = resposta;
        if (codificacao.includes("gzip")) fluxo = resposta.pipe(createGunzip());
        else if (codificacao.includes("deflate")) fluxo = resposta.pipe(createInflate());
        else if (codificacao.includes("br")) fluxo = resposta.pipe(createBrotliDecompress());
        const pedacos = [];
        let total = 0;
        fluxo.on("data", (pedaco) => {
          total += pedaco.length;
          if (total > TAMANHO_MAXIMO_PAGINA_BYTES) {
            pedido.destroy();
            const erro = new Error("pagina-grande");
            erro.codigo = "pagina-grande";
            reject(erro);
            return;
          }
          pedacos.push(pedaco);
        });
        fluxo.on("end", () => {
          resolve({
            status: resposta.statusCode ?? 0,
            cabecalhos: resposta.headers,
            corpo: Buffer.concat(pedacos),
          });
        });
        fluxo.on("error", reject);
      },
    );
    pedido.setTimeout(tempoMaximoMs, () => {
      const erro = new Error("tempo-esgotado");
      erro.codigo = "tempo-esgotado";
      pedido.destroy(erro);
    });
    pedido.on("error", reject);
    pedido.end();
  });
}

/* ------------------------------------------------------------------ */
/* Núcleo da importação                                                */
/* ------------------------------------------------------------------ */

function respostaErro(status, erro, mensagem, cabecalhos = {}) {
  return {
    status,
    cabecalhos,
    corpo: { erro, mensagem, permiteColarTexto: true },
  };
}

const MENSAGEM_BLOQUEIO =
  "Esse site não deixou a gente ler a página. Abre a receita lá, copia o " +
  "texto e cola aqui embaixo que a gente guarda do mesmo jeito.";
const MENSAGEM_INDISPONIVEL =
  "Não deu para buscar esse link agora. Tenta de novo daqui a pouco ou " +
  "cola o texto da receita aqui embaixo.";

/** Decodifica o corpo da página respeitando o charset declarado. */
function decodificarPagina(corpo, tipoConteudo) {
  if (typeof corpo === "string") return corpo;
  const charset = /charset\s*=\s*"?([\w-]+)"?/i.exec(tipoConteudo ?? "")?.[1];
  try {
    return new TextDecoder(charset || "utf-8").decode(corpo);
  } catch {
    return new TextDecoder("utf-8").decode(corpo);
  }
}

/**
 * Núcleo da busca, com dependências injetáveis para teste. Não conhece
 * req/res da Vercel: recebe método, IP e corpo prontos de quem chama.
 * Devolve { status, cabecalhos, corpo } com { html, urlFinal } no
 * sucesso ou { erro, mensagem, permiteColarTexto } na falha.
 */
export async function processarImportacao({
  metodo,
  ip,
  corpo,
  resolverDns = resolverDnsPadrao,
  buscarPagina = buscarPaginaPadrao,
  limitador = limitadorDaInstancia,
  agora = new Date(),
}) {
  if (metodo !== "POST") {
    return respostaErro(405, "metodo-nao-aceito", "Use POST para enviar o link.", {
      Allow: "POST",
    });
  }
  const validacao = validarUrlPublica(corpo?.url);
  if (!validacao.ok) {
    return respostaErro(validacao.status, validacao.erro, validacao.mensagem);
  }

  const limite = limitador.registrar(ip || "desconhecido", agora);
  const cabecalhosLimite = {
    "X-Limite-Diario": String(limite.limite),
    "X-Restantes-Hoje": String(limite.restantes),
  };
  if (!limite.permitido) {
    return respostaErro(
      429,
      "limite-diario",
      `Você já importou ${limite.limite} receitas por link hoje. Cola o texto da receita aqui embaixo por enquanto.`,
      { ...cabecalhosLimite, "Retry-After": String(segundosAteMeiaNoite(agora)) },
    );
  }

  let urlAtual = validacao.url;
  const prazoFinal = Date.now() + TEMPO_MAXIMO_BUSCA_MS * (MAX_REDIRECIONAMENTOS + 1);
  for (let salto = 0; salto <= MAX_REDIRECIONAMENTOS; salto += 1) {
    // Resolve e confere TODOS os endereços: um privado no meio barra,
    // porque a conexão poderia cair justamente nele.
    let enderecos;
    try {
      enderecos = await resolverDns(urlAtual.hostname);
    } catch {
      return respostaErro(502, "indisponivel", MENSAGEM_INDISPONIVEL, cabecalhosLimite);
    }
    if (
      !Array.isArray(enderecos) ||
      enderecos.length === 0 ||
      !enderecos.every((endereco) => ipEhPublico(endereco))
    ) {
      return respostaErro(400, "link-invalido", MENSAGEM_LINK_INVALIDO, cabecalhosLimite);
    }

    let pagina;
    try {
      pagina = await buscarPagina(urlAtual, enderecos, {
        tempoMaximoMs: Math.max(1_000, Math.min(TEMPO_MAXIMO_BUSCA_MS, prazoFinal - Date.now())),
      });
    } catch (erro) {
      if (erro?.codigo === "pagina-grande") {
        return respostaErro(
          413,
          "pagina-grande",
          "Essa página é grande demais para importar pelo link. Cola o texto da receita aqui embaixo.",
          cabecalhosLimite,
        );
      }
      return respostaErro(502, "indisponivel", MENSAGEM_INDISPONIVEL, cabecalhosLimite);
    }

    const cabecalhos = pagina?.cabecalhos ?? {};
    const status = pagina?.status ?? 0;

    if ([301, 302, 303, 307, 308].includes(status)) {
      const destino = cabecalhos.location;
      if (typeof destino !== "string" || salto === MAX_REDIRECIONAMENTOS) {
        return respostaErro(502, "indisponivel", MENSAGEM_INDISPONIVEL, cabecalhosLimite);
      }
      let proxima;
      try {
        proxima = new URL(destino, urlAtual).toString();
      } catch {
        return respostaErro(502, "indisponivel", MENSAGEM_INDISPONIVEL, cabecalhosLimite);
      }
      // Destino do redirecionamento passa pela conferência inteira de
      // novo (forma aqui, DNS e IP no topo do laço).
      const validacaoDestino = validarUrlPublica(proxima);
      if (!validacaoDestino.ok) {
        return respostaErro(400, "link-invalido", MENSAGEM_LINK_INVALIDO, cabecalhosLimite);
      }
      urlAtual = validacaoDestino.url;
      continue;
    }

    if (status === 403 || status === 401 || status === 429) {
      return respostaErro(403, "site-bloqueou", MENSAGEM_BLOQUEIO, cabecalhosLimite);
    }
    if (status === 404 || status === 410) {
      return respostaErro(
        404,
        "pagina-nao-encontrada",
        "Não achei essa página (o site respondeu que ela não existe). Confere o link ou cola o texto da receita aqui embaixo.",
        cabecalhosLimite,
      );
    }
    if (status < 200 || status >= 300) {
      return respostaErro(502, "indisponivel", MENSAGEM_INDISPONIVEL, cabecalhosLimite);
    }

    const tipoConteudo = String(cabecalhos["content-type"] ?? "");
    const tipoBase = tipoConteudo.split(";")[0].trim().toLowerCase();
    if (tipoBase && !TIPOS_HTML.has(tipoBase)) {
      return respostaErro(
        415,
        "nao-e-pagina",
        "Esse link não é uma página de receita (parece arquivo ou outro tipo de conteúdo). Cola o link da página ou o texto da receita aqui embaixo.",
        cabecalhosLimite,
      );
    }
    const corpoPagina = pagina.corpo ?? "";
    const tamanho =
      typeof corpoPagina === "string"
        ? Buffer.byteLength(corpoPagina, "utf8")
        : corpoPagina.length;
    if (tamanho > TAMANHO_MAXIMO_PAGINA_BYTES) {
      return respostaErro(
        413,
        "pagina-grande",
        "Essa página é grande demais para importar pelo link. Cola o texto da receita aqui embaixo.",
        cabecalhosLimite,
      );
    }
    const html = decodificarPagina(corpoPagina, tipoConteudo);
    if (!html.trim()) {
      return respostaErro(502, "indisponivel", MENSAGEM_INDISPONIVEL, cabecalhosLimite);
    }
    return {
      status: 200,
      cabecalhos: cabecalhosLimite,
      corpo: { html, urlFinal: urlAtual.toString() },
    };
  }
  return respostaErro(502, "indisponivel", MENSAGEM_INDISPONIVEL, cabecalhosLimite);
}

/** Lê o corpo JSON da requisição com teto de tamanho. */
async function lerCorpoJson(req) {
  if (typeof req.body === "object" && req.body !== null) return req.body;
  if (typeof req.body === "string" && req.body.length > 0) {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  const pedacos = [];
  let total = 0;
  for await (const pedaco of req) {
    total += pedaco.length;
    if (total > 16_384) return null;
    pedacos.push(pedaco);
  }
  try {
    return JSON.parse(Buffer.concat(pedacos).toString("utf8"));
  } catch {
    return null;
  }
}

/** IP de quem chamou, atrás do proxy da Vercel. */
function ipDaRequisicao(req) {
  const encaminhado = req.headers?.["x-forwarded-for"];
  if (typeof encaminhado === "string" && encaminhado.length > 0) {
    return encaminhado.split(",")[0].trim();
  }
  return req.socket?.remoteAddress ?? "desconhecido";
}

/** Dá tempo para buscar a página (com redirecionamentos) sem travar. */
export const config = { maxDuration: 30 };

/** Entrada da função serverless: só traduz req/res para o núcleo. */
export default async function handler(req, res) {
  const resultado = await processarImportacao({
    metodo: req.method,
    ip: ipDaRequisicao(req),
    corpo: req.method === "POST" ? await lerCorpoJson(req) : null,
  });

  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  for (const [nome, valor] of Object.entries(resultado.cabecalhos)) {
    res.setHeader(nome, valor);
  }
  res.status(resultado.status).json(resultado.corpo);
}
