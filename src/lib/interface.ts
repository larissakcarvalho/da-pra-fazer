/**
 * Lógica pura da interface do Dá pra Fazer.
 *
 * Fica separada da tela para poder ser testada sem navegador: perfil
 * opcional com consentimento, cardápio da semana, quantidades com
 * unidade, porções, comandos de voz, link por receita e exportações.
 * Nada aqui salva sozinho: quem decide gravar é a interface, e o perfil
 * só existe depois do consentimento explícito da pessoa.
 */
import type { Diet, Recipe, Restriction } from "../types.js";

/** Dias do cardápio, de segunda a domingo. */
export const DIAS_SEMANA = [
  "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo",
] as const;

/** Texto curto e honesto sobre como calorias/proteína são estimadas. */
export const METODO_ESTIMATIVA =
  "Estimativa por porção: soma aproximada dos ingredientes da receita, " +
  "com valores típicos de tabela nutricional. Varia com marcas, cortes, " +
  "quantidade de óleo e ponto de cozimento — é uma referência para " +
  "comparar receitas, não é prescrição de dieta.";

/** Rótulo legível da dificuldade real gravada na receita. */
export function rotuloDificuldade(receita: Recipe): string {
  return receita.dificuldade === "facil" ? "Fácil" : "Média";
}

/** Rótulo de panelas usando o dado real da receita (receita.panelas). */
export function rotuloPanelas(receita: Recipe): string {
  return receita.panelas <= 1 ? "Uma panela" : `${receita.panelas} panelas`;
}

