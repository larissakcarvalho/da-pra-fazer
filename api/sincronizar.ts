/**
 * Função serverless de sincronização por código secreto (Vercel).
 *
 * Guarda as coleções do Dá pra Fazer no Supabase, indexadas apenas
 * pelo hash SHA-256 do código: o código puro nunca é gravado, nunca
 * vai para log e nunca aparece em URL (só no corpo do POST). Não há
 * nome, e-mail nem conta envolvidos, então o selo "sem cadastro"
 * continua verdade. Sem as variáveis de ambiente, responde 503 e o
 * app degrada para 100% local, como hoje.
 *
 * Variáveis exigidas (só na Vercel, nunca no repositório):
 *   SUPABASE_URL               endereço do projeto Supabase
 *   SUPABASE_SERVICE_ROLE_KEY  chave de serviço (ignora RLS; por isso
 *                              ela só pode viver aqui, no servidor)
 *
 * A tabela e o passo a passo estão em docs/sincronizacao.md.
 * Este arquivo é propositalmente independente do restante do código
 * (sem imports do src/), para a Vercel compilar a função sozinha.
 * As constantes de código e coleções espelham src/lib/sincronizacao.ts:
 * se mudarem lá, mudem aqui também.
 */

/** Coleções aceitas; qualquer outra é recusada. */
const COLECOES = [
  "favoritas",
  "lista",
  "historico",
  "semana",
  "perfil",
  "preferencias",
  "minhas-receitas",
] as const;
type Colecao = (typeof COLECOES)[number];

/**
 * Limites de tamanho: pacote inteiro e cada coleção. Subiram com a
 * coleção minhas-receitas (até 100 receitas próprias sem foto): o
 * cliente limita o pacote a 256 KB e cada coleção precisa caber
 * nesse teto com folga para o restante do pedido.
 */
const MAX_CORPO_BYTES = 320 * 1024;
const MAX_COLECAO_BYTES = 256 * 1024;

/** Limite de requisições por janela, por endereço e por código. */
const JANELA_MS = 10 * 60 * 1000;
const MAX_POR_ENDERECO = 60;
const MAX_POR_CODIGO = 60;

/**
 * Retenção: coleção sem nenhum acesso por este tanto de dias é
 * apagada na próxima sincronização de qualquer pessoa (limpeza
 * oportunista, sem cron). Depende da coluna `ultimo_acesso` na
 * tabela (SQL em docs/sincronizacao.md): enquanto ela não existir,
 * as chamadas de retenção falham em silêncio e nada muda — o app
 * não quebra por uma migração ainda não rodada. Ajustável por
 * SINCRONIZACAO_TTL_DIAS na Vercel.
 */
const TTL_PADRAO_DIAS = 365;

/**
 * Contadores em memória do processo. Numa função serverless cada
 * instância tem os seus, então isto freia abuso simples e tentativa
 * de adivinhar código, sem prometer limite global exato. O código
 * tem 95 bits de entropia: adivinhar continua inviável.
 */
const tentativas = new Map<string, { janelaInicio: number; total: number }>();

function dentroDoLimite(chave: string, maximo: number, agora: number): boolean {
  // Teto de chaves para a memória não crescer sem fim sob ataque.
  if (tentativas.size > 10_000) tentativas.clear();
  const atual = tentativas.get(chave);
  if (!atual || agora - atual.janelaInicio >= JANELA_MS) {
    tentativas.set(chave, { janelaInicio: agora, total: 1 });
    return true;
  }
  atual.total += 1;
  return atual.total <= maximo;
}

/* ------------------------------------------------------------------ */
/* Código secreto (espelho de src/lib/sincronizacao.ts)                */
/* ------------------------------------------------------------------ */

const ALFABETO = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const SIMBOLOS_SORTEADOS = 19;

/** Normaliza e confere o código; devolve os 20 símbolos ou undefined. */
function normalizarCodigo(bruto: unknown): string | undefined {
  if (typeof bruto !== "string") return undefined;
  const simbolos = bruto
    .toUpperCase()
    .replace(/[\s-]/g, "")
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1");
  if (simbolos.length !== SIMBOLOS_SORTEADOS + 1) return undefined;
  if ([...simbolos].some((s) => !ALFABETO.includes(s))) return undefined;
  let soma = 0;
  for (let i = 0; i < SIMBOLOS_SORTEADOS; i += 1) {
    soma += ALFABETO.indexOf(simbolos[i]!) * (i + 1);
  }
  if (simbolos[SIMBOLOS_SORTEADOS] !== ALFABETO[soma % ALFABETO.length]) {
    return undefined;
  }
  return simbolos;
}

