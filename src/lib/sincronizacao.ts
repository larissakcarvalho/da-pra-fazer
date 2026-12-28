/**
 * Sincronização opcional por código secreto, sem cadastro.
 *
 * O app continua 100% local por padrão: nada aqui roda sozinho e nada
 * sai do aparelho sem a pessoa gerar (ou digitar) um código e pedir
 * para sincronizar. Não há nome, e-mail nem conta: o código é a única
 * chave, como uma senha que a própria pessoa guarda.
 *
 * AVISO (mostrar na tela, sem suavizar): código perdido = sem
 * recuperação. Não existe "esqueci minha senha", porque não existe
 * cadastro para provar quem é a pessoa. Quem tiver o código acessa
 * os dados sincronizados; trate o código como senha.
 *
 * Conflito entre aparelhos: última escrita vence, por coleção. Cada
 * coleção (favoritas, lista, histórico, semana, perfil, preferências
 * e minhas receitas — estas sem a foto, que fica no aparelho)
 * carrega o carimbo de quando mudou neste aparelho; na mesclagem, a
 * versão com carimbo mais novo vence aquela coleção inteira, sem
 * misturar itens das duas. Empate de carimbo mantém a versão local.
 * É simples e previsível, com o limite conhecido: editar a MESMA
 * coleção em dois aparelhos antes de sincronizar faz a edição mais
 * antiga ser substituída pela mais nova.
 *
 * Sem servidor configurado (variáveis ausentes na Vercel, função fora
 * do ar ou sem rede), tudo degrada para somente-local: as funções
 * devolvem esse estado e nunca lançam erro para a interface.
 */
import {
  migrarLista,
  sanitizarPerfil,
  sanitizarPreferencias,
  type ItemLista,
  type Perfil,
  type Preferencias,
  type RegistroFeita,
  type Semana,
} from "./interface.js";
import {
  daSincronizacao,
  paraSincronizacao,
  sanitizarMinhasReceitas,
  type MinhaReceitaSincronizavel,
} from "./minhas-receitas.js";

/** Coleções que podem sair do aparelho. Sessões de teste ficam fora. */
export const COLECOES_SINCRONIZAVEIS = [
  "favoritas",
  "lista",
  "historico",
  "semana",
  "perfil",
  "preferencias",
  "minhas-receitas",
] as const;

export type ColecaoSincronizavel = (typeof COLECOES_SINCRONIZAVEIS)[number];

/** Chave do localStorage de cada coleção (as mesmas que a tela já usa). */
export const CHAVE_LOCAL_DA_COLECAO: Record<ColecaoSincronizavel, string> = {
  favoritas: "dpf-favoritas",
  lista: "dpf-lista",
  historico: "dpf-historico",
  semana: "dpf-semana",
  perfil: "dpf-perfil",
  preferencias: "dpf-preferencias",
  "minhas-receitas": "dpf-minhas-receitas",
};

/** Onde o código fica guardado neste aparelho (só se a pessoa ativar). */
export const CHAVE_CODIGO = "dpf-sincronizacao-codigo";
/** Carimbos de última alteração de cada coleção neste aparelho. */
export const CHAVE_CARIMBOS = "dpf-sincronizacao-carimbos";

/**
 * Teto do pacote enviado; o servidor aplica limite compatível.
 * Subiu de 64 KB para 256 KB com a coleção minhas-receitas: até 100
 * receitas próprias sem foto (a foto nunca viaja) ocupam bem mais
 * que as coleções antigas, e estourar o teto desligaria a
 * sincronização inteira de quem cadastrou muitas receitas.
 */
export const TAMANHO_MAXIMO_PACOTE_BYTES = 256 * 1024;

/** Dados já limpos de cada coleção, no formato que a tela já usa. */
export interface DadosPorColecao {
  favoritas: string[];
  lista: ItemLista[];
  historico: RegistroFeita[];
  semana: Semana;
  /** Null quando não há perfil consentido: sincroniza a ausência. */
  perfil: Perfil | null;
  preferencias: Preferencias;
  /** Receitas próprias SEM a foto: ela mora só no aparelho. */
  "minhas-receitas": MinhaReceitaSincronizavel[];
}

/** Uma coleção com o carimbo de quando ela mudou pela última vez. */
export interface ColecaoCarimbada<C extends ColecaoSincronizavel = ColecaoSincronizavel> {
  dados: DadosPorColecao[C];
  /** Instante da última alteração, em ISO (ex.: 2026-12-28T12:00:00.000Z). */
  atualizadoEm: string;
}

