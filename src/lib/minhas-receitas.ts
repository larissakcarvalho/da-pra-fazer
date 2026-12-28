/**
 * Minhas receitas: receitas cadastradas pela própria pessoa.
 *
 * Vale para a Larissa, para a Manu e para qualquer pessoa que use o app:
 * começa VAZIO (nada pré-carregado, nenhuma receita de exemplo), fica só
 * neste aparelho (localStorage, chave própria) e entra no mesmo motor de
 * combinação das receitas do catálogo — sem atalho: principal não marcado
 * continua nunca entrando em "dá pra fazer agora".
 *
 * Decisões de modelo:
 * - Ingredientes só do catálogo do app (os mesmos 197 itens da tela de
 *   seleção), com quantidade e unidade. É o que permite o matching, os
 *   filtros de dieta/restrição e o "tenho isso" funcionarem sem tradução.
 *   Item fora do catálogo é recusado na validação com mensagem clara;
 *   ingrediente livre fica para uma versão futura, se fizer falta.
 * - O id leva o prefixo "minha-" para nunca colidir com id do catálogo
 *   (favoritas, histórico "fiz essa" e cardápio guardam ids soltos).
 * - Foto opcional do aparelho, reduzida aqui mesmo (lado maior de 800px,
 *   JPEG) e guardada como data URL junto da receita. Teto de 180 KB por
 *   foto já reduzida: o localStorage inteiro tem ~5 MB por origem e é
 *   dividido com favoritas, lista, histórico e o resto.
 * - Calorias/proteína NÃO são inventadas: a conversão para o formato do
 *   app zera as estimativas e a interface deve esconder essa linha nos
 *   cards/detalhe de receita própria (ver ehIdMinhaReceita).
 *
 * Sincronização: a coleção "minhas-receitas" (chave local
 * dpf-minhas-receitas) está ligada em sincronizacao.ts e
 * api/sincronizar.ts, com teto de pacote revisado para caber nela.
 * A foto NÃO viaja: o pacote de sincronização tem teto de 64 KB no total
 * e uma foto só já estouraria isso. paraSincronizacao() tira a foto e
 * daSincronizacao() devolve a foto local ao aplicar o que veio do
 * servidor, para sincronizar nunca apagar a foto deste aparelho.
 * Exportar/importar JSON, ao contrário, leva a foto junto: é arquivo da
 * própria pessoa, para guardar ou passar para outro aparelho.
 */
import { INGREDIENTE_POR_ID } from "../data/ingredients.js";
import type {
  MatchResult,
  Meal,
  Recipe,
  SearchFilters,
  SelectedIngredient,
} from "../types.js";
import { calcularDimensoesReduzidas } from "./geladeira.js";
import { combinarReceitas } from "./matching.js";

/** Chave própria no localStorage, no mesmo padrão das outras coleções. */
export const CHAVE_MINHAS_RECEITAS = "dpf-minhas-receitas";

/** Prefixo de todo id de receita própria (nunca colide com o catálogo). */
export const PREFIXO_ID_MINHA_RECEITA = "minha-";

/** Nome da coleção na sincronização por código secreto. */
export const COLECAO_SINCRONIZACAO_MINHAS_RECEITAS = "minhas-receitas";

/** Lado maior da foto da receita já reduzida, em pixels. */
export const FOTO_LADO_MAIOR_PX = 800;

/** Teto da foto já reduzida, em bytes decodificados (180 KB). */
export const FOTO_TAMANHO_MAXIMO_BYTES = 180 * 1024;

/** Arquivo original maior que isto nem tenta decodificar (20 MB). */
export const FOTO_ARQUIVO_MAXIMO_BYTES = 20 * 1024 * 1024;

/**
 * Teto do JSON guardado na chave: deixa folga no localStorage (~5 MB
 * por origem) para as outras coleções do app.
 */
export const TAMANHO_MAXIMO_ARMAZENAMENTO_BYTES = 3_500_000;

/** Limites de entrada, num lugar só para a tela e os testes lerem. */
export const LIMITES_MINHA_RECEITA = {
  tituloMinimo: 2,
  tituloMaximo: 80,
  ingredientesMinimo: 1,
  ingredientesMaximo: 30,
  quantidadeMaxima: 100_000,
  unidadeMaxima: 30,
  passosMinimo: 1,
  passosMaximo: 30,
  passoMaximo: 500,
  minutosMinimo: 1,
  minutosMaximo: 1_440,
  porcoesMinimo: 1,
  porcoesMaximo: 50,
  panelasMaximo: 10,
  observacaoMaxima: 300,
  /** Receitas próprias guardadas neste aparelho. */
  receitasMaximo: 100,
} as const;

/** Refeições aceitas, na mesma ordem da tela de filtros. */
export const REFEICOES_MINHA_RECEITA: readonly Meal[] = [
  "cafe-da-manha",
  "almoco",
  "lanche",
  "janta",
  "doce",
];