/** Normaliza texto para comparar sem acento nem caixa (voz e listas). */
export function normalizarSimples(texto: string): string {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

/** Formata número em pt-BR sem zeros à toa (1,5 em vez de 1.500). */
export function formatarNumero(valor: number): string {
  const arredondado = Math.round(valor * 100) / 100;
  return arredondado.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

/**
 * Escala a quantidade de um ingrediente para outro número de porções.
 * Arredonda de forma prática: gramas/ml de 5 em 5, o resto em quartos.
 */
export function escalarQuantidade(
  quantidade: number,
  porcoesBase: number,
  porcoesAlvo: number,
  unidade: string,
): number {
  const bruto = (quantidade * porcoesAlvo) / Math.max(1, porcoesBase);
  if (["g", "ml"].includes(unidade)) return Math.max(5, Math.round(bruto / 5) * 5);
  return Math.max(0.25, Math.round(bruto * 4) / 4);
}

/**
 * Unidade esperada de um ingrediente: a mais usada nas receitas que o
 * pedem, com uma quantidade típica de exemplo. Assim o campo de
 * quantidade mostra "em g — ex.: 400" em vez de um número solto.
 */
export function unidadeEsperada(
  ingredienteId: string,
  receitas: Recipe[],
): { unidade: string; exemplo: number } {
  const contagem = new Map<string, { vezes: number; quantidades: number[] }>();
  for (const receita of receitas) {
    for (const item of receita.ingredientes) {
      if (item.ingredienteId !== ingredienteId) continue;
      const atual = contagem.get(item.unidade) ?? { vezes: 0, quantidades: [] };
      atual.vezes += 1;
      atual.quantidades.push(item.quantidade);
      contagem.set(item.unidade, atual);
    }
  }
  let melhor: { unidade: string; vezes: number; quantidades: number[] } | undefined;
  for (const [unidade, dados] of contagem) {
    if (!melhor || dados.vezes > melhor.vezes) melhor = { unidade, ...dados };
  }
  if (!melhor) return { unidade: "porções", exemplo: 1 };
  const ordenadas = [...melhor.quantidades].sort((a, b) => a - b);
  const exemplo = ordenadas[Math.floor(ordenadas.length / 2)] ?? 1;
  return { unidade: melhor.unidade, exemplo };
}

/** Perfil opcional: só existe com consentimento e só neste navegador. */
export interface Perfil {
  /** Momento do consentimento explícito (ISO). Sem ele, não há perfil. */
  consentimentoEm: string;
  /** Ingredientes que a pessoa costuma ter (ids do catálogo). */
  despensa: string[];
  dieta?: Diet | undefined;
  restricoes: Restriction[];
  metaProteinaGramas?: number | undefined;
}

const DIETAS: Diet[] = ["vegetariano", "vegano", "pescetariano"];
const RESTRICOES: Restriction[] = [
  "sem-gluten", "sem-leite", "sem-lactose", "sem-ovo", "sem-acucar",
];

/**
 * Valida o que veio do localStorage antes de usar como perfil.
 * Sem consentimento registrado, devolve undefined: nada é aproveitado.
 */
export function sanitizarPerfil(bruto: unknown): Perfil | undefined {
  if (!bruto || typeof bruto !== "object") return undefined;
  const dados = bruto as Record<string, unknown>;
  if (typeof dados.consentimentoEm !== "string" || !dados.consentimentoEm) return undefined;
  const despensa = Array.isArray(dados.despensa)
    ? [...new Set(dados.despensa.filter((id): id is string => typeof id === "string"))]
    : [];
  const restricoes = Array.isArray(dados.restricoes)
    ? dados.restricoes.filter((r): r is Restriction =>
        typeof r === "string" && RESTRICOES.includes(r as Restriction))
    : [];
  const dieta = typeof dados.dieta === "string" && DIETAS.includes(dados.dieta as Diet)
    ? (dados.dieta as Diet)
    : undefined;
  const meta = typeof dados.metaProteinaGramas === "number" && dados.metaProteinaGramas > 0
    ? dados.metaProteinaGramas
    : undefined;
  return {
    consentimentoEm: dados.consentimentoEm,
    despensa,
    restricoes,
    ...(dieta ? { dieta } : {}),
    ...(meta ? { metaProteinaGramas: meta } : {}),
  };
}

/** Preferências de acessibilidade persistidas neste navegador. */
export interface Preferencias {
  fonteGrande: boolean;
  altoContraste: boolean;
}

/** Valida as preferências salvas; qualquer formato estranho vira padrão. */
export function sanitizarPreferencias(bruto: unknown): Preferencias {
  const dados = (bruto && typeof bruto === "object" ? bruto : {}) as Record<string, unknown>;
  return {
    fonteGrande: dados.fonteGrande === true,
    altoContraste: dados.altoContraste === true,
  };
}

/**
 * Cardápio da semana no formato atual (versão 2): 7 posições seg–dom,
 * cada uma com o id da receita ou null quando o dia está livre.
 */
export interface Semana {
  versao: 2;
  dias: (string | null)[];
}

/**
 * Migra o formato antigo de dpf-semana (lista simples de ids) para o
 * formato atual sem perder o que já estava salvo. Ids desconhecidos ou
 * repetidos viram dia livre, nunca quebram a tela.
 */
export function migrarSemana(bruto: unknown, idsValidos: Set<string>): Semana {
  const dias: (string | null)[] = Array.from({ length: 7 }, () => null);
  const usados = new Set<string>();
  const preencher = (ids: unknown[]) => {
    ids.slice(0, 7).forEach((id, indice) => {
      if (typeof id === "string" && idsValidos.has(id) && !usados.has(id)) {
        dias[indice] = id;
        usados.add(id);
      }
    });
  };
  if (Array.isArray(bruto)) preencher(bruto);
  else if (bruto && typeof bruto === "object") {
    const dados = bruto as Record<string, unknown>;
    if (Array.isArray(dados.dias)) preencher(dados.dias);
  }
  return { versao: 2, dias };
}

/** Receitas candidatas ao cardápio: almoço ou janta, respeitando o perfil. */
function candidatasSemana(receitas: Recipe[], aceita: (r: Recipe) => boolean): Recipe[] {
  const principais = receitas.filter(
    (r) => (r.refeicoes.includes("almoco") || r.refeicoes.includes("janta")) && aceita(r),
  );
  return principais.length >= 7 ? principais : receitas.filter(aceita);
}

/**
 * Gera a semana com variedade: evita repetir receita, ingrediente
 * principal e culinária em dias seguidos sempre que a base permite.
 * A semente muda o ponto de partida, para "refazer" trazer outra semana.
 */
export function gerarSemana(
  receitas: Recipe[],
  opcoes: { semente?: number; aceita?: (r: Recipe) => boolean } = {},
): Semana {
  const aceita = opcoes.aceita ?? (() => true);
  const base = candidatasSemana(receitas, aceita);
  const dias: (string | null)[] = Array.from({ length: 7 }, () => null);
  if (!base.length) return { versao: 2, dias };
  const inicio = Math.abs(opcoes.semente ?? 0) % base.length;
  const girada = [...base.slice(inicio), ...base.slice(0, inicio)];
  const usadas = new Set<string>();
  let anterior: Recipe | undefined;
  for (let dia = 0; dia < 7; dia += 1) {
    // Pontua cada candidata: repetir receita é o pior, depois repetir
    // principal ou culinária do dia anterior. Menor pontuação vence.
    let escolhida: Recipe | undefined;
    let melhorPontos = Number.POSITIVE_INFINITY;
    for (const candidata of girada) {
      let pontos = 0;
      if (usadas.has(candidata.id)) pontos += 100;
      if (anterior && candidata.principalId === anterior.principalId) pontos += 10;
      if (anterior && candidata.culinaria === anterior.culinaria) pontos += 4;
      if (pontos < melhorPontos) { melhorPontos = pontos; escolhida = candidata; }
      if (pontos === 0) break;
    }
    if (!escolhida) break;
    dias[dia] = escolhida.id;
    usadas.add(escolhida.id);
    anterior = escolhida;
  }
  return { versao: 2, dias };
}

/**
 * Alternativas para trocar a receita de um dia: fora da semana atual e
 * combinando com os vizinhos (sem repetir principal/culinária deles).
 */
export function alternativasDoDia(
  receitas: Recipe[],
  semana: Semana,
  dia: number,
  opcoes: { limite?: number; aceita?: (r: Recipe) => boolean } = {},
): Recipe[] {
  const aceita = opcoes.aceita ?? (() => true);
  const porId = new Map(receitas.map((r) => [r.id, r]));
  const naSemana = new Set(semana.dias.filter((id): id is string => Boolean(id)));
  const vizinhos = [semana.dias[dia - 1], semana.dias[dia + 1]]
    .map((id) => (id ? porId.get(id) : undefined))
    .filter((r): r is Recipe => Boolean(r));
  return candidatasSemana(receitas, aceita)
    .filter((r) => !naSemana.has(r.id))
    .map((r) => ({
      receita: r,
      pontos: vizinhos.reduce((soma, vizinho) =>
        soma
        + (r.principalId === vizinho.principalId ? 10 : 0)
        + (r.culinaria === vizinho.culinaria ? 4 : 0), 0),
    }))
    .sort((a, b) => a.pontos - b.pontos || a.receita.minutos - b.receita.minutos)
    .slice(0, opcoes.limite ?? 4)
    .map(({ receita }) => receita);
}

/**
 * Ingredientes da semana agregados para a lista de compras: soma as
 * quantidades do mesmo ingrediente na mesma unidade e não repete o que
 * já está na lista (comparando pelo nome, sem acento nem caixa).
 */
export function listaDaSemana(
  receitasDaSemana: Recipe[],
  nomeIngrediente: (id: string) => string,
  listaAtual: string[],
): string[] {
  const somas = new Map<string, { nome: string; quantidade: number; unidade: string }>();
  for (const receita of receitasDaSemana) {
    for (const item of receita.ingredientes) {
      const chave = `${item.ingredienteId}|${item.unidade}`;
      const atual = somas.get(chave)
        ?? { nome: nomeIngrediente(item.ingredienteId), quantidade: 0, unidade: item.unidade };
      atual.quantidade += item.quantidade;
      somas.set(chave, atual);
    }
  }
  const jaNaLista = listaAtual.map(normalizarSimples);
  return [...somas.values()]
    .filter(({ nome }) => {
      const alvo = normalizarSimples(nome);
      return !jaNaLista.some((item) => item === alvo || item.startsWith(`${alvo} `) || item.startsWith(`${alvo} —`));
    })
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))
    .map(({ nome, quantidade, unidade }) =>
      `${nome} — ${formatarNumero(Math.round(quantidade * 100) / 100)} ${unidade} (semana)`);
}