/** Pacote que viaja entre aparelho e servidor. Sem dado pessoal. */
export interface PacoteSincronizacao {
  versao: 1;
  colecoes: Partial<{ [C in ColecaoSincronizavel]: ColecaoCarimbada<C> }>;
}

/** Carimbos locais por coleção; coleção sem carimbo nunca mudou aqui. */
export type CarimbosLocais = Partial<Record<ColecaoSincronizavel, string>>;

/** Armazenamento mínimo de que este módulo precisa (localStorage serve). */
export interface ArmazenamentoLocal {
  getItem(chave: string): string | null;
  setItem(chave: string, valor: string): void;
  removeItem(chave: string): void;
}

/* ------------------------------------------------------------------ */
/* Código secreto                                                      */
/* ------------------------------------------------------------------ */

/**
 * Alfabeto de 32 símbolos sem letras que confundem na leitura
 * (sem I, L, O, U). Cada símbolo carrega 5 bits.
 */
const ALFABETO = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
/** 19 símbolos sorteados = 95 bits de entropia, mais 1 de conferência. */
const SIMBOLOS_SORTEADOS = 19;

/** Símbolo de conferência: pega erro de digitação antes de ir ao servidor. */
function simboloDeConferencia(simbolos: string): string {
  let soma = 0;
  for (let i = 0; i < simbolos.length; i += 1) {
    soma += ALFABETO.indexOf(simbolos[i]!) * (i + 1);
  }
  return ALFABETO[soma % ALFABETO.length]!;
}

/** Agrupa em blocos de 4 para ler e digitar: XXXX-XXXX-XXXX-XXXX-XXXX. */
function agrupar(simbolos: string): string {
  return simbolos.replace(/(.{4})(?=.)/g, "$1-");
}

/**
 * Gera um código novo neste aparelho, com o gerador criptográfico do
 * navegador. 95 bits tornam adivinhar o código inviável mesmo sem
 * limite de tentativas; o servidor ainda limita por segurança.
 * A fonte de aleatoriedade é injetável só para teste.
 */
export function gerarCodigoSecreto(
  aleatorio: (quantidade: number) => Uint8Array = (quantidade) =>
    crypto.getRandomValues(new Uint8Array(quantidade)),
): string {
  const bytes = aleatorio(SIMBOLOS_SORTEADOS);
  // 256 é múltiplo de 32, então byte % 32 é uniforme, sem viés.
  let simbolos = "";
  for (const byte of bytes) simbolos += ALFABETO[byte % ALFABETO.length];
  return agrupar(simbolos + simboloDeConferencia(simbolos));
}

/**
 * Normaliza o que a pessoa digitou: caixa alta, sem espaços nem
 * hífens, e trocas comuns de leitura (O vira 0, I e L viram 1).
 * Devolve os 20 símbolos, ou undefined se não for um código válido.
 */
export function normalizarCodigo(bruto: string): string | undefined {
  const simbolos = bruto
    .toUpperCase()
    .replace(/[\s-]/g, "")
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1");
  if (simbolos.length !== SIMBOLOS_SORTEADOS + 1) return undefined;
  if ([...simbolos].some((s) => !ALFABETO.includes(s))) return undefined;
  const sorteados = simbolos.slice(0, SIMBOLOS_SORTEADOS);
  if (simbolos[SIMBOLOS_SORTEADOS] !== simboloDeConferencia(sorteados)) {
    return undefined;
  }
  return simbolos;
}

/** Verdadeiro quando o texto é um código bem formado e confere. */
export function codigoValido(bruto: string): boolean {
  return normalizarCodigo(bruto) !== undefined;
}

/** Código guardado neste aparelho, já normalizado, se a pessoa ativou. */
export function lerCodigoGuardado(armazenamento: ArmazenamentoLocal): string | undefined {
  const guardado = armazenamento.getItem(CHAVE_CODIGO);
  return guardado ? normalizarCodigo(guardado) : undefined;
}

/** Guarda o código neste aparelho. Recusa código mal formado. */
export function guardarCodigo(armazenamento: ArmazenamentoLocal, codigo: string): boolean {
  const normalizado = normalizarCodigo(codigo);
  if (!normalizado) return false;
  armazenamento.setItem(CHAVE_CODIGO, agrupar(normalizado));
  return true;
}