/** Um ingrediente da receita própria, sempre item do catálogo. */
export interface IngredienteMinhaReceita {
  /** Id do catálogo de 197 ingredientes (ex.: "ovo", "cuscuz"). */
  ingredienteId: string;
  quantidade: number;
  /** Unidade da quantidade; o padrão é a unidade do catálogo. */
  unidade: string;
  /** Essencial bloqueia "dá pra fazer agora" quando falta. */
  essencial: boolean;
}

/** Receita cadastrada pela pessoa, como fica guardada no aparelho. */
export interface MinhaReceita {
  /** Sempre com o prefixo "minha-". */
  id: string;
  titulo: string;
  /**
   * Refeições em que ela entra. Lista vazia = qualquer horário: a
   * pessoa não foi obrigada a classificar a própria receita.
   */
  refeicoes: Meal[];
  minutos: number;
  porcoes: number;
  dificuldade: "facil" | "media";
  panelas: number;
  /** Ingrediente principal: precisa estar em `ingredientes`. */
  principalId: string;
  ingredientes: IngredienteMinhaReceita[];
  passos: string[];
  observacao?: string;
  /** Foto reduzida do aparelho, em data URL JPEG. Opcional. */
  fotoDataUrl?: string;
  /** Instante do cadastro, em ISO. */
  criadaEm: string;
  /** Instante da última edição, em ISO. Decide conflitos na importação. */
  atualizadaEm: string;
}

/**
 * O que o formulário (ou um arquivo importado) entrega, antes de
 * validar. Tudo opcional de propósito: quem confere é a validação,
 * e a tela mostra as mensagens dela campo a campo.
 */
export interface EntradaMinhaReceita {
  titulo?: unknown;
  refeicoes?: unknown;
  minutos?: unknown;
  porcoes?: unknown;
  dificuldade?: unknown;
  panelas?: unknown;
  principalId?: unknown;
  ingredientes?: unknown;
  passos?: unknown;
  observacao?: unknown;
  fotoDataUrl?: unknown;
}

/** Entrada já limpa e conferida, pronta para virar MinhaReceita. */
export type EntradaValidadaMinhaReceita = Omit<
  MinhaReceita,
  "id" | "criadaEm" | "atualizadaEm"
>;

/** Um problema de validação, com mensagem pronta para mostrar na tela. */
export interface ErroValidacaoMinhaReceita {
  /** Campo do formulário: "titulo", "ingredientes", "passos"... */
  campo: string;
  /** Código estável para a tela reagir sem depender do texto. */
  codigo: string;
  /** Mensagem em pt-BR, pronta para a pessoa ler. */
  mensagem: string;
}

export type ResultadoValidacaoMinhaReceita =
  | { ok: true; valor: EntradaValidadaMinhaReceita }
  | { ok: false; erros: ErroValidacaoMinhaReceita[] };

export type ResultadoSalvarMinhaReceita =
  | { ok: true; receita: MinhaReceita }
  | { ok: false; erros: ErroValidacaoMinhaReceita[] };

/** Armazenamento mínimo de que este módulo precisa (localStorage serve). */
export interface ArmazenamentoMinimo {
  getItem(chave: string): string | null;
  setItem(chave: string, valor: string): void;
  removeItem(chave: string): void;
}

/* ------------------------------------------------------------------ */
/* Identidade                                                          */
/* ------------------------------------------------------------------ */

/** Verdadeiro quando o id é de uma receita cadastrada pela pessoa. */
export function ehIdMinhaReceita(id: string): boolean {
  return id.startsWith(PREFIXO_ID_MINHA_RECEITA);
}

/**
 * Gera um id novo de receita própria. Usa o gerador criptográfico do
 * navegador; a fonte de aleatoriedade é injetável só para teste.
 */
export function gerarIdMinhaReceita(
  aleatorio: (quantidade: number) => Uint8Array = (quantidade) =>
    crypto.getRandomValues(new Uint8Array(quantidade)),
): string {
  const bytes = aleatorio(12);
  let sufixo = "";
  for (const byte of bytes) sufixo += byte.toString(16).padStart(2, "0");
  return `${PREFIXO_ID_MINHA_RECEITA}${sufixo}`;
}

/* ------------------------------------------------------------------ */
/* Foto: validação do data URL guardado                                */
/* ------------------------------------------------------------------ */

const PADRAO_FOTO_DATA_URL =
  /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/;

/** Bytes decodificados de um base64, sem decodificar de verdade. */
function bytesDoBase64(base64: string): number {
  const preenchimento = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  return Math.floor((base64.length * 3) / 4) - preenchimento;
}

export type ResultadoFotoDataUrl =
  | { ok: true; bytes: number; mimeType: string }
  | { ok: false; mensagem: string };

/**
 * Confere a foto guardada: precisa ser data URL de imagem (jpeg, png
 * ou webp) em base64 e caber no teto de 180 KB já reduzida. URL
 * externa nunca é aceita: foto de receita própria mora no aparelho.
 */
