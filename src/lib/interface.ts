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

/**
 * Normaliza texto para comparar sem acento nem caixa (voz e listas).
 * Hífen e barra viram espaço, igual ao catálogo: "cheiro verde"
 * falado ou digitado casa com o item "Cheiro-verde".
 */
export function normalizarSimples(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[-/]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Busca de ingrediente do jeito que a pessoa digita em pt-BR:
 * - sem acento nem caixa, e hífen não importa ("cheiro verde" acha
 *   "Cheiro-verde", "batata doce" acha "Batata-doce");
 * - cada palavra digitada precisa aparecer no nome ou num sinônimo,
 *   em qualquer ordem ("mussarela queijo" acha "Queijo mussarela");
 * - plural simples não atrapalha ("frangos", "pimentões" e "limões"
 *   acham frango, pimentão e limão).
 * Termo vazio devolve o catálogo inteiro (a tela decide o que mostra).
 */
export function buscarIngredientes<T extends ItemReconhecivel>(
  catalogo: readonly T[],
  termoBruto: string,
): T[] {
  const palavras = normalizarSimples(termoBruto).split(" ").filter(Boolean);
  if (!palavras.length) return [...catalogo];
  // Variantes de uma palavra digitada: ela mesma e o singular simples
  // ("pimentões" -> "pimentão", "frangos" -> "frango", "ovos" -> "ovo").
  const variantes = (palavra: string): string[] => {
    const lista = [palavra];
    if (palavra.endsWith("oes") && palavra.length > 4) lista.push(`${palavra.slice(0, -3)}ao`);
    else if (palavra.endsWith("s") && palavra.length > 3) lista.push(palavra.slice(0, -1));
    return lista;
  };
  return catalogo.filter((item) => {
    const texto = normalizarSimples(`${item.nome} ${(item.sinonimos ?? []).join(" ")}`);
    return palavras.every((palavra) =>
      variantes(palavra).some((variante) => texto.includes(variante)),
    );
  });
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
  catalogo: { id: string; unidade: string; quantidadeExemplo: number }[] = [],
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
  if (!melhor) {
    // Item do catálogo sem receita ainda: usa a unidade realista dele,
    // nunca "porções" genérica.
    const doCatalogo = catalogo.find((i) => i.id === ingredienteId);
    if (doCatalogo) return { unidade: doCatalogo.unidade, exemplo: doCatalogo.quantidadeExemplo };
    return { unidade: "porções", exemplo: 1 };
  }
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
  /**
   * Básicos que a pessoa diz sempre ter em casa (sal, óleo, alho...).
   * Só entram no matching quando ela configura E ativa; sem isso,
   * o começo continua limpo e nada é presumido.
   */
  basicos: string[];
  /** Verdadeiro só quando a pessoa ligou os básicos de propósito. */
  basicosAtivos: boolean;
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
  // Básicos: perfil antigo sem o campo vira lista vazia e desligado —
  // nunca ativa sozinho o que a pessoa não configurou.
  const basicos = Array.isArray(dados.basicos)
    ? [...new Set(dados.basicos.filter((id): id is string => typeof id === "string"))]
    : [];
  const basicosAtivos = dados.basicosAtivos === true && basicos.length > 0;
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
    basicos,
    basicosAtivos,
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
 * O termo mais longo vence: "peito de frango" marca peito, não frango
 * genérico; "carne moída" marca carne moída, não carne qualquer.
 */
export function itensDaFala(frase: string, catalogo: ItemReconhecivel[]): string[] {
  const texto = ` ${normalizarSimples(frase)} `;
  const achados: { id: string; inicio: number; fim: number }[] = [];
  // Plural simples da última palavra: quem fala "frangos, cebolas e
  // pimentões" quer os mesmos itens de "frango, cebola e pimentão".
  const pluralizar = (termo: string): string => {
    const palavras = termo.split(" ");
    const ultima = palavras[palavras.length - 1] ?? "";
    let plural: string;
    if (ultima.endsWith("ao")) plural = `${ultima.slice(0, -2)}oes`;
    else if (ultima.endsWith("m")) plural = `${ultima.slice(0, -1)}ns`;
    else if (/[aeiou]$/.test(ultima)) plural = `${ultima}s`;
    else if (ultima.endsWith("s")) plural = ultima;
    else plural = `${ultima}es`;
    palavras[palavras.length - 1] = plural;
    return palavras.join(" ");
  };
  for (const item of catalogo) {
    const termos = [item.nome, ...(item.sinonimos ?? [])]
      .map((termo) => normalizarSimples(termo).replace(/\s*\(.*\)\s*/g, "").trim())
      .filter((termo) => termo.length >= 3);
    for (const alvo of [...termos, ...termos.map(pluralizar)]) {
      // Palavra inteira: "ovo" não casa dentro de "novo".
      const padrao = new RegExp(`(?<![a-z0-9])${alvo.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z0-9])`);
      const achado = padrao.exec(texto);
      if (achado) {
        achados.push({ id: item.id, inicio: achado.index, fim: achado.index + alvo.length });
      }
    }
  }
  // Mais longo primeiro; trechos sobrepostos do mesmo pedaço da frase
  // ficam com o termo específico e descartam o genérico.
  achados.sort((a, b) => (b.fim - b.inicio) - (a.fim - a.inicio));
  const aceitos: typeof achados = [];
  for (const achado of achados) {
    const sobrepoe = aceitos.some((a) => achado.inicio < a.fim && a.inicio < achado.fim);
    if (!sobrepoe && !aceitos.some((a) => a.id === achado.id)) aceitos.push(achado);
  }
  return aceitos.sort((a, b) => a.inicio - b.inicio).map((a) => a.id);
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

/** Card compartilhável "hoje dá pra fazer X", pronto para a tela e o share. */
export interface CartaoCompartilhavel {
  /** Chamada do card, ex.: "Hoje dá pra fazer Cuscuz com ovo". */
  chamada: string;
  /** Resumo público da receita (tempo, porções, dificuldade, panelas). */
  resumo: string;
  /** Texto que acompanha o link no menu de compartilhar do aparelho. */
  texto: string;
  /** Link direto da receita (#receita=<id>), sem nenhum dado da pessoa. */
  url: string;
}

/**
 * Monta o card compartilhável de uma receita do catálogo.
 *
 * Privacidade por construção: só entram dados públicos da própria
 * receita (título, tempo, porções, dificuldade e panelas) e o link
 * direto dela. Ingredientes marcados, despensa, perfil e qualquer dado
 * pessoal ficam fora — quem recebe o card vê a receita, não a geladeira
 * de quem mandou.
 */
export function cartaoCompartilhavel(receita: Recipe, url: string): CartaoCompartilhavel {
  const chamada = `Hoje dá pra fazer ${receita.titulo}`;
  const resumo = [
    `⏱ ${receita.minutos} min`,
    `🍽 ${receita.porcoes} porç${receita.porcoes > 1 ? "ões" : "ão"}`,
    rotuloDificuldade(receita),
    `🍳 ${rotuloPanelas(receita)}`,
  ].join(" · ");
  return {
    chamada,
    resumo,
    texto: `${chamada} 🍳\n${resumo}\nReceita no Dá pra Fazer — com o que você já tem em casa:`,
    url,
  };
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
 * Básicos sugeridos para "sempre tenho em casa": só sugestão de tela.
 * Nada disso entra no matching sem a pessoa marcar, consentir e ativar.
 */
export const BASICOS_SUGERIDOS = [
  "sal", "azeite-oleo", "alho", "cebola", "acucar", "farinha-trigo",
  "farinha-mandioca", "arroz", "cafe", "pimenta-reino", "colorau",
  "vinagre", "fermento", "molho-tomate",
] as const;

/**
 * Ids dos básicos que podem entrar no matching agora: só com perfil
 * consentido, lista configurada e ativação ligada pela pessoa.
 * Qualquer outro caso devolve lista vazia (começo limpo).
 */
export function basicosParaMatching(perfil: Perfil | undefined): string[] {
  if (!perfil || !perfil.basicosAtivos) return [];
  return [...perfil.basicos];
}

/** Registro do histórico "fiz essa": receita e data da última vez. */
export interface RegistroFeita {
  receitaId: string;
  /** Data/hora em ISO de quando a pessoa marcou como feita. */
  feitaEm: string;
}

/**
 * Valida o histórico salvo: só registros com id conhecido e data válida,
 * um por receita (o mais recente), do mais novo para o mais antigo.
 */
export function sanitizarHistorico(
  bruto: unknown,
  idsValidos: Set<string>,
): RegistroFeita[] {
  if (!Array.isArray(bruto)) return [];
  const porReceita = new Map<string, RegistroFeita>();
  for (const item of bruto) {
    if (!item || typeof item !== "object") continue;
    const dados = item as Record<string, unknown>;
    if (typeof dados.receitaId !== "string" || !idsValidos.has(dados.receitaId)) continue;
    if (typeof dados.feitaEm !== "string" || Number.isNaN(Date.parse(dados.feitaEm))) continue;
    const atual = porReceita.get(dados.receitaId);
    if (!atual || dados.feitaEm > atual.feitaEm) {
      porReceita.set(dados.receitaId, { receitaId: dados.receitaId, feitaEm: dados.feitaEm });
    }
  }
  return [...porReceita.values()].sort((a, b) => b.feitaEm.localeCompare(a.feitaEm));
}

/** Marca (ou atualiza) uma receita como feita, no topo do histórico. */
export function registrarFeita(
  historico: RegistroFeita[],
  receitaId: string,
  agoraIso: string,
): RegistroFeita[] {
  return [
    { receitaId, feitaEm: agoraIso },
    ...historico.filter((r) => r.receitaId !== receitaId),
  ];
}

/** Desfaz/exclui um registro do histórico, sem tocar nos outros. */
export function removerFeita(
  historico: RegistroFeita[],
  receitaId: string,
): RegistroFeita[] {
  return historico.filter((r) => r.receitaId !== receitaId);
}

/** Data da última vez que a receita foi feita, se já foi. */
export function feitaEm(
  historico: RegistroFeita[],
  receitaId: string,
): string | undefined {
  return historico.find((r) => r.receitaId === receitaId)?.feitaEm;
}

/** Item da lista de compras, com estado de comprado. */
export interface ItemLista {
  texto: string;
  comprado: boolean;
}

/**
 * Migra a lista antiga (só textos) para itens com estado de comprado,
 * sem perder nada. Formato estranho vira lista vazia, nunca quebra.
 */
export function migrarLista(bruto: unknown): ItemLista[] {
  if (!Array.isArray(bruto)) return [];
  const itens: ItemLista[] = [];
  for (const item of bruto) {
    if (typeof item === "string" && item.trim()) {
      itens.push({ texto: item, comprado: false });
    } else if (item && typeof item === "object") {
      const dados = item as Record<string, unknown>;
      if (typeof dados.texto === "string" && dados.texto.trim()) {
        itens.push({ texto: dados.texto, comprado: dados.comprado === true });
      }
    }
  }
  return itens;
}

/**
 * Texto da lista para WhatsApp/copiar: só o que ainda falta comprar.
 * Item já comprado não volta para a mensagem de ninguém.
 */
export function textoListaParaEnviar(itens: ItemLista[]): string {
  return itens
    .filter((item) => !item.comprado)
    .map((item) => `• ${item.texto}`)
    .join("\n");
}

/** Remove só os itens marcados como comprados, mantendo os pendentes. */
export function limparComprados(itens: ItemLista[]): ItemLista[] {
  return itens.filter((item) => !item.comprado);
}

/**
 * Cronômetro guiado da validação com pessoas. Guarda o acumulado e o
 * instante em que foi iniciado; pausar congela, retomar continua de
 * onde parou. O tempo final preenche a sessão automaticamente.
 */
export interface Cronometro {
  acumuladoMs: number;
  /** Instante (Date.now) do início atual, ou null quando pausado. */
  iniciadoEm: number | null;
}

/** Cronômetro zerado e parado. */
export function cronometroZerado(): Cronometro {
  return { acumuladoMs: 0, iniciadoEm: null };
}

/** Inicia ou retoma a contagem a partir do acumulado. */
export function iniciarCronometro(cronometro: Cronometro, agora: number): Cronometro {
  if (cronometro.iniciadoEm !== null) return cronometro;
  return { acumuladoMs: cronometro.acumuladoMs, iniciadoEm: agora };
}

/** Pausa a contagem, somando o trecho atual ao acumulado. */
export function pausarCronometro(cronometro: Cronometro, agora: number): Cronometro {
  if (cronometro.iniciadoEm === null) return cronometro;
  return {
    acumuladoMs: cronometro.acumuladoMs + Math.max(0, agora - cronometro.iniciadoEm),
    iniciadoEm: null,
  };
}

/** Tempo decorrido total até o instante dado, rodando ou pausado. */
export function decorridoCronometro(cronometro: Cronometro, agora: number): number {
  const trecho = cronometro.iniciadoEm === null
    ? 0
    : Math.max(0, agora - cronometro.iniciadoEm);
  return cronometro.acumuladoMs + trecho;
}

/** Segundos inteiros do cronômetro, para preencher o campo da sessão. */
export function segundosCronometro(cronometro: Cronometro, agora: number): number {
  return Math.round(decorridoCronometro(cronometro, agora) / 1000);
}

/** Relógio legível do cronômetro: 0:42, 12:05 ou 1:02:03. */
export function formatarCronometro(ms: number): string {
  const totalSegundos = Math.floor(Math.max(0, ms) / 1000);
  const horas = Math.floor(totalSegundos / 3600);
  const minutos = Math.floor((totalSegundos % 3600) / 60);
  const segundos = totalSegundos % 60;
  const mm = horas ? String(minutos).padStart(2, "0") : String(minutos);
  const ss = String(segundos).padStart(2, "0");
  return horas ? `${horas}:${mm}:${ss}` : `${mm}:${ss}`;
}

/**
 * Pacote de exportação dos dados da pessoa (LGPD: acesso e portabilidade).
 * Só inclui o que está neste navegador; perfil só entra se existir.
 */
export function pacoteExportacao(dados: {
  perfil?: Perfil | undefined;
  favoritas: string[];
  lista: (string | ItemLista)[];
  historico?: RegistroFeita[] | undefined;
  semana: Semana;
  preferencias: Preferencias;
  validacoes: SessaoValidacao[];
  /** Receitas cadastradas pela pessoa, foto incluída (arquivo dela). */
  minhasReceitas?: unknown[] | undefined;
  exportadoEm: string;
}): Record<string, unknown> {
  return {
    aplicativo: "Dá pra Fazer",
    exportadoEm: dados.exportadoEm,
    ondeEstava: "Somente neste navegador (localStorage), sem conta e sem servidor.",
    perfil: dados.perfil ?? null,
    favoritas: dados.favoritas,
    historicoFizEssa: dados.historico ?? [],
    listaDeCompras: dados.lista,
    cardapioDaSemana: dados.semana,
    preferencias: dados.preferencias,
    minhasReceitas: dados.minhasReceitas ?? [],
    sessoesDeTeste: dados.validacoes,
  };
}