/** Esquece o código e os carimbos neste aparelho (não apaga o servidor). */
export function esquecerCodigo(armazenamento: ArmazenamentoLocal): void {
  armazenamento.removeItem(CHAVE_CODIGO);
  armazenamento.removeItem(CHAVE_CARIMBOS);
}

/* ------------------------------------------------------------------ */
/* Carimbos de alteração                                               */
/* ------------------------------------------------------------------ */

/** Lê os carimbos locais; formato estranho vira "nenhum carimbo". */
export function lerCarimbos(armazenamento: ArmazenamentoLocal): CarimbosLocais {
  try {
    const bruto: unknown = JSON.parse(armazenamento.getItem(CHAVE_CARIMBOS) ?? "null");
    if (!bruto || typeof bruto !== "object") return {};
    const carimbos: CarimbosLocais = {};
    for (const colecao of COLECOES_SINCRONIZAVEIS) {
      const valor = (bruto as Record<string, unknown>)[colecao];
      if (typeof valor === "string" && !Number.isNaN(Date.parse(valor))) {
        carimbos[colecao] = valor;
      }
    }
    return carimbos;
  } catch {
    return {};
  }
}

/**
 * Marca que uma coleção mudou agora neste aparelho. A interface deve
 * chamar isto junto de cada salvamento das coleções sincronizáveis;
 * sem carimbo novo, a mesclagem pode preferir a versão do servidor.
 */
export function marcarAlteracao(
  armazenamento: ArmazenamentoLocal,
  colecao: ColecaoSincronizavel,
  agoraIso: string = new Date().toISOString(),
): void {
  const carimbos = lerCarimbos(armazenamento);
  carimbos[colecao] = agoraIso;
  armazenamento.setItem(CHAVE_CARIMBOS, JSON.stringify(carimbos));
}

/* ------------------------------------------------------------------ */
/* Pacote: montar, limpar e aplicar                                    */
/* ------------------------------------------------------------------ */

const textosUnicos = (bruto: unknown): string[] =>
  Array.isArray(bruto)
    ? [...new Set(bruto.filter((item): item is string => typeof item === "string"))]
    : [];

/**
 * Limpa uma coleção para o formato exato que pode sair do aparelho.
 * É uma lista de permissão campo a campo: nome, e-mail ou qualquer
 * campo futuro que a tela venha a guardar NÃO entra no pacote sem
 * passar por aqui de propósito. Formato estranho vira undefined.
 */
export function limparColecao<C extends ColecaoSincronizavel>(
  colecao: C,
  bruto: unknown,
): DadosPorColecao[C] | undefined {
  switch (colecao) {
    case "favoritas":
      return (Array.isArray(bruto) ? textosUnicos(bruto) : undefined) as
        | DadosPorColecao[C]
        | undefined;
    case "lista":
      return (Array.isArray(bruto) ? migrarLista(bruto) : undefined) as
        | DadosPorColecao[C]
        | undefined;
    case "historico": {
      if (!Array.isArray(bruto)) return undefined;
      const registros: RegistroFeita[] = [];
      for (const item of bruto) {
        if (!item || typeof item !== "object") continue;
        const dados = item as Record<string, unknown>;
        if (
          typeof dados.receitaId === "string" &&
          typeof dados.feitaEm === "string" &&
          !Number.isNaN(Date.parse(dados.feitaEm))
        ) {
          registros.push({ receitaId: dados.receitaId, feitaEm: dados.feitaEm });
        }
      }
      return registros as DadosPorColecao[C];
    }
    case "semana": {
      if (!bruto || typeof bruto !== "object") return undefined;
      const dias = (bruto as Record<string, unknown>).dias;
      if (!Array.isArray(dias) || dias.length !== 7) return undefined;
      if (!dias.every((dia) => dia === null || typeof dia === "string")) return undefined;
      return { versao: 2, dias: [...dias] } as DadosPorColecao[C];
    }
    case "perfil": {
      // Sem consentimento registrado, o perfil não existe: sincroniza
      // null para a exclusão valer também nos outros aparelhos.
      if (bruto === null || bruto === undefined) return null as DadosPorColecao[C];
      const perfil = sanitizarPerfil(bruto);
      if (!perfil) return undefined;
      return {
        consentimentoEm: perfil.consentimentoEm,
        despensa: perfil.despensa,
        basicos: perfil.basicos,
        basicosAtivos: perfil.basicosAtivos,
        restricoes: perfil.restricoes,
        ...(perfil.dieta ? { dieta: perfil.dieta } : {}),
        ...(perfil.metaProteinaGramas
          ? { metaProteinaGramas: perfil.metaProteinaGramas }
          : {}),
      } as DadosPorColecao[C];
    }
    case "preferencias":
      return sanitizarPreferencias(bruto) as DadosPorColecao[C];
    case "minhas-receitas":
      // paraSincronizacao sanitiza item a item e tira a foto de cada
      // receita: foto de receita própria nunca sai do aparelho.
      return (Array.isArray(bruto)
        ? paraSincronizacao(sanitizarMinhasReceitas(bruto))
        : undefined) as DadosPorColecao[C] | undefined;
  }
}