export function validarFotoDataUrl(foto: unknown): ResultadoFotoDataUrl {
  if (typeof foto !== "string" || foto.length === 0) {
    return { ok: false, mensagem: "A foto precisa ser uma imagem do aparelho." };
  }
  const casamento = PADRAO_FOTO_DATA_URL.exec(foto.trim());
  if (!casamento) {
    return {
      ok: false,
      mensagem: "Formato de foto não aceito. Usa uma foto do aparelho (JPEG, PNG ou WebP).",
    };
  }
  const bytes = bytesDoBase64(casamento[2]!);
  if (bytes > FOTO_TAMANHO_MAXIMO_BYTES) {
    return {
      ok: false,
      mensagem: `A foto ficou grande demais mesmo reduzida (limite de ${Math.round(FOTO_TAMANHO_MAXIMO_BYTES / 1024)} KB guardados). Tenta outra foto.`,
    };
  }
  return { ok: true, bytes, mimeType: casamento[1]! };
}

/* ------------------------------------------------------------------ */
/* Validação da entrada                                                */
/* ------------------------------------------------------------------ */

const erro = (
  campo: string,
  codigo: string,
  mensagem: string,
): ErroValidacaoMinhaReceita => ({ campo, codigo, mensagem });

/** Texto limpo: apara pontas e junta espaços repetidos. */
function textoLimpo(bruto: unknown): string {
  return typeof bruto === "string" ? bruto.trim().replace(/\s+/g, " ") : "";
}

/**
 * Número vindo do formulário ou do JSON. Aceita texto com vírgula
 * decimal ("1,5"), do jeito que a pessoa digita no Brasil.
 */
function numeroDe(bruto: unknown): number | undefined {
  if (typeof bruto === "number") return Number.isFinite(bruto) ? bruto : undefined;
  if (typeof bruto === "string" && bruto.trim() !== "") {
    const valor = Number(bruto.trim().replace(",", "."));
    return Number.isFinite(valor) ? valor : undefined;
  }
  return undefined;
}

/**
 * Valida e normaliza a entrada do formulário/importação. Nunca lança:
 * devolve todos os problemas de uma vez, com mensagem pronta, para a
 * tela mostrar junto de cada campo. O principal é sempre essencial —
 * se a tela o marcar como opcional, aqui ele volta a ser essencial,
 * porque principal opcional quebraria a regra do matching.
 */