/** Hash do código: é só isto que o banco conhece. */
async function hashDoCodigo(codigoNormalizado: string): Promise<string> {
  const resumo = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`da-pra-fazer:sincronizacao:${codigoNormalizado}`),
  );
  return [...new Uint8Array(resumo)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

/* ------------------------------------------------------------------ */
/* Validação do que chega                                              */
/* ------------------------------------------------------------------ */

/** Chaves que denunciam dado pessoal: o pacote nunca deve trazê-las. */
const CHAVES_PROIBIDAS = new Set([
  "nome", "email", "e-mail", "cpf", "telefone", "celular", "endereco",
  "senha", "password", "codigo",
  // Foto de receita própria nunca sai do aparelho: se ela aparecer
  // no pacote, o pedido inteiro é recusado em vez de gravá-la.
  "fotodataurl",
]);

/** Procura chave proibida em qualquer nível do JSON recebido. */
function contemDadoPessoal(valor: unknown): boolean {
  if (Array.isArray(valor)) return valor.some(contemDadoPessoal);
  if (valor && typeof valor === "object") {
    return Object.entries(valor).some(
      ([chave, filho]) =>
        CHAVES_PROIBIDAS.has(chave.toLowerCase()) || contemDadoPessoal(filho),
    );
  }
  return false;
}

interface ColecaoRecebida {
  colecao: Colecao;
  dados: unknown;
  atualizadoEm: string;
}

/**
 * Valida as coleções enviadas: só nomes conhecidos, carimbo ISO
 * plausível (não aceita relógio muito no futuro, que venceria toda
 * mesclagem), tamanho dentro do limite e nenhum dado pessoal.
 * Coleção inválida derruba o pedido inteiro, sem gravar metade.
 */
function validarColecoes(
  bruto: unknown,
  agora: number,
): ColecaoRecebida[] | undefined {
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return undefined;
  const recebidas: ColecaoRecebida[] = [];
  for (const [nome, item] of Object.entries(bruto)) {
    if (!COLECOES.includes(nome as Colecao)) return undefined;
    if (!item || typeof item !== "object") return undefined;
    const { dados, atualizadoEm } = item as Record<string, unknown>;
    if (typeof atualizadoEm !== "string") return undefined;
    const instante = Date.parse(atualizadoEm);
    if (Number.isNaN(instante) || instante > agora + 5 * 60 * 1000) return undefined;
    if (dados === undefined || contemDadoPessoal(dados)) return undefined;
    if (JSON.stringify(dados).length > MAX_COLECAO_BYTES) return undefined;
    recebidas.push({ colecao: nome as Colecao, dados, atualizadoEm });
  }
  return recebidas;
}

/* ------------------------------------------------------------------ */
/* Supabase pela API REST, só com fetch (sem dependência nova)         */
/* ------------------------------------------------------------------ */

interface Configuracao {
  url: string;
  chaveServico: string;
}

/** Lê as variáveis de ambiente; sem elas, a função se declara fora. */
function configuracao(): Configuracao | undefined {
  const url = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const chaveServico = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !chaveServico) return undefined;
  return { url, chaveServico };
}

/**
 * Chama o PostgREST do Supabase com a chave de serviço. A tabela tem
 * RLS ligado e nenhuma política: chave pública (anon) não lê nem
 * grava nada; só esta função, com a chave de serviço, acessa.
 * Nada do corpo é registrado em log, nem em caso de erro.
 */