/**
 * Monta o pacote a partir dos valores crus de cada coleção e dos
 * carimbos locais. Coleção sem carimbo usa o instante da montagem
 * só se tiver conteúdo; coleção vazia e sem carimbo fica fora, para
 * um aparelho novo não apagar o que já está no servidor.
 */
export function montarPacote(
  valores: Partial<Record<ColecaoSincronizavel, unknown>>,
  carimbos: CarimbosLocais,
  agoraIso: string,
): PacoteSincronizacao {
  const colecoes: PacoteSincronizacao["colecoes"] = {};
  for (const colecao of COLECOES_SINCRONIZAVEIS) {
    if (!(colecao in valores)) continue;
    const dados = limparColecao(colecao, valores[colecao]);
    if (dados === undefined) continue;
    const carimbo = carimbos[colecao];
    const vazia =
      dados === null ||
      (Array.isArray(dados) && dados.length === 0) ||
      (colecao === "semana" &&
        (dados as Semana).dias.every((dia) => dia === null)) ||
      (colecao === "preferencias" &&
        !(dados as Preferencias).fonteGrande &&
        !(dados as Preferencias).altoContraste);
    if (!carimbo && vazia) continue;
    colecoes[colecao] = { dados, atualizadoEm: carimbo ?? agoraIso } as never;
  }
  return { versao: 1, colecoes };
}

/** Lê as coleções direto do armazenamento local e monta o pacote. */
export function pacoteDoArmazenamento(
  armazenamento: ArmazenamentoLocal,
  agoraIso: string = new Date().toISOString(),
): PacoteSincronizacao {
  const valores: Partial<Record<ColecaoSincronizavel, unknown>> = {};
  for (const colecao of COLECOES_SINCRONIZAVEIS) {
    const cru = armazenamento.getItem(CHAVE_LOCAL_DA_COLECAO[colecao]);
    if (cru === null) continue;
    try {
      valores[colecao] = JSON.parse(cru) as unknown;
    } catch {
      // Valor local corrompido não entra no pacote nem quebra o resto.
    }
  }
  return montarPacote(valores, lerCarimbos(armazenamento), agoraIso);
}

/**
 * Aplica no armazenamento as coleções indicadas de um pacote (em geral
 * as que a mesclagem marcou como vindas do servidor) e atualiza os
 * carimbos para os do pacote. Perfil null remove a chave local.
 * Devolve as coleções aplicadas, para a tela reler o estado.
 */
export function aplicarPacote(
  armazenamento: ArmazenamentoLocal,
  pacote: PacoteSincronizacao,
  quais: ColecaoSincronizavel[] = [...COLECOES_SINCRONIZAVEIS],
): ColecaoSincronizavel[] {
  const aplicadas: ColecaoSincronizavel[] = [];
  const carimbos = lerCarimbos(armazenamento);
  for (const colecao of quais) {
    const item = pacote.colecoes[colecao];
    if (!item) continue;
    const dados = limparColecao(colecao, item.dados);
    if (dados === undefined) continue;
    if (colecao === "perfil" && dados === null) {
      armazenamento.removeItem(CHAVE_LOCAL_DA_COLECAO.perfil);
    } else if (colecao === "minhas-receitas") {
      // O pacote não traz foto (ela nunca viaja): ao aplicar, devolve
      // a foto local de cada receita conhecida, para sincronizar
      // nunca apagar a foto deste aparelho.
      let locais: unknown = [];
      try {
        locais = JSON.parse(
          armazenamento.getItem(CHAVE_LOCAL_DA_COLECAO["minhas-receitas"]) ?? "[]",
        ) as unknown;
      } catch {
        locais = [];
      }
      const comFotoLocal = daSincronizacao(dados, sanitizarMinhasReceitas(locais));
      armazenamento.setItem(
        CHAVE_LOCAL_DA_COLECAO[colecao],
        JSON.stringify(comFotoLocal),
      );
    } else {
      armazenamento.setItem(CHAVE_LOCAL_DA_COLECAO[colecao], JSON.stringify(dados));
    }
    carimbos[colecao] = item.atualizadoEm;
    aplicadas.push(colecao);
  }
  if (aplicadas.length) {
    armazenamento.setItem(CHAVE_CARIMBOS, JSON.stringify(carimbos));
  }
  return aplicadas;
}