export function validarEntradaMinhaReceita(
  entrada: EntradaMinhaReceita,
): ResultadoValidacaoMinhaReceita {
  const erros: ErroValidacaoMinhaReceita[] = [];
  const limites = LIMITES_MINHA_RECEITA;

  const titulo = textoLimpo(entrada.titulo);
  if (titulo.length < limites.tituloMinimo) {
    erros.push(erro("titulo", "titulo-curto", "Dá um nome para a receita (pelo menos 2 letras)."));
  } else if (titulo.length > limites.tituloMaximo) {
    erros.push(erro("titulo", "titulo-longo", `O nome pode ter até ${limites.tituloMaximo} caracteres.`));
  }

  const minutos = numeroDe(entrada.minutos);
  if (
    minutos === undefined ||
    !Number.isInteger(minutos) ||
    minutos < limites.minutosMinimo ||
    minutos > limites.minutosMaximo
  ) {
    erros.push(erro("minutos", "minutos-invalidos", `Tempo em minutos, de ${limites.minutosMinimo} a ${limites.minutosMaximo}.`));
  }

  const porcoes = numeroDe(entrada.porcoes);
  if (
    porcoes === undefined ||
    !Number.isInteger(porcoes) ||
    porcoes < limites.porcoesMinimo ||
    porcoes > limites.porcoesMaximo
  ) {
    erros.push(erro("porcoes", "porcoes-invalidas", `Porções de ${limites.porcoesMinimo} a ${limites.porcoesMaximo}.`));
  }

  const refeicoes: Meal[] = [];
  if (entrada.refeicoes !== undefined) {
    if (!Array.isArray(entrada.refeicoes)) {
      erros.push(erro("refeicoes", "refeicoes-invalidas", "Refeição precisa ser uma das opções da lista."));
    } else {
      for (const item of entrada.refeicoes) {
        if (typeof item === "string" && (REFEICOES_MINHA_RECEITA as readonly string[]).includes(item)) {
          if (!refeicoes.includes(item as Meal)) refeicoes.push(item as Meal);
        } else {
          erros.push(erro("refeicoes", "refeicoes-invalidas", "Refeição precisa ser uma das opções da lista."));
          break;
        }
      }
    }
  }

  const dificuldade =
    entrada.dificuldade === undefined || entrada.dificuldade === "facil"
      ? "facil"
      : entrada.dificuldade === "media"
        ? "media"
        : undefined;
  if (dificuldade === undefined) {
    erros.push(erro("dificuldade", "dificuldade-invalida", "Dificuldade precisa ser fácil ou média."));
  }

  const panelasBrutas = entrada.panelas === undefined ? 1 : numeroDe(entrada.panelas);
  if (
    panelasBrutas === undefined ||
    !Number.isInteger(panelasBrutas) ||
    panelasBrutas < 1 ||
    panelasBrutas > limites.panelasMaximo
  ) {
    erros.push(erro("panelas", "panelas-invalidas", `Panelas de 1 a ${limites.panelasMaximo}.`));
  }

  const ingredientes: IngredienteMinhaReceita[] = [];
  const idsVistos = new Set<string>();
  if (!Array.isArray(entrada.ingredientes) || entrada.ingredientes.length < limites.ingredientesMinimo) {
    erros.push(erro("ingredientes", "ingredientes-vazios", "Escolhe pelo menos um ingrediente do catálogo."));
  } else if (entrada.ingredientes.length > limites.ingredientesMaximo) {
    erros.push(erro("ingredientes", "ingredientes-demais", `No máximo ${limites.ingredientesMaximo} ingredientes por receita.`));
  } else {
    for (const bruto of entrada.ingredientes) {
      const item = (bruto ?? {}) as Record<string, unknown>;
      const ingredienteId = typeof item.ingredienteId === "string" ? item.ingredienteId : "";
      const doCatalogo = INGREDIENTE_POR_ID.get(ingredienteId);
      if (!doCatalogo) {
        erros.push(erro(
          "ingredientes",
          "ingrediente-fora-do-catalogo",
          "Um ingrediente não está no catálogo do app. Escolhe ele na lista de ingredientes.",
        ));
        continue;
      }
      if (idsVistos.has(ingredienteId)) {
        erros.push(erro("ingredientes", "ingrediente-repetido", `${doCatalogo.nome} entrou duas vezes. Junta numa linha só.`));
        continue;
      }
      const quantidade = numeroDe(item.quantidade);
      if (quantidade === undefined || quantidade <= 0 || quantidade > limites.quantidadeMaxima) {
        erros.push(erro("ingredientes", "quantidade-invalida", `Quantidade de ${doCatalogo.nome} precisa ser maior que zero.`));
        continue;
      }
      const unidade = textoLimpo(item.unidade) || doCatalogo.unidade;
      if (unidade.length > limites.unidadeMaxima) {
        erros.push(erro("ingredientes", "unidade-longa", `Unidade de ${doCatalogo.nome} pode ter até ${limites.unidadeMaxima} caracteres.`));
        continue;
      }
      idsVistos.add(ingredienteId);
      ingredientes.push({
        ingredienteId,
        quantidade,
        unidade,
        essencial: item.essencial !== false,
      });
    }
  }

  const principalId = typeof entrada.principalId === "string" ? entrada.principalId : "";
  if (!principalId || !idsVistos.has(principalId)) {
    erros.push(erro(
      "principalId",
      "principal-ausente",
      "Marca qual é o ingrediente principal: ele precisa estar entre os ingredientes da receita.",
    ));
  } else {
    // Principal é sempre essencial, mesmo se a tela disser o contrário.
    const principal = ingredientes.find((i) => i.ingredienteId === principalId);
    if (principal) principal.essencial = true;
  }

  const passosBrutos = Array.isArray(entrada.passos) ? entrada.passos : [];
  const passos = passosBrutos
    .map((passo) => (typeof passo === "string" ? passo.trim() : ""))
    .filter((passo) => passo.length > 0);
  if (passos.length < limites.passosMinimo) {
    erros.push(erro("passos", "passos-vazios", "Escreve pelo menos um passo do preparo."));
  } else if (passos.length > limites.passosMaximo) {
    erros.push(erro("passos", "passos-demais", `No máximo ${limites.passosMaximo} passos por receita.`));
  } else if (passos.some((passo) => passo.length > limites.passoMaximo)) {
    erros.push(erro("passos", "passo-longo", `Cada passo pode ter até ${limites.passoMaximo} caracteres.`));
  }

  const observacao = textoLimpo(entrada.observacao);
  if (observacao.length > limites.observacaoMaxima) {
    erros.push(erro("observacao", "observacao-longa", `A observação pode ter até ${limites.observacaoMaxima} caracteres.`));
  }

  let fotoDataUrl: string | undefined;
  if (entrada.fotoDataUrl !== undefined && entrada.fotoDataUrl !== null && entrada.fotoDataUrl !== "") {
    const foto = validarFotoDataUrl(entrada.fotoDataUrl);
    if (!foto.ok) {
      erros.push(erro("foto", "foto-invalida", foto.mensagem));
    } else {
      fotoDataUrl = (entrada.fotoDataUrl as string).trim();
    }
  }

  if (erros.length > 0) return { ok: false, erros };
  return {
    ok: true,
    valor: {
      titulo,
      refeicoes,
      minutos: minutos!,
      porcoes: porcoes!,
      dificuldade: dificuldade!,
      panelas: panelasBrutas!,
      principalId,
      ingredientes,
      passos,
      ...(observacao ? { observacao } : {}),
      ...(fotoDataUrl ? { fotoDataUrl } : {}),
    },
  };
}