async function chamarBanco(
  config: Configuracao,
  caminho: string,
  init: {
    method: string;
    headers?: Record<string, string>;
    body?: string;
    /** Não registrar erro no log (chamadas opcionais de retenção). */
    silencioso?: boolean;
  },
): Promise<{ ok: boolean; corpo: unknown }> {
  try {
    const resposta = await fetch(`${config.url}/rest/v1/${caminho}`, {
      method: init.method,
      headers: {
        // A chave nova do Supabase (sb_secret_...) é opaca, não é JWT:
        // ela vai só no cabeçalho apikey. Mandá-la também como
        // "Authorization: Bearer" faz o PostgREST tentar lê-la como
        // JWT e recusar a chamada. A chave legada (JWT) vai nos dois.
        apikey: config.chaveServico,
        ...(config.chaveServico.startsWith("sb_")
          ? {}
          : { authorization: `Bearer ${config.chaveServico}` }),
        "content-type": "application/json",
        ...init.headers,
      },
      ...(init.body ? { body: init.body } : {}),
    });
    const corpo: unknown = await resposta.json().catch(() => null);
    if (!resposta.ok && !init.silencioso) {
      // Só o status e o código de erro do PostgREST vão para o log do
      // servidor: nunca a chave, o código da pessoa nem o corpo.
      const codigoErro =
        corpo && typeof corpo === "object" && "code" in corpo
          ? String((corpo as { code: unknown }).code)
          : "sem-codigo";
      console.error(`sincronizacao: banco respondeu ${resposta.status} (${codigoErro})`);
    }
    return { ok: resposta.ok, corpo };
  } catch {
    return { ok: false, corpo: null };
  }
}

interface LinhaBanco {
  colecao: string;
  dados: unknown;
  atualizado_em: string;
}

/** Linhas já gravadas para este hash de código. */
async function lerLinhas(
  config: Configuracao,
  codigoHash: string,
): Promise<LinhaBanco[] | undefined> {
  const { ok, corpo } = await chamarBanco(
    config,
    `sincronizacao_colecoes?codigo_hash=eq.${codigoHash}` +
      `&select=colecao,dados,atualizado_em`,
    { method: "GET" },
  );
  if (!ok || !Array.isArray(corpo)) return undefined;
  return corpo.filter(
    (linha): linha is LinhaBanco =>
      Boolean(linha) &&
      typeof linha === "object" &&
      typeof (linha as LinhaBanco).colecao === "string" &&
      typeof (linha as LinhaBanco).atualizado_em === "string",
  );
}

/**
 * Retenção oportunista: marca o acesso deste código e apaga o que
 * passou do TTL sem acesso. As duas chamadas são silenciosas de
 * propósito: sem a coluna `ultimo_acesso` (migração pendente) o
 * PostgREST responde erro e a sincronização segue normalmente.
 * Nunca apaga pelo carimbo da coleção (`atualizado_em`): coleção
 * estável, sem edição há um ano, continua sendo dado de quem usa.
 */
async function aplicarRetencao(
  config: Configuracao,
  codigoHash: string,
  agora: number,
): Promise<void> {
  const ttlDias = Number.parseInt(process.env.SINCRONIZACAO_TTL_DIAS ?? "", 10);
  const dias = Number.isFinite(ttlDias) && ttlDias > 0 ? ttlDias : TTL_PADRAO_DIAS;
  const corte = new Date(agora - dias * 24 * 60 * 60 * 1000).toISOString();
  await chamarBanco(
    config,
    `sincronizacao_colecoes?ultimo_acesso=lt.${encodeURIComponent(corte)}`,
    { method: "DELETE", headers: { prefer: "return=minimal" }, silencioso: true },
  );
  await chamarBanco(
    config,
    `sincronizacao_colecoes?codigo_hash=eq.${codigoHash}`,
    {
      method: "PATCH",
      headers: { prefer: "return=minimal" },
      body: JSON.stringify({ ultimo_acesso: new Date(agora).toISOString() }),
      silencioso: true,
    },
  );
}

/* ------------------------------------------------------------------ */
/* Respostas                                                           */
/* ------------------------------------------------------------------ */

/** JSON sem cache: dado sincronizado nunca fica em cache de borda. */
function responder(status: number, corpo: Record<string, unknown>): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

/**
 * Único ponto de entrada: POST com { acao, codigo, colecoes? }.
 * Ações: "baixar" devolve o pacote guardado; "enviar" grava as
 * coleções mais novas que as do banco (última escrita vence, por
 * coleção, também no servidor); "apagar" remove tudo daquele código.
 */