/**
 * Valida um pacote que veio do servidor antes de confiar nele:
 * só coleções conhecidas, dados limpos de novo e carimbo válido.
 */
export function validarPacote(bruto: unknown): PacoteSincronizacao | undefined {
  if (!bruto || typeof bruto !== "object") return undefined;
  const colecoesBrutas = (bruto as Record<string, unknown>).colecoes;
  if (!colecoesBrutas || typeof colecoesBrutas !== "object") return undefined;
  const colecoes: PacoteSincronizacao["colecoes"] = {};
  for (const colecao of COLECOES_SINCRONIZAVEIS) {
    const item = (colecoesBrutas as Record<string, unknown>)[colecao];
    if (!item || typeof item !== "object") continue;
    const { dados, atualizadoEm } = item as Record<string, unknown>;
    if (typeof atualizadoEm !== "string" || Number.isNaN(Date.parse(atualizadoEm))) {
      continue;
    }
    const limpos = limparColecao(colecao, dados);
    if (limpos === undefined) continue;
    colecoes[colecao] = { dados: limpos, atualizadoEm } as never;
  }
  return { versao: 1, colecoes };
}

/* ------------------------------------------------------------------ */
/* Mesclagem: última escrita vence, por coleção                        */
/* ------------------------------------------------------------------ */

export interface ResultadoMesclagem {
  pacote: PacoteSincronizacao;
  /** Coleções em que a versão do servidor venceu e deve ser aplicada. */
  vindasDoServidor: ColecaoSincronizavel[];
}

/**
 * Mescla o pacote local com o do servidor. Por coleção, vence o
 * carimbo mais novo; empate mantém o local (nada muda sem motivo);
 * coleção que só existe de um lado é mantida. Não mistura itens.
 */
export function mesclarPacotes(
  local: PacoteSincronizacao,
  servidor: PacoteSincronizacao,
): ResultadoMesclagem {
  const colecoes: PacoteSincronizacao["colecoes"] = {};
  const vindasDoServidor: ColecaoSincronizavel[] = [];
  for (const colecao of COLECOES_SINCRONIZAVEIS) {
    const daqui = local.colecoes[colecao];
    const deLa = servidor.colecoes[colecao];
    if (daqui && deLa) {
      if (Date.parse(deLa.atualizadoEm) > Date.parse(daqui.atualizadoEm)) {
        colecoes[colecao] = deLa as never;
        vindasDoServidor.push(colecao);
      } else {
        colecoes[colecao] = daqui as never;
      }
    } else if (deLa) {
      colecoes[colecao] = deLa as never;
      vindasDoServidor.push(colecao);
    } else if (daqui) {
      colecoes[colecao] = daqui as never;
    }
  }
  return { pacote: { versao: 1, colecoes }, vindasDoServidor };
}

/* ------------------------------------------------------------------ */
/* Cliente da função /api/sincronizar                                  */
/* ------------------------------------------------------------------ */

/** Fetch mínimo injetável; o fetch do navegador serve direto. */
export type Buscar = (
  url: string,
  init: { method: string; headers: Record<string, string>; body: string },
) => Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }>;

export interface OpcoesCliente {
  /** Endereço da função; o padrão é a rota da própria Vercel. */
  url?: string;
  buscar?: Buscar;
}

type AcaoServidor = "baixar" | "enviar" | "apagar";

interface RespostaServidor {
  ok: boolean;
  status: number;
  corpo: Record<string, unknown>;
}