/* ------------------------------------------------------------------ */
/* Criar, editar, excluir                                              */
/* ------------------------------------------------------------------ */

/** Opções de criação/edição; relógio e id injetáveis só para teste. */
export interface OpcoesMinhaReceita {
  agoraIso?: string;
  gerarId?: () => string;
}

/** Cadastra uma receita nova a partir da entrada validada. */
export function criarMinhaReceita(
  entrada: EntradaMinhaReceita,
  opcoes: OpcoesMinhaReceita = {},
): ResultadoSalvarMinhaReceita {
  const validacao = validarEntradaMinhaReceita(entrada);
  if (!validacao.ok) return validacao;
  const agora = opcoes.agoraIso ?? new Date().toISOString();
  return {
    ok: true,
    receita: {
      ...validacao.valor,
      id: (opcoes.gerarId ?? (() => gerarIdMinhaReceita()))(),
      criadaEm: agora,
      atualizadaEm: agora,
    },
  };
}

/**
 * Edita uma receita existente: mantém id e data de cadastro, renova a
 * data de atualização. A entrada é a receita inteira (o formulário
 * abre preenchido), não um pedaço.
 */
export function atualizarMinhaReceita(
  existente: MinhaReceita,
  entrada: EntradaMinhaReceita,
  opcoes: OpcoesMinhaReceita = {},
): ResultadoSalvarMinhaReceita {
  const validacao = validarEntradaMinhaReceita(entrada);
  if (!validacao.ok) return validacao;
  return {
    ok: true,
    receita: {
      ...validacao.valor,
      id: existente.id,
      criadaEm: existente.criadaEm,
      atualizadaEm: opcoes.agoraIso ?? new Date().toISOString(),
    },
  };
}

/** Lista ordenada como a tela mostra: edição mais recente primeiro. */
function ordenar(lista: MinhaReceita[]): MinhaReceita[] {
  return [...lista].sort(
    (a, b) =>
      Date.parse(b.atualizadaEm) - Date.parse(a.atualizadaEm) ||
      a.titulo.localeCompare(b.titulo, "pt-BR"),
  );
}

/** Insere uma receita nova ou substitui a de mesmo id (edição). */
export function inserirOuSubstituirMinhaReceita(
  lista: readonly MinhaReceita[],
  receita: MinhaReceita,
): MinhaReceita[] {
  const semEla = lista.filter((item) => item.id !== receita.id);
  return ordenar([receita, ...semEla]).slice(0, LIMITES_MINHA_RECEITA.receitasMaximo);
}

/** Exclui uma receita pelo id. Id que não existe não muda nada. */
export function removerMinhaReceita(
  lista: readonly MinhaReceita[],
  id: string,
): MinhaReceita[] {
  return lista.filter((item) => item.id !== id);
}

/* ------------------------------------------------------------------ */
/* Leitura e escrita no aparelho                                       */
/* ------------------------------------------------------------------ */

const instanteValido = (bruto: unknown): string | undefined =>
  typeof bruto === "string" && !Number.isNaN(Date.parse(bruto)) ? bruto : undefined;

/**
 * Limpa o que veio do armazenamento, de um arquivo importado ou do
 * servidor: item inválido cai sozinho, sem derrubar a lista inteira.
 * Id repetido fica com a edição mais nova. Nada aqui inventa receita:
 * lista vazia ou formato estranho devolvem lista vazia.
 */
export function sanitizarMinhasReceitas(bruto: unknown): MinhaReceita[] {
  if (!Array.isArray(bruto)) return [];
  const porId = new Map<string, MinhaReceita>();
  for (const item of bruto) {
    if (!item || typeof item !== "object") continue;
    const dados = item as Record<string, unknown>;
    if (typeof dados.id !== "string" || !ehIdMinhaReceita(dados.id)) continue;
    const validacao = validarEntradaMinhaReceita(dados);
    if (!validacao.ok) continue;
    const criadaEm = instanteValido(dados.criadaEm) ?? instanteValido(dados.atualizadaEm) ?? new Date(0).toISOString();
    const atualizadaEm = instanteValido(dados.atualizadaEm) ?? criadaEm;
    const receita: MinhaReceita = {
      ...validacao.valor,
      id: dados.id,
      criadaEm,
      atualizadaEm,
    };
    const anterior = porId.get(receita.id);
    if (!anterior || Date.parse(receita.atualizadaEm) >= Date.parse(anterior.atualizadaEm)) {
      porId.set(receita.id, receita);
    }
  }
  return ordenar([...porId.values()]).slice(0, LIMITES_MINHA_RECEITA.receitasMaximo);
}