/** Comandos de voz do modo cozinhar, reconhecidos sem acento nem caixa. */
export type ComandoVoz = "proximo" | "anterior" | "repetir" | "parar";

/** Interpreta a frase ouvida como comando do modo cozinhar, se for um. */
export function interpretarComandoVoz(frase: string): ComandoVoz | undefined {
  const texto = ` ${normalizarSimples(frase)} `;
  if (/\b(parar|para|encerrar|sair)\b/.test(texto)) return "parar";
  if (/\b(proximo|proxima|avancar|avanca|continuar|continua)\b/.test(texto)) return "proximo";
  if (/\b(anterior|voltar|volta)\b/.test(texto)) return "anterior";
  if (/\b(repetir|repete|de novo|outra vez)\b/.test(texto)) return "repetir";
  return undefined;
}

/** Ingrediente reconhecível pela voz: nome e sinônimos do catálogo. */
export interface ItemReconhecivel {
  id: string;
  nome: string;
  sinonimos?: string[] | undefined;
}

/**
 * Itens entendidos numa frase falada. Só reconhece nome/sinônimo inteiro
 * do catálogo; a tela mostra a lista e a pessoa confirma antes de marcar.
 */
export function itensDaFala(frase: string, catalogo: ItemReconhecivel[]): string[] {
  const texto = ` ${normalizarSimples(frase)} `;
  return catalogo
    .filter((item) => [item.nome, ...(item.sinonimos ?? [])].some((termo) => {
      const alvo = normalizarSimples(termo).replace(/\s*\(.*\)\s*/g, "").trim();
      return alvo.length >= 3 && texto.includes(alvo);
    }))
    .map((item) => item.id);
}