export async function POST(requisicao: Request): Promise<Response> {
  const config = configuracao();
  if (!config) return responder(503, { erro: "sincronizacao-nao-configurada" });

  const agora = Date.now();
  // IP de quem chamou: x-real-ip é preenchido pela plataforma; sem
  // ele, vale o último item do x-forwarded-for (o que o proxy mais
  // próximo acrescentou) — o primeiro item é o trecho forjável.
  const partesEncaminhadas = (requisicao.headers.get("x-forwarded-for") ?? "")
    .split(",")
    .map((parte) => parte.trim())
    .filter(Boolean);
  const endereco =
    requisicao.headers.get("x-real-ip")?.trim() ||
    partesEncaminhadas[partesEncaminhadas.length - 1] ||
    "desconhecido";
  if (!dentroDoLimite(`endereco:${endereco}`, MAX_POR_ENDERECO, agora)) {
    return responder(429, { erro: "muitas-requisicoes" });
  }

  const texto = await requisicao.text().catch(() => "");
  if (texto.length > MAX_CORPO_BYTES) {
    return responder(413, { erro: "pacote-grande-demais" });
  }
  let pedido: Record<string, unknown>;
  try {
    const bruto: unknown = JSON.parse(texto);
    if (!bruto || typeof bruto !== "object") throw new Error("formato");
    pedido = bruto as Record<string, unknown>;
  } catch {
    return responder(400, { erro: "pedido-invalido" });
  }

  const codigo = normalizarCodigo(pedido.codigo);
  const acao = pedido.acao;
  if (!codigo || (acao !== "baixar" && acao !== "enviar" && acao !== "apagar")) {
    return responder(400, { erro: "pedido-invalido" });
  }
  const codigoHash = await hashDoCodigo(codigo);
  if (!dentroDoLimite(`codigo:${codigoHash}`, MAX_POR_CODIGO, agora)) {
    return responder(429, { erro: "muitas-requisicoes" });
  }

  // Retenção antes de qualquer ação: limpa o vencido e marca este
  // acesso. Se a migração da coluna ainda não rodou, é um no-op.
  await aplicarRetencao(config, codigoHash, agora);

  if (acao === "apagar") {
    // Apaga de verdade e responde igual existisse ou não o registro:
    // a resposta não serve para descobrir códigos de outras pessoas.
    const { ok } = await chamarBanco(
      config,
      `sincronizacao_colecoes?codigo_hash=eq.${codigoHash}`,
      { method: "DELETE", headers: { prefer: "return=minimal" } },
    );
    return ok
      ? responder(200, { apagado: true })
      : responder(502, { erro: "banco-indisponivel" });
  }

  const linhas = await lerLinhas(config, codigoHash);
  if (!linhas) return responder(502, { erro: "banco-indisponivel" });

  if (acao === "baixar") {
    const colecoes: Record<string, { dados: unknown; atualizadoEm: string }> = {};
    for (const linha of linhas) {
      if (COLECOES.includes(linha.colecao as Colecao)) {
        colecoes[linha.colecao] = {
          dados: linha.dados,
          atualizadoEm: linha.atualizado_em,
        };
      }
    }
    return responder(200, { versao: 1, colecoes });
  }

  // "enviar": só grava coleção mais nova que a já guardada, para um
  // aparelho atrasado não desfazer o que outro já sincronizou.
  const recebidas = validarColecoes(pedido.colecoes, agora);
  if (!recebidas) return responder(400, { erro: "colecoes-invalidas" });
  const carimboGuardado = new Map(
    linhas.map((linha) => [linha.colecao, Date.parse(linha.atualizado_em)]),
  );
  const paraGravar = recebidas.filter((item) => {
    const guardado = carimboGuardado.get(item.colecao);
    return guardado === undefined || Date.parse(item.atualizadoEm) > guardado;
  });
  if (paraGravar.length) {
    const { ok } = await chamarBanco(
      config,
      "sincronizacao_colecoes?on_conflict=codigo_hash,colecao",
      {
        method: "POST",
        headers: { prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify(
          paraGravar.map((item) => ({
            codigo_hash: codigoHash,
            colecao: item.colecao,
            dados: item.dados,
            atualizado_em: item.atualizadoEm,
          })),
        ),
      },
    );
    if (!ok) return responder(502, { erro: "banco-indisponivel" });
  }
  return responder(200, {
    gravadas: paraGravar.map((item) => item.colecao),
  });
}