/** Lê as receitas próprias deste aparelho. Sem nada guardado: vazio. */
export function lerMinhasReceitas(armazenamento: ArmazenamentoMinimo): MinhaReceita[] {
  try {
    const cru = armazenamento.getItem(CHAVE_MINHAS_RECEITAS);
    return cru === null ? [] : sanitizarMinhasReceitas(JSON.parse(cru) as unknown);
  } catch {
    // Valor corrompido não quebra o app: começa vazio, como no início.
    return [];
  }
}

export type ResultadoGravarMinhasReceitas =
  | { ok: true; bytes: number }
  | { ok: false; motivo: "grande-demais" | "sem-espaco"; mensagem: string };

/** Tamanho em bytes de um texto, do jeito que ele ocupa no aparelho. */
export function tamanhoEmBytes(texto: string): number {
  return new TextEncoder().encode(texto).length;
}

/**
 * Grava a lista na chave própria. Nunca lança: falta de espaço no
 * navegador vira mensagem para a tela (excluir foto/receita antiga),
 * sem perder o que já estava guardado.
 */
export function salvarMinhasReceitas(
  armazenamento: ArmazenamentoMinimo,
  lista: readonly MinhaReceita[],
): ResultadoGravarMinhasReceitas {
  const texto = JSON.stringify(sanitizarMinhasReceitas([...lista]));
  const bytes = tamanhoEmBytes(texto);
  if (bytes > TAMANHO_MAXIMO_ARMAZENAMENTO_BYTES) {
    return {
      ok: false,
      motivo: "grande-demais",
      mensagem: "Suas receitas ocuparam o espaço deste aparelho. Exclui uma foto ou uma receita antiga e tenta de novo.",
    };
  }
  try {
    armazenamento.setItem(CHAVE_MINHAS_RECEITAS, texto);
    return { ok: true, bytes };
  } catch {
    return {
      ok: false,
      motivo: "sem-espaco",
      mensagem: "O navegador ficou sem espaço para guardar. Exclui uma foto ou uma receita antiga e tenta de novo.",
    };
  }
}

/* ------------------------------------------------------------------ */
/* Conversão para o formato do app e matching pessoal                  */
/* ------------------------------------------------------------------ */

/**
 * Converte para a Recipe que o motor de combinação e as telas já
 * conhecem. Sem refeição marcada, entra em qualquer horário. Calorias
 * e proteína vão zeradas de propósito (não inventar estimativa da
 * receita dos outros): a tela esconde essa linha quando
 * ehIdMinhaReceita(id), e filtro de meta de proteína não promete o
 * que não sabe — receita própria fica fora dele.
 */
export function converterParaReceita(minha: MinhaReceita): Recipe {
  return {
    id: minha.id,
    titulo: minha.titulo,
    culinaria: "Minhas receitas",
    refeicoes: minha.refeicoes.length > 0 ? [...minha.refeicoes] : [...REFEICOES_MINHA_RECEITA],
    minutos: minha.minutos,
    porcoes: minha.porcoes,
    dificuldade: minha.dificuldade,
    panelas: minha.panelas,
    principalId: minha.principalId,
    ingredientes: minha.ingredientes.map((item) => ({ ...item })),
    temperos: [],
    passos: [...minha.passos],
    caloriasEstimadas: 0,
    proteinaEstimadaGramas: 0,
    versaoAdaptada: false,
    observacao: minha.observacao
      ? `${minha.observacao} (Receita sua, cadastrada neste aparelho.)`
      : "Receita sua, cadastrada neste aparelho.",
  };
}

/** Catálogo + receitas próprias, na lista que o matching recebe. */
export function receitasComMinhas(
  catalogo: readonly Recipe[],
  minhas: readonly MinhaReceita[],
): Recipe[] {
  return [...catalogo, ...minhas.map(converterParaReceita)];
}

/**
 * O matching pessoal: mesmo motor, mesmas regras estritas, com as
 * receitas da pessoa junto das do catálogo. Nada pré-marcado continua
 * valendo: sem ingrediente marcado, receita própria também não entra.
 */
export function combinarComMinhasReceitas(
  catalogo: readonly Recipe[],
  minhas: readonly MinhaReceita[],
  selecionados: SelectedIngredient[],
  filtros: SearchFilters,
): MatchResult[] {
  return combinarReceitas(receitasComMinhas(catalogo, minhas), selecionados, filtros);
}

/** Foto guardada de uma receita própria, para card e detalhe. */
export function fotoDaMinhaReceita(
  lista: readonly MinhaReceita[],
  id: string,
): string | undefined {
  return lista.find((item) => item.id === id)?.fotoDataUrl;
}

/* ------------------------------------------------------------------ */
/* Exportar e importar JSON                                            */
/* ------------------------------------------------------------------ */

/** Versão do arquivo de exportação das receitas próprias. */
export const VERSAO_EXPORTACAO_MINHAS_RECEITAS = 1;