/**
 * Chama a função serverless. O código vai no corpo da requisição,
 * nunca na URL (URL aparece em histórico e em logs de infraestrutura).
 * Qualquer falha vira { ok: false }, sem lançar para a interface.
 */
async function chamarServidor(
  acao: AcaoServidor,
  codigoNormalizado: string,
  pacote: PacoteSincronizacao | undefined,
  opcoes: OpcoesCliente,
): Promise<RespostaServidor> {
  const buscar = opcoes.buscar ?? (fetch as unknown as Buscar);
  try {
    const resposta = await buscar(opcoes.url ?? "/api/sincronizar", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        acao,
        codigo: codigoNormalizado,
        ...(pacote ? { colecoes: pacote.colecoes } : {}),
      }),
    });
    const corpoBruto: unknown = await resposta.json().catch(() => ({}));
    const corpo =
      corpoBruto && typeof corpoBruto === "object"
        ? (corpoBruto as Record<string, unknown>)
        : {};
    return { ok: resposta.ok, status: resposta.status, corpo };
  } catch {
    // Sem rede, sem função ou resposta ilegível: somente-local.
    return { ok: false, status: 0, corpo: {} };
  }
}

export type ResultadoSincronizacao =
  | {
      estado: "sincronizado";
      /** Coleções atualizadas neste aparelho com dados do servidor. */
      aplicadas: ColecaoSincronizavel[];
      sincronizadoEm: string;
    }
  | {
      estado: "somente-local";
      motivo: "codigo-invalido" | "sem-servidor" | "pacote-grande-demais";
      /** Coleções já aplicadas antes de a falha acontecer, se houve. */
      aplicadas: ColecaoSincronizavel[];
    };

/**
 * Sincroniza agora: baixa o pacote do servidor, mescla com o local
 * (última escrita vence por coleção), aplica aqui o que veio de lá e
 * envia o resultado mesclado de volta. Sem servidor configurado ou
 * sem rede, devolve "somente-local" e o app segue como hoje.
 */
export async function sincronizarAgora(
  armazenamento: ArmazenamentoLocal,
  codigo: string,
  opcoes: OpcoesCliente & { agoraIso?: string } = {},
): Promise<ResultadoSincronizacao> {
  const normalizado = normalizarCodigo(codigo);
  if (!normalizado) {
    return { estado: "somente-local", motivo: "codigo-invalido", aplicadas: [] };
  }
  const agoraIso = opcoes.agoraIso ?? new Date().toISOString();
  const local = pacoteDoArmazenamento(armazenamento, agoraIso);
  if (JSON.stringify(local).length > TAMANHO_MAXIMO_PACOTE_BYTES) {
    return { estado: "somente-local", motivo: "pacote-grande-demais", aplicadas: [] };
  }

  const baixado = await chamarServidor("baixar", normalizado, undefined, opcoes);
  if (!baixado.ok) {
    return { estado: "somente-local", motivo: "sem-servidor", aplicadas: [] };
  }
  const doServidor = validarPacote(baixado.corpo) ?? { versao: 1 as const, colecoes: {} };
  const { pacote, vindasDoServidor } = mesclarPacotes(local, doServidor);
  const aplicadas = aplicarPacote(armazenamento, pacote, vindasDoServidor);

  const enviado = await chamarServidor("enviar", normalizado, pacote, opcoes);
  if (!enviado.ok) {
    // O que veio do servidor já foi aplicado; o envio tenta de novo
    // na próxima sincronização, sem perder nada aqui.
    return { estado: "somente-local", motivo: "sem-servidor", aplicadas };
  }
  return { estado: "sincronizado", aplicadas, sincronizadoEm: agoraIso };
}

/**
 * Apaga de verdade no servidor: remove todas as coleções daquele
 * código. Não apaga os dados deste aparelho nem esquece o código;
 * quem chama decide isso na tela, com confirmação.
 */
export async function apagarNoServidor(
  codigo: string,
  opcoes: OpcoesCliente = {},
): Promise<{ estado: "apagado" } | { estado: "somente-local"; motivo: "codigo-invalido" | "sem-servidor" }> {
  const normalizado = normalizarCodigo(codigo);
  if (!normalizado) return { estado: "somente-local", motivo: "codigo-invalido" };
  const resposta = await chamarServidor("apagar", normalizado, undefined, opcoes);
  return resposta.ok
    ? { estado: "apagado" }
    : { estado: "somente-local", motivo: "sem-servidor" };
}