/** Hash de compartilhamento de uma receita: #receita=<id>. */
export function hashDaReceita(id: string): string {
  return `#receita=${encodeURIComponent(id)}`;
}

/** Id da receita apontada pelo hash da URL, se houver um válido. */
export function idDaHash(hash: string): string | undefined {
  const achado = /^#receita=([^&]+)$/.exec(hash.trim());
  if (!achado) return undefined;
  try { return decodeURIComponent(achado[1]!); } catch { return undefined; }
}

/** Sessão do teste de validação registrada neste aparelho. */
export interface SessaoValidacao {
  tempo?: string | undefined;
  travou?: string | undefined;
  nota?: string | undefined;
  quando?: string | undefined;
}

/** Texto legível das sessões de teste, para copiar/baixar/compartilhar. */
export function textoValidacoes(sessoes: SessaoValidacao[]): string {
  if (!sessoes.length) return "Dá pra Fazer — teste de validação: nenhuma sessão registrada ainda.";
  const linhas = [`Dá pra Fazer — teste de validação (${sessoes.length} sessão(ões))`, ""];
  sessoes.forEach((sessao, indice) => {
    linhas.push(`Sessão ${indice + 1}${sessao.quando ? ` — ${sessao.quando}` : ""}`);
    if (sessao.tempo) linhas.push(`  Tempo: ${sessao.tempo} segundos`);
    if (sessao.nota) linhas.push(`  Nota: ${sessao.nota} de 5`);
    if (sessao.travou) linhas.push(`  Onde travou: ${sessao.travou}`);
    linhas.push("");
  });
  return linhas.join("\n").trimEnd();
}

/**
 * Pacote de exportação dos dados da pessoa (LGPD: acesso e portabilidade).
 * Só inclui o que está neste navegador; perfil só entra se existir.
 */
export function pacoteExportacao(dados: {
  perfil?: Perfil | undefined;
  favoritas: string[];
  lista: string[];
  semana: Semana;
  preferencias: Preferencias;
  validacoes: SessaoValidacao[];
  exportadoEm: string;
}): Record<string, unknown> {
  return {
    aplicativo: "Dá pra Fazer",
    exportadoEm: dados.exportadoEm,
    ondeEstava: "Somente neste navegador (localStorage), sem conta e sem servidor.",
    perfil: dados.perfil ?? null,
    favoritas: dados.favoritas,
    listaDeCompras: dados.lista,
    cardapioDaSemana: dados.semana,
    preferencias: dados.preferencias,
    sessoesDeTeste: dados.validacoes,
  };
}