/** Teto do arquivo importado, em caracteres (foto incluída). */
export const TAMANHO_MAXIMO_IMPORTACAO_CARACTERES = 4_000_000;

/**
 * Exporta as receitas próprias como JSON legível, foto incluída.
 * É arquivo da pessoa: guardar de cópia ou levar para outro aparelho.
 */
export function exportarMinhasReceitas(
  lista: readonly MinhaReceita[],
  exportadoEm: string = new Date().toISOString(),
): string {
  return JSON.stringify(
    {
      aplicativo: "Dá pra Fazer",
      tipo: "minhas-receitas",
      versao: VERSAO_EXPORTACAO_MINHAS_RECEITAS,
      exportadoEm,
      receitas: sanitizarMinhasReceitas([...lista]),
    },
    null,
    2,
  );
}

export type ResultadoImportacaoMinhasReceitas =
  | {
      ok: true;
      /** Lista final já mesclada, pronta para salvar e mostrar. */
      receitas: MinhaReceita[];
      /** Receitas que não existiam aqui e entraram. */
      importadas: number;
      /** Receitas que já existiam e foram trocadas pela versão do arquivo. */
      atualizadas: number;
      /** Itens pulados: inválidos, mais antigos que os daqui ou acima do limite. */
      ignoradas: number;
    }
  | { ok: false; mensagem: string };

/**
 * Importa um arquivo exportado, mesclando com o que já existe aqui:
 * id novo entra; id conhecido só troca se o arquivo tiver edição mais
 * nova (atualizadaEm) — importar cópia velha nunca apaga edição nova.
 * Item inválido é pulado e contado, sem derrubar o resto do arquivo.
 * Também aceita a lista pura (o formato guardado na chave local).
 */
export function importarMinhasReceitas(
  texto: string,
  existentes: readonly MinhaReceita[],
): ResultadoImportacaoMinhasReceitas {
  if (texto.length > TAMANHO_MAXIMO_IMPORTACAO_CARACTERES) {
    return { ok: false, mensagem: "Esse arquivo é grande demais para ser uma exportação de receitas." };
  }
  let bruto: unknown;
  try {
    bruto = JSON.parse(texto) as unknown;
  } catch {
    return { ok: false, mensagem: "Não deu para ler esse arquivo. Confere se é o JSON exportado pelo app." };
  }

  let itensBrutos: unknown;
  if (Array.isArray(bruto)) {
    itensBrutos = bruto;
  } else if (bruto && typeof bruto === "object") {
    const pacote = bruto as Record<string, unknown>;
    if (pacote.tipo !== "minhas-receitas" || !Array.isArray(pacote.receitas)) {
      return { ok: false, mensagem: "Esse arquivo não é uma exportação de Minhas receitas." };
    }
    if (typeof pacote.versao === "number" && pacote.versao > VERSAO_EXPORTACAO_MINHAS_RECEITAS) {
      return { ok: false, mensagem: "Esse arquivo veio de uma versão mais nova do app. Atualiza o app e tenta de novo." };
    }
    itensBrutos = pacote.receitas;
  } else {
    return { ok: false, mensagem: "Esse arquivo não é uma exportação de Minhas receitas." };
  }

  const vindas = sanitizarMinhasReceitas(itensBrutos);
  const totalBruto = (itensBrutos as unknown[]).length;
  let ignoradas = totalBruto - vindas.length;
  let importadas = 0;
  let atualizadas = 0;
  const porId = new Map(existentes.map((item) => [item.id, item]));

  for (const receita of vindas) {
    const daqui = porId.get(receita.id);
    if (!daqui) {
      if (porId.size >= LIMITES_MINHA_RECEITA.receitasMaximo) {
        ignoradas += 1;
        continue;
      }
      porId.set(receita.id, receita);
      importadas += 1;
    } else if (Date.parse(receita.atualizadaEm) > Date.parse(daqui.atualizadaEm)) {
      porId.set(receita.id, receita);
      atualizadas += 1;
    } else {
      ignoradas += 1;
    }
  }

  return { ok: true, receitas: ordenar([...porId.values()]), importadas, atualizadas, ignoradas };
}

/* ------------------------------------------------------------------ */
/* Sincronização: coleção "minhas-receitas" sem a foto                 */
/* ------------------------------------------------------------------ */

/** Receita própria no formato que pode sair do aparelho: sem foto. */
export type MinhaReceitaSincronizavel = Omit<MinhaReceita, "fotoDataUrl">;

/**
 * Prepara a coleção para a sincronização por código secreto.
 * A foto fica de fora de propósito (teto de 64 KB do pacote inteiro);
 * ela continua guardada neste aparelho e volta na aplicação.
 */
export function paraSincronizacao(
  lista: readonly MinhaReceita[],
): MinhaReceitaSincronizavel[] {
  return sanitizarMinhasReceitas([...lista]).map(({ fotoDataUrl: _foto, ...resto }) => resto);
}

/**
 * Aplica a coleção que veio do servidor: limpa item a item e devolve
 * a foto local de cada receita conhecida, para sincronizar nunca
 * apagar a foto deste aparelho. Receita que só existe no servidor
 * entra sem foto (a foto dela mora no aparelho onde foi cadastrada).
 */
export function daSincronizacao(
  bruto: unknown,
  locaisAtuais: readonly MinhaReceita[],
): MinhaReceita[] {
  const fotoLocal = new Map(
    locaisAtuais
      .filter((item) => item.fotoDataUrl)
      .map((item) => [item.id, item.fotoDataUrl!] as const),
  );
  return sanitizarMinhasReceitas(bruto).map((receita) => {
    const foto = receita.fotoDataUrl ?? fotoLocal.get(receita.id);
    return foto ? { ...receita, fotoDataUrl: foto } : receita;
  });
}

/* ------------------------------------------------------------------ */
/* Foto do aparelho: reduzir antes de guardar                          */
/* ------------------------------------------------------------------ */

export type ResultadoReduzirFotoReceita =
  | { ok: true; fotoDataUrl: string; bytes: number; largura: number; altura: number }
  | { ok: false; mensagem: string };

/**
 * Reduz a foto escolhida no aparelho: lado maior de 800px, JPEG, até
 * caber no teto guardado de 180 KB — tentando qualidade e lado
 * menores antes de desistir. A foto original nunca é guardada nem
 * sai do aparelho. Nunca lança: arquivo ilegível vira mensagem.
 */
export async function reduzirFotoDaReceita(
  arquivo: Blob,
): Promise<ResultadoReduzirFotoReceita> {
  if (arquivo.size > FOTO_ARQUIVO_MAXIMO_BYTES) {
    return { ok: false, mensagem: "Essa foto é grande demais. Escolhe uma foto menor do aparelho." };
  }
  if (arquivo.type && !arquivo.type.startsWith("image/")) {
    return { ok: false, mensagem: "Isso não parece uma foto. Escolhe uma imagem do aparelho." };
  }
  let bitmap: ImageBitmap;
  try {
    bitmap = await decodificarFoto(arquivo);
  } catch {
    return { ok: false, mensagem: "Não deu para abrir essa imagem. Tenta outra foto." };
  }
  try {
    // Da melhor qualidade para a menor; a primeira que couber vence.
    const tentativas = [
      { ladoMaior: FOTO_LADO_MAIOR_PX, qualidade: 0.78 },
      { ladoMaior: FOTO_LADO_MAIOR_PX, qualidade: 0.6 },
      { ladoMaior: 640, qualidade: 0.55 },
      { ladoMaior: 480, qualidade: 0.5 },
    ];
    for (const tentativa of tentativas) {
      const { largura, altura } = calcularDimensoesReduzidas(
        bitmap.width,
        bitmap.height,
        tentativa.ladoMaior,
      );
      const blob = await desenharJpegReceita(bitmap, largura, altura, tentativa.qualidade);
      if (blob.size <= FOTO_TAMANHO_MAXIMO_BYTES) {
        return {
          ok: true,
          fotoDataUrl: `data:image/jpeg;base64,${await blobParaBase64Receita(blob)}`,
          bytes: blob.size,
          largura,
          altura,
        };
      }
    }
    return {
      ok: false,
      mensagem: "A foto ficou grande demais mesmo reduzida. Tenta outra foto, com menos detalhe.",
    };
  } catch {
    return { ok: false, mensagem: "Não deu para preparar essa foto neste navegador. A receita pode ficar sem foto." };
  } finally {
    bitmap.close?.();
  }
}

/** Decodifica respeitando a orientação da foto do celular. */
async function decodificarFoto(arquivo: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(arquivo, { imageOrientation: "from-image" });
  } catch {
    // Navegadores antigos podem recusar a opção de orientação.
    return createImageBitmap(arquivo);
  }
}

/** Desenha o bitmap num canvas do tamanho pedido e exporta JPEG. */
function desenharJpegReceita(
  bitmap: ImageBitmap,
  largura: number,
  altura: number,
  qualidade: number,
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = largura;
  canvas.height = altura;
  const contexto = canvas.getContext("2d");
  if (!contexto) return Promise.reject(new Error("Canvas indisponível neste navegador."));
  contexto.drawImage(bitmap, 0, 0, largura, altura);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Não deu para reduzir a foto."))),
      "image/jpeg",
      qualidade,
    );
  });
}

/** Converte um Blob em base64 puro, em pedaços para não estourar a pilha. */
async function blobParaBase64Receita(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binario = "";
  const tamanhoPedaco = 0x8000;
  for (let i = 0; i < bytes.length; i += tamanhoPedaco) {
    binario += String.fromCharCode(...bytes.subarray(i, i + tamanhoPedaco));
  }
  return btoa(binario);
}
