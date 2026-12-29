/**
 * Importar receita por link, para uso pessoal.
 *
 * A pessoa cola o link de uma receita de outro site; o servidor busca a
 * página (api/importar-receita.mjs, com proteção contra SSRF) e devolve o
 * HTML; a extração acontece aqui, no aparelho: primeiro o JSON-LD
 * schema.org/Recipe que a maioria dos sites de receita publica, depois
 * uma leitura heurística dos títulos e listas da página. Se o site
 * bloquear a leitura, a alternativa honesta é colar o texto da receita
 * na mão — {@link extrairReceitaDoTexto} cuida disso.
 *
 * Uso pessoal, sem exceção: a receita importada fica só neste aparelho
 * (localStorage, chave própria {@link CHAVE_RECEITAS_IMPORTADAS}), não
 * entra no catálogo público do app, não é republicada e não entra nas
 * coleções de sincronização. O aviso {@link AVISO_USO_PESSOAL} vai na
 * tela junto do formulário e de cada receita importada.
 *
 * Matching pessoal: {@link combinarReceitasImportadas} cruza os
 * ingredientes reconhecidos no catálogo com o que a pessoa marcou, nas
 * mesmas camadas do catálogo público. Receita importada não vira um
 * `Recipe` do catálogo de propósito: ela não tem calorias, refeição nem
 * panelas conhecidos, e inventar esses campos para caber no tipo seria
 * mostrar número falso no card. Ingrediente que não casa com o catálogo
 * nunca é fingido de presente: ele segura a receita fora do "agora" e
 * aparece nomeado para a pessoa conferir.
 */
import { INGREDIENTES, INGREDIENTE_POR_ID, normalizarTexto } from "../data/ingredients.js";
import { BASICOS_COZINHA } from "./matching.js";
import type { Diet, Ingredient, MatchLayer, Restriction } from "../types.js";

/** Chave própria no localStorage: coleção pessoal, fora da sincronização. */
export const CHAVE_RECEITAS_IMPORTADAS = "dpf-receitas-importadas";

/** Rota do servidor que busca a página com proteção SSRF. */
export const ROTA_IMPORTAR_RECEITA = "/api/importar-receita";

/** Teto da coleção pessoal, para o localStorage não estourar em silêncio. */
export const LIMITE_RECEITAS_IMPORTADAS = 100;

/** Aviso de uso pessoal, para mostrar no formulário e em cada receita. */
export const AVISO_USO_PESSOAL =
  "Receita importada é só para o seu uso pessoal: ela fica guardada " +
  "neste aparelho, não entra no catálogo do Dá pra Fazer e não é " +
  "republicada. O conteúdo continua sendo do site de origem.";

/** De onde a receita foi lida. */
export type OrigemImportacao = "json-ld" | "pagina" | "texto-colado";

/** Um ingrediente como veio da receita, com o casamento no catálogo. */
export interface IngredienteImportado {
  /** Texto original da receita (ex.: "2 xícaras de farinha de trigo"). */
  texto: string;
  /**
   * Id no catálogo de ingredientes, quando o texto casa com um item
   * conhecido. Ausente = não reconhecido; nunca é chute.
   */
  ingredienteId?: string;
}

/** Receita extraída, ainda sem id nem data (isso nasce ao salvar). */
export interface ReceitaExtraida {
  titulo: string;
  /** Link de origem, quando veio de um link. */
  fonteUrl?: string;
  /** Nome do site/autor, quando a página informa. */
  fonteNome?: string;
  /** Foto da receita no site de origem, quando informada. */
  imagemUrl?: string;
  /** Tempo total em minutos, só quando a página informa. */
  minutos?: number;
  /** Porções, só quando a página informa. */
  porcoes?: number;
  ingredientes: IngredienteImportado[];
  passos: string[];
  origem: OrigemImportacao;
}

/** Receita importada guardada na coleção pessoal do aparelho. */
export interface ReceitaImportada extends ReceitaExtraida {
  /** Id local, sempre começando com "importada-". */
  id: string;
  /** Quando foi importada neste aparelho (ISO). */
  importadaEm: string;
}

/** Por que uma importação não deu certo, para a tela reagir sem adivinhar. */
export type CodigoErroImportacao =
  | "link-invalido"
  | "site-bloqueou"
  | "sem-receita"
  | "indisponivel"
  | "colecao-cheia"
  | "armazenamento";

/** Resultado de importar (por link ou por texto colado) já salvando. */
export type ResultadoImportacao =
  | { ok: true; receita: ReceitaImportada; jaExistia: boolean }
  | {
      ok: false;
      codigo: CodigoErroImportacao;
      mensagem: string;
      /** Verdadeiro quando colar o texto na mão é a saída oferecida. */
      permiteColarTexto: boolean;
    };

/** Resultado só da extração, sem salvar. */
export type ResultadoExtracao =
  | { ok: true; receita: ReceitaExtraida }
  | { ok: false; codigo: "sem-receita"; mensagem: string };

const MENSAGEM_SEM_RECEITA =
  "Não encontrei uma receita legível aí. Confere o link ou cola o texto " +
  "da receita (título, ingredientes e modo de preparo) aqui embaixo.";

/** Armazenamento mínimo de que este módulo precisa (localStorage serve). */
export interface ArmazenamentoImportadas {
  getItem(chave: string): string | null;
  setItem(chave: string, valor: string): void;
  removeItem(chave: string): void;
}

/* ------------------------------------------------------------------ */
/* Texto: entidades, limpeza e limites                                 */
/* ------------------------------------------------------------------ */

/** Teto de itens guardados por receita, contra página gigante ou lixo. */
const MAX_INGREDIENTES = 60;
const MAX_PASSOS = 60;

/** Decodifica as entidades HTML comuns (nomeadas e numéricas). */
export function decodificarEntidades(texto: string): string {
  const nomeadas: Record<string, string> = {
    amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
    aacute: "á", agrave: "à", acirc: "â", atilde: "ã", eacute: "é",
    ecirc: "ê", iacute: "í", oacute: "ó", ocirc: "ô", otilde: "õ",
    uacute: "ú", ccedil: "ç", Aacute: "Á", Agrave: "À", Acirc: "Â",
    Atilde: "Ã", Eacute: "É", Ecirc: "Ê", Iacute: "Í", Oacute: "Ó",
    Ocirc: "Ô", Otilde: "Õ", Uacute: "Ú", Ccedil: "Ç", deg: "°",
    frac12: "½", frac14: "¼", frac34: "¾", hellip: "…", mdash: "—",
    ndash: "–", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”",
  };
  return texto.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (inteiro, corpo: string) => {
    if (corpo.startsWith("#x") || corpo.startsWith("#X")) {
      const codigo = Number.parseInt(corpo.slice(2), 16);
      return Number.isFinite(codigo) ? String.fromCodePoint(codigo) : inteiro;
    }
    if (corpo.startsWith("#")) {
      const codigo = Number.parseInt(corpo.slice(1), 10);
      return Number.isFinite(codigo) ? String.fromCodePoint(codigo) : inteiro;
    }
    return nomeadas[corpo] ?? inteiro;
  });
}

/** Limpa um texto vindo da página: entidades, espaços e marcador inicial. */
function limparTexto(bruto: string, maximo = 1000): string {
  return decodificarEntidades(bruto)
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^[•·\-–—*]\s*/, "")
    .slice(0, maximo)
    .trim();
}

/** Texto visível de um trecho de HTML, sem executar nem inserir nada. */
function textoDoTrecho(html: string): string {
  return limparTexto(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<\/(p|li|div|h[1-6]|tr)>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  );
}

/** Limpa uma lista de textos, tira vazios e duplicados seguidos. */
function limparLista(itens: string[], maximoItens: number, maximoTexto: number): string[] {
  const saida: string[] = [];
  for (const item of itens) {
    const limpo = limparTexto(item, maximoTexto);
    if (!limpo || saida[saida.length - 1] === limpo) continue;
    saida.push(limpo);
    if (saida.length >= maximoItens) break;
  }
  return saida;
}

/* ------------------------------------------------------------------ */
/* Casamento de ingredientes com o catálogo                            */
/* ------------------------------------------------------------------ */

/**
 * Apelidos comuns em receita que o catálogo não traz como sinônimo.
 * Só entra apelido sem ambiguidade: "farinha" sozinha e "queijo"
 * sozinho ficam de fora, porque podem ser vários itens do catálogo.
 */
const APELIDOS_EXTRAS: Record<string, string[]> = {
  "azeite-oleo": ["oleo de soja", "oleo de girassol", "oleo de canola", "oleo vegetal"],
  carne: ["carne bovina", "carne de boi", "carne vermelha"],
  frango: ["carne de frango"],
  "farinha-trigo": ["farinha branca"],
  acucar: ["acucar mascavo", "acucar demerara", "acucar refinado"],
  ovo: ["clara de ovo", "gema de ovo", "gemas", "claras"],
  leite: ["leite integral", "leite desnatado"],
  manteiga: ["manteiga sem sal"],
  "queijo-mussarela": ["queijo mucarela", "mucarela"],
  macarrao: ["massa de macarrao", "macarrao espaguete"],
};

/** Normaliza para comparar: sem acento, minúsculas, só letras e espaços. */
function normalizarParaComparar(texto: string): string {
  return normalizarTexto(texto)
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Plural simples da última palavra ("cebola" -> "cebolas", "pao" -> "paes"). */
function pluralizar(termo: string): string {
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
}

/**
 * Termos de busca de um item do catálogo: nome (sem o parêntese e com
 * as alternativas separadas por "/" virando termos próprios), sinônimos
 * e apelidos extras, cada um também no plural.
 */
function termosDoItem(item: Ingredient): string[] {
  const brutos = [
    item.nome.replace(/\([^)]*\)/g, " "),
    ...item.nome.replace(/\([^)]*\)/g, " ").split("/"),
    ...item.sinonimos,
    ...(APELIDOS_EXTRAS[item.id] ?? []),
  ];
  const termos = new Set<string>();
  for (const bruto of brutos) {
    const termo = normalizarParaComparar(bruto);
    // Termo curto demais casa com qualquer coisa ("de", "ou").
    if (termo.length < 3) continue;
    termos.add(termo);
    termos.add(pluralizar(termo));
    // "batata doce" -> "batatas doces": plural nas duas pontas.
    const palavras = termo.split(" ");
    if (palavras.length > 1) {
      termos.add(pluralizar(`${pluralizar(palavras[0] ?? "")} ${palavras.slice(1).join(" ")}`));
    }
  }
  return [...termos];
}

/** Índice termo -> id, montado uma vez a partir do catálogo dado. */
function montarIndice(catalogo: readonly Ingredient[]): { termo: string; id: string }[] {
  const indice: { termo: string; id: string }[] = [];
  for (const item of catalogo) {
    for (const termo of termosDoItem(item)) indice.push({ termo, id: item.id });
  }
  // Termo mais longo primeiro: "leite de coco" vence "leite",
  // "peito de frango" vence "frango", "carne moida" vence "carne".
  return indice.sort((a, b) => b.termo.length - a.termo.length);
}

let indicePadrao: { termo: string; id: string }[] | undefined;

/**
 * Casa o texto de um ingrediente da receita com o catálogo.
 * Devolve o id do item ou `undefined` quando nada casa com segurança —
 * ingrediente não reconhecido continua visível pelo texto original,
 * nunca vira um item inventado.
 */
export function mapearIngredienteParaCatalogo(
  texto: string,
  catalogo: readonly Ingredient[] = INGREDIENTES,
): string | undefined {
  const alvo = ` ${normalizarParaComparar(texto)} `;
  if (alvo.trim().length < 3) return undefined;
  const indice =
    catalogo === INGREDIENTES
      ? (indicePadrao ??= montarIndice(catalogo))
      : montarIndice(catalogo);
  let melhor: { id: string; tamanho: number; posicao: number } | undefined;
  for (const { termo, id } of indice) {
    // Índice ordenado por tamanho: termo menor que o melhor não ganha.
    if (melhor && termo.length < melhor.tamanho) break;
    let posicao = alvo.indexOf(` ${termo} `);
    // "sem lactose", "sem gluten": o termo negado não é ingrediente.
    while (posicao >= 0 && alvo.slice(Math.max(0, posicao - 4), posicao + 1).endsWith("sem ")) {
      posicao = alvo.indexOf(` ${termo} `, posicao + 1);
    }
    if (posicao < 0) continue;
    if (
      !melhor ||
      termo.length > melhor.tamanho ||
      (termo.length === melhor.tamanho && posicao < melhor.posicao)
    ) {
      melhor = { id, tamanho: termo.length, posicao };
    }
  }
  return melhor?.id;
}

/** Casa uma lista de textos de ingredientes, preservando o original. */
export function mapearIngredientes(
  textos: string[],
  catalogo: readonly Ingredient[] = INGREDIENTES,
): IngredienteImportado[] {
  return textos.map((texto) => {
    const ingredienteId = mapearIngredienteParaCatalogo(texto, catalogo);
    return ingredienteId ? { texto, ingredienteId } : { texto };
  });
}

/* ------------------------------------------------------------------ */
/* Extração: JSON-LD schema.org/Recipe                                 */
/* ------------------------------------------------------------------ */

type Registro = Record<string, unknown>;

function ehRegistro(valor: unknown): valor is Registro {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

/** Um nó é receita quando o @type diz Recipe (sozinho ou em lista). */
function ehNoReceita(no: Registro): boolean {
  const tipo = no["@type"];
  const tipos = Array.isArray(tipo) ? tipo : [tipo];
  return tipos.some(
    (item) =>
      typeof item === "string" &&
      (item === "Recipe" || item.endsWith("/Recipe") || item.endsWith("#Recipe")),
  );
}

/** Coleta os nós Recipe de um JSON-LD, descendo em @graph e listas. */
function coletarNosReceita(valor: unknown, saida: Registro[], profundidade = 0): void {
  if (profundidade > 6) return;
  if (Array.isArray(valor)) {
    for (const item of valor) coletarNosReceita(item, saida, profundidade + 1);
    return;
  }
  if (!ehRegistro(valor)) return;
  if (ehNoReceita(valor)) saida.push(valor);
  for (const chave of ["@graph", "mainEntity", "itemListElement", "hasPart"]) {
    if (chave in valor) coletarNosReceita(valor[chave], saida, profundidade + 1);
  }
}

/** Texto de um campo que pode ser string, número ou objeto com name/text. */
function textoDoCampo(valor: unknown): string | undefined {
  if (typeof valor === "string") return limparTexto(valor) || undefined;
  if (typeof valor === "number" && Number.isFinite(valor)) return String(valor);
  if (ehRegistro(valor)) {
    return textoDoCampo(valor.text) ?? textoDoCampo(valor.name) ?? textoDoCampo(valor.url);
  }
  if (Array.isArray(valor)) {
    for (const item of valor) {
      const texto = textoDoCampo(item);
      if (texto) return texto;
    }
  }
  return undefined;
}

/** Lista de textos de um campo que pode vir solto, em lista ou em objeto. */
function listaDoCampo(valor: unknown): string[] {
  if (typeof valor === "string") {
    return valor.split(/\r?\n/).map((linha) => linha.trim()).filter(Boolean);
  }
  if (Array.isArray(valor)) return valor.flatMap((item) => listaDoCampo(item));
  if (ehRegistro(valor)) {
    // HowToSection guarda os passos em itemListElement; HowToStep, em text.
    if ("itemListElement" in valor) return listaDoCampo(valor.itemListElement);
    const texto = textoDoCampo(valor);
    return texto ? [texto] : [];
  }
  return [];
}

/** Duração ISO 8601 ("PT1H30M") em minutos; ausente ou inválida, undefined. */
function minutosDaDuracao(valor: unknown): number | undefined {
  if (typeof valor !== "string") return undefined;
  const partes = /^P(?:(\d+)D)?T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i.exec(valor.trim());
  if (!partes) return undefined;
  const minutos =
    Number(partes[1] ?? 0) * 1440 +
    Number(partes[2] ?? 0) * 60 +
    Number(partes[3] ?? 0) +
    Math.round(Number(partes[4] ?? 0) / 60);
  return minutos > 0 ? minutos : undefined;
}

/** Porções de um recipeYield ("4 porções", 4, ["4"]) quando dá para ler. */
function porcoesDoCampo(valor: unknown): number | undefined {
  const texto = textoDoCampo(valor);
  if (!texto) return undefined;
  const numero = /(\d+)/.exec(texto);
  if (!numero) return undefined;
  const porcoes = Number(numero[1]);
  return porcoes > 0 && porcoes <= 100 ? porcoes : undefined;
}

/** Monta a receita a partir de um nó Recipe do JSON-LD. */
function receitaDoNoJsonLd(no: Registro, fonteUrl?: string): ReceitaExtraida | undefined {
  const titulo = textoDoCampo(no.name) ?? textoDoCampo(no.headline);
  if (!titulo) return undefined;
  const ingredientesTexto = limparLista(
    listaDoCampo(no.recipeIngredient ?? no.ingredients),
    MAX_INGREDIENTES,
    300,
  );
  const passos = limparLista(
    listaDoCampo(no.recipeInstructions).map((passo) =>
      passo.replace(/^(passo\s*)?\d+\s*[.)\-:]\s*/i, ""),
    ),
    MAX_PASSOS,
    1000,
  );
  const minutos =
    minutosDaDuracao(no.totalTime) ??
    (() => {
      const preparo = minutosDaDuracao(no.prepTime) ?? 0;
      const cozimento = minutosDaDuracao(no.cookTime) ?? 0;
      return preparo + cozimento > 0 ? preparo + cozimento : undefined;
    })();
  const imagemUrl = textoDoCampo(no.image);
  const fonteNome =
    textoDoCampo(no.author) ??
    (ehRegistro(no.publisher) ? textoDoCampo(no.publisher.name) : undefined);
  const porcoes = porcoesDoCampo(no.recipeYield ?? no.yield);
  return {
    titulo: titulo.slice(0, 200),
    ...(fonteUrl ? { fonteUrl } : {}),
    ...(fonteNome ? { fonteNome: fonteNome.slice(0, 120) } : {}),
    ...(imagemUrl && /^https?:\/\//i.test(imagemUrl) ? { imagemUrl } : {}),
    ...(minutos ? { minutos } : {}),
    ...(porcoes ? { porcoes } : {}),
    ingredientes: mapearIngredientes(ingredientesTexto),
    passos,
    origem: "json-ld",
  };
}

/** Procura a melhor receita JSON-LD da página (a mais completa). */
function extrairDoJsonLd(html: string, fonteUrl?: string): ReceitaExtraida | undefined {
  const blocos = html.matchAll(
    /<script[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
  );
  let melhor: ReceitaExtraida | undefined;
  let melhorPontos = -1;
  for (const bloco of blocos) {
    const bruto = (bloco[1] ?? "").trim();
    if (!bruto) continue;
    let dados: unknown;
    try {
      dados = JSON.parse(bruto);
    } catch {
      try {
        // Alguns sites escapam o JSON como se fosse texto HTML.
        dados = JSON.parse(decodificarEntidades(bruto));
      } catch {
        continue;
      }
    }
    const nos: Registro[] = [];
    coletarNosReceita(dados, nos);
    for (const no of nos) {
      const receita = receitaDoNoJsonLd(no, fonteUrl);
      if (!receita) continue;
      const pontos = receita.ingredientes.length * 2 + receita.passos.length;
      if (pontos > melhorPontos) {
        melhor = receita;
        melhorPontos = pontos;
      }
    }
  }
  return melhor;
}

/* ------------------------------------------------------------------ */
/* Extração: heurística da página (sem JSON-LD)                        */
/* ------------------------------------------------------------------ */

/** Conteúdo de uma meta tag (og:title, twitter:title...), em qualquer ordem. */
function metaDaPagina(html: string, nome: string): string | undefined {
  const padrao = new RegExp(
    `<meta[^>]*(?:property|name)\\s*=\\s*["']${nome}["'][^>]*>`,
    "i",
  );
  const tag = padrao.exec(html)?.[0];
  if (!tag) return undefined;
  const conteudo = /content\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1];
  return conteudo ? limparTexto(conteudo, 200) || undefined : undefined;
}

/** Título da página: og:title, depois o primeiro h1, depois o <title>. */
function tituloDaPagina(html: string): string | undefined {
  const og = metaDaPagina(html, "og:title") ?? metaDaPagina(html, "twitter:title");
  if (og) return og;
  const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1];
  if (h1) {
    const texto = textoDoTrecho(h1);
    if (texto) return texto.slice(0, 200);
  }
  const titulo = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1];
  if (titulo) {
    // "Bolo de cenoura | Site de Receitas" vira só o nome do prato.
    const texto = textoDoTrecho(titulo).split(/\s+[|\-–—]\s+/)[0]?.trim();
    if (texto) return texto.slice(0, 200);
  }
  return undefined;
}

/** Itens de lista (<li>) de um trecho, já limpos. */
function itensDeLista(trecho: string): string[] {
  return [...trecho.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map((item) =>
    textoDoTrecho(item[1] ?? ""),
  );
}

/**
 * Trecho da página depois de um título de seção ("Ingredientes",
 * "Modo de preparo"...), cortado no próximo título de seção.
 */
function trechoDaSecao(html: string, nomes: string[]): string | undefined {
  const titulos = html.matchAll(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/gi);
  for (const titulo of titulos) {
    const texto = normalizarParaComparar(textoDoTrecho(titulo[1] ?? ""));
    if (!nomes.some((nome) => texto.includes(nome))) continue;
    const inicio = (titulo.index ?? 0) + titulo[0].length;
    const resto = html.slice(inicio);
    const proximoTitulo = /<h[1-3][^>]*>/i.exec(resto);
    return proximoTitulo ? resto.slice(0, proximoTitulo.index) : resto;
  }
  return undefined;
}

/** Linhas de um trecho: itens de lista, ou parágrafos/<br> quando não há lista. */
function linhasDoTrecho(trecho: string, maximoTexto: number): string[] {
  const itens = itensDeLista(trecho).filter(Boolean);
  if (itens.length >= 2) return limparLista(itens, MAX_INGREDIENTES, maximoTexto);
  const paragrafos = [...trecho.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].flatMap(
    (paragrafo) =>
      (paragrafo[1] ?? "")
        .split(/<br\s*\/?>/i)
        .map((linha) => textoDoTrecho(linha))
        .filter(Boolean),
  );
  return limparLista(paragrafos, MAX_PASSOS, maximoTexto);
}

/** Leitura heurística: título, seção de ingredientes e de preparo. */
function extrairDaPagina(html: string, fonteUrl?: string): ReceitaExtraida | undefined {
  const limpo = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ");
  const titulo = tituloDaPagina(limpo);
  if (!titulo) return undefined;

  // Microdados/classe própria primeiro: itemprop="recipeIngredient"
  // ou class com "ingredient" costuma ser a lista de verdade.
  let ingredientesTexto = limparLista(
    [
      ...limpo.matchAll(
        /<li[^>]*(?:itemprop\s*=\s*["']recipeIngredient["']|class\s*=\s*["'][^"']*ingredient[^"']*["'])[^>]*>([\s\S]*?)<\/li>/gi,
      ),
    ].map((item) => textoDoTrecho(item[1] ?? "")),
    MAX_INGREDIENTES,
    300,
  );
  if (ingredientesTexto.length < 2) {
    const secao = trechoDaSecao(limpo, ["ingrediente"]);
    if (secao) ingredientesTexto = linhasDoTrecho(secao, 300);
  }

  let passos: string[] = [];
  const secaoPreparo = trechoDaSecao(limpo, [
    "modo de preparo",
    "modo de fazer",
    "passo a passo",
    "instrucoes",
    "preparo",
    "como fazer",
  ]);
  if (secaoPreparo) {
    passos = linhasDoTrecho(secaoPreparo, 1000).map((passo) =>
      passo.replace(/^(passo\s*)?\d+\s*[.)\-:]\s*/i, ""),
    );
  }

  const imagemUrl = metaDaPagina(limpo, "og:image");
  const fonteNome = metaDaPagina(limpo, "og:site_name");
  return {
    titulo,
    ...(fonteUrl ? { fonteUrl } : {}),
    ...(fonteNome ? { fonteNome: fonteNome.slice(0, 120) } : {}),
    ...(imagemUrl && /^https?:\/\//i.test(imagemUrl) ? { imagemUrl } : {}),
    ingredientes: mapearIngredientes(ingredientesTexto),
    passos,
    origem: "pagina",
  };
}

/** Uma extração só vale se tiver título e conteúdo de receita de verdade. */
function extracaoVale(receita: ReceitaExtraida | undefined): receita is ReceitaExtraida {
  return Boolean(
    receita &&
      receita.titulo &&
      (receita.ingredientes.length >= 2 || receita.passos.length >= 2),
  );
}

/**
 * Extrai a receita do HTML de uma página: JSON-LD schema.org/Recipe
 * primeiro; faltando ingrediente ou passo nele, completa com a leitura
 * heurística da página; sem JSON-LD, só a heurística.
 */
export function extrairReceitaDoHtml(html: string, fonteUrl?: string): ResultadoExtracao {
  if (typeof html !== "string" || !html.trim()) {
    return { ok: false, codigo: "sem-receita", mensagem: MENSAGEM_SEM_RECEITA };
  }
  const doJsonLd = extrairDoJsonLd(html, fonteUrl);
  if (extracaoVale(doJsonLd)) {
    if (doJsonLd.ingredientes.length >= 2 && doJsonLd.passos.length >= 1) {
      return { ok: true, receita: doJsonLd };
    }
    const daPagina = extrairDaPagina(html, fonteUrl);
    return {
      ok: true,
      receita: {
        ...doJsonLd,
        ingredientes:
          doJsonLd.ingredientes.length >= 2
            ? doJsonLd.ingredientes
            : (daPagina?.ingredientes ?? doJsonLd.ingredientes),
        passos: doJsonLd.passos.length >= 1 ? doJsonLd.passos : (daPagina?.passos ?? []),
      },
    };
  }
  const daPagina = extrairDaPagina(html, fonteUrl);
  if (extracaoVale(daPagina)) return { ok: true, receita: daPagina };
  return { ok: false, codigo: "sem-receita", mensagem: MENSAGEM_SEM_RECEITA };
}

/* ------------------------------------------------------------------ */
/* Extração: texto colado na mão (alternativa ao bloqueio)             */
/* ------------------------------------------------------------------ */

const TITULO_INGREDIENTES = /^ingredientes?\s*:?\s*$/i;
const TITULO_PREPARO =
  /^(modo de (preparo|fazer)|passo a passo|instru[cç][oõ]es|preparo|como fazer)\s*:?\s*$/i;
/** Linha que cheira a ingrediente: começa com quantidade ou medida. */
const LINHA_DE_INGREDIENTE =
  /^(\d|½|¼|¾|uma?\b|duas?\b|tr[eê]s\b|quatro\b|cinco\b|colher|x[ií]cara|copo|pitada|sal\b|a gosto)/i;

/**
 * Extrai a receita de um texto colado pela pessoa (a saída quando o site
 * bloqueia a leitura do link). Aceita o formato comum — título,
 * "Ingredientes", lista, "Modo de preparo", passos — e, sem títulos de
 * seção, separa pela cara da linha: quantidade no começo é ingrediente,
 * frase longa é passo.
 */
export function extrairReceitaDoTexto(texto: string, fonteUrl?: string): ResultadoExtracao {
  const linhas = (typeof texto === "string" ? texto : "")
    .split(/\r?\n/)
    .map((linha) => limparTexto(linha, 1000).replace(/^\d+\s*[.)\-:]\s*/, ""))
    .filter(Boolean)
    .slice(0, 300);
  if (linhas.length < 3) {
    return { ok: false, codigo: "sem-receita", mensagem: MENSAGEM_SEM_RECEITA };
  }

  let titulo = "";
  const ingredientesTexto: string[] = [];
  const passos: string[] = [];
  let secao: "inicio" | "ingredientes" | "preparo" = "inicio";
  let viuSecao = false;
  for (const linha of linhas) {
    if (TITULO_INGREDIENTES.test(linha)) {
      secao = "ingredientes";
      viuSecao = true;
      continue;
    }
    if (TITULO_PREPARO.test(linha)) {
      secao = "preparo";
      viuSecao = true;
      continue;
    }
    if (secao === "ingredientes") ingredientesTexto.push(linha.slice(0, 300));
    else if (secao === "preparo") passos.push(linha);
    else if (!titulo) titulo = linha.slice(0, 200);
    else if (LINHA_DE_INGREDIENTE.test(linha) && linha.length <= 120) {
      ingredientesTexto.push(linha.slice(0, 300));
    } else if (linha.length >= 25) passos.push(linha);
    else ingredientesTexto.push(linha.slice(0, 300));
  }
  // Sem título de seção, a primeira linha pode ser ingrediente, não título:
  // nesse caso o título vira um nome genérico editável pela pessoa depois.
  if (!viuSecao && titulo && LINHA_DE_INGREDIENTE.test(titulo)) {
    ingredientesTexto.unshift(titulo.slice(0, 300));
    titulo = "Receita colada";
  }
  if (!titulo) titulo = "Receita colada";

  const receita: ReceitaExtraida = {
    titulo,
    ...(fonteUrl ? { fonteUrl } : {}),
    ingredientes: mapearIngredientes(
      limparLista(ingredientesTexto, MAX_INGREDIENTES, 300),
    ),
    passos: limparLista(passos, MAX_PASSOS, 1000),
    origem: "texto-colado",
  };
  return extracaoVale(receita)
    ? { ok: true, receita }
    : { ok: false, codigo: "sem-receita", mensagem: MENSAGEM_SEM_RECEITA };
}

/* ------------------------------------------------------------------ */
/* Coleção pessoal no aparelho                                         */
/* ------------------------------------------------------------------ */

/** Confere e limpa uma receita vinda do armazenamento (dado não confiável). */
export function sanitizarReceitaImportada(bruto: unknown): ReceitaImportada | undefined {
  if (!ehRegistro(bruto)) return undefined;
  const titulo = typeof bruto.titulo === "string" ? limparTexto(bruto.titulo, 200) : "";
  const id = typeof bruto.id === "string" ? bruto.id : "";
  if (!titulo || !id.startsWith("importada-")) return undefined;
  const ingredientesBrutos = Array.isArray(bruto.ingredientes) ? bruto.ingredientes : [];
  const ingredientes: IngredienteImportado[] = [];
  for (const item of ingredientesBrutos.slice(0, MAX_INGREDIENTES)) {
    if (!ehRegistro(item) || typeof item.texto !== "string") continue;
    const texto = limparTexto(item.texto, 300);
    if (!texto) continue;
    const ingredienteId =
      typeof item.ingredienteId === "string" && INGREDIENTE_POR_ID.has(item.ingredienteId)
        ? item.ingredienteId
        : mapearIngredienteParaCatalogo(texto);
    ingredientes.push(ingredienteId ? { texto, ingredienteId } : { texto });
  }
  const passos = limparLista(
    (Array.isArray(bruto.passos) ? bruto.passos : []).filter(
      (passo): passo is string => typeof passo === "string",
    ),
    MAX_PASSOS,
    1000,
  );
  if (ingredientes.length < 2 && passos.length < 2) return undefined;
  const textoOpcional = (valor: unknown, maximo: number) =>
    typeof valor === "string" && valor.trim() ? limparTexto(valor, maximo) : undefined;
  const fonteUrl = textoOpcional(bruto.fonteUrl, 2000);
  const fonteNome = textoOpcional(bruto.fonteNome, 120);
  const imagemUrl = textoOpcional(bruto.imagemUrl, 2000);
  const minutos =
    typeof bruto.minutos === "number" && bruto.minutos > 0 && bruto.minutos <= 100_000
      ? Math.round(bruto.minutos)
      : undefined;
  const porcoes =
    typeof bruto.porcoes === "number" && bruto.porcoes > 0 && bruto.porcoes <= 100
      ? Math.round(bruto.porcoes)
      : undefined;
  const origem: OrigemImportacao =
    bruto.origem === "json-ld" || bruto.origem === "pagina" ? bruto.origem : "texto-colado";
  return {
    id,
    titulo,
    ...(fonteUrl && /^https?:\/\//i.test(fonteUrl) ? { fonteUrl } : {}),
    ...(fonteNome ? { fonteNome } : {}),
    ...(imagemUrl && /^https?:\/\//i.test(imagemUrl) ? { imagemUrl } : {}),
    ...(minutos ? { minutos } : {}),
    ...(porcoes ? { porcoes } : {}),
    ingredientes,
    passos,
    origem,
    importadaEm:
      typeof bruto.importadaEm === "string" && !Number.isNaN(Date.parse(bruto.importadaEm))
        ? bruto.importadaEm
        : new Date(0).toISOString(),
  };
}

/** Lê a coleção pessoal. Armazenamento corrompido vira lista vazia. */
export function lerReceitasImportadas(
  armazenamento: ArmazenamentoImportadas,
): ReceitaImportada[] {
  try {
    const bruto = armazenamento.getItem(CHAVE_RECEITAS_IMPORTADAS);
    if (!bruto) return [];
    const dados: unknown = JSON.parse(bruto);
    if (!Array.isArray(dados)) return [];
    const vistas = new Set<string>();
    const receitas: ReceitaImportada[] = [];
    for (const item of dados) {
      const receita = sanitizarReceitaImportada(item);
      if (!receita || vistas.has(receita.id)) continue;
      vistas.add(receita.id);
      receitas.push(receita);
      if (receitas.length >= LIMITE_RECEITAS_IMPORTADAS) break;
    }
    return receitas;
  } catch {
    return [];
  }
}

/** Grava a coleção inteira; devolve falso se o aparelho recusar (cota cheia). */
function gravarColecao(
  armazenamento: ArmazenamentoImportadas,
  receitas: ReceitaImportada[],
): boolean {
  try {
    armazenamento.setItem(CHAVE_RECEITAS_IMPORTADAS, JSON.stringify(receitas));
    return true;
  } catch {
    return false;
  }
}

/** Link comparável para deduplicar: sem rastreio, sem fragmento, sem barra final. */
export function normalizarLinkParaComparar(link: string): string {
  try {
    const url = new URL(link);
    url.hash = "";
    for (const chave of [...url.searchParams.keys()]) {
      if (chave.startsWith("utm_") || chave === "fbclid" || chave === "gclid") {
        url.searchParams.delete(chave);
      }
    }
    url.hostname = url.hostname.toLowerCase();
    return url.toString().replace(/\/$/, "");
  } catch {
    return link.trim();
  }
}

/** Hash curto e estável (djb2) para o id local da receita importada. */
function hashCurto(texto: string): string {
  let hash = 5381;
  for (let i = 0; i < texto.length; i += 1) {
    hash = ((hash << 5) + hash + texto.charCodeAt(i)) >>> 0;
  }
  return hash.toString(36);
}

/**
 * Salva a receita extraída na coleção pessoal. Reimportar o mesmo link
 * atualiza a receita guardada (mesmo id, mesma data) em vez de duplicar.
 * Coleção cheia ou cota estourada viram erro claro, sem apagar nada.
 */
export function salvarReceitaImportada(
  armazenamento: ArmazenamentoImportadas,
  extraida: ReceitaExtraida,
  agora: Date = new Date(),
): ResultadoImportacao {
  const colecao = lerReceitasImportadas(armazenamento);
  const chaveFonte = extraida.fonteUrl
    ? normalizarLinkParaComparar(extraida.fonteUrl)
    : "";
  const existente = chaveFonte
    ? colecao.find(
        (receita) =>
          receita.fonteUrl &&
          normalizarLinkParaComparar(receita.fonteUrl) === chaveFonte,
      )
    : undefined;

  if (!existente && colecao.length >= LIMITE_RECEITAS_IMPORTADAS) {
    return {
      ok: false,
      codigo: "colecao-cheia",
      mensagem:
        `Sua coleção pessoal já tem ${LIMITE_RECEITAS_IMPORTADAS} receitas importadas. ` +
        "Apaga alguma para importar outra.",
      permiteColarTexto: false,
    };
  }

  let id = existente?.id;
  if (!id) {
    const base = `importada-${hashCurto(
      chaveFonte || `${extraida.titulo}|${extraida.ingredientes.map((i) => i.texto).join("|")}`,
    )}`;
    id = base;
    let sufixo = 2;
    while (colecao.some((receita) => receita.id === id)) {
      id = `${base}-${sufixo}`;
      sufixo += 1;
    }
  }

  const receita: ReceitaImportada = {
    ...extraida,
    id,
    importadaEm: existente?.importadaEm ?? agora.toISOString(),
  };
  const novaColecao = existente
    ? colecao.map((item) => (item.id === id ? receita : item))
    : [receita, ...colecao];
  if (!gravarColecao(armazenamento, novaColecao)) {
    return {
      ok: false,
      codigo: "armazenamento",
      mensagem:
        "Não deu para guardar a receita neste aparelho (armazenamento cheio). " +
        "Libera um espaço e tenta de novo.",
      permiteColarTexto: false,
    };
  }
  return { ok: true, receita, jaExistia: Boolean(existente) };
}

/** Remove uma receita da coleção pessoal. Devolve se ela existia. */
export function removerReceitaImportada(
  armazenamento: ArmazenamentoImportadas,
  id: string,
): boolean {
  const colecao = lerReceitasImportadas(armazenamento);
  const novaColecao = colecao.filter((receita) => receita.id !== id);
  if (novaColecao.length === colecao.length) return false;
  return gravarColecao(armazenamento, novaColecao);
}

/** Apaga a coleção pessoal inteira deste aparelho. */
export function limparReceitasImportadas(armazenamento: ArmazenamentoImportadas): void {
  try {
    armazenamento.removeItem(CHAVE_RECEITAS_IMPORTADAS);
  } catch {
    // Aparelho sem armazenamento acessível: nada a apagar.
  }
}

/* ------------------------------------------------------------------ */
/* Link: validação rápida no aparelho e importação pelo servidor       */
/* ------------------------------------------------------------------ */

/**
 * Confere o link colado antes de chamar o servidor: aceita sem o
 * "https://" da frente, exige http/https público e recusa endereço
 * local ou com senha embutida. A palavra final sobre segurança é do
 * servidor (ele resolve o nome e confere o IP); isto é só retorno rápido.
 */
export function validarLinkReceita(
  texto: string,
): { ok: true; url: string } | { ok: false; mensagem: string } {
  const invalido = (mensagem: string) => ({ ok: false as const, mensagem });
  const bruto = (typeof texto === "string" ? texto : "").trim();
  if (!bruto) return invalido("Cola o link da receita para importar.");
  const comEsquema = /^[a-z][a-z0-9+.-]*:/i.test(bruto) ? bruto : `https://${bruto}`;
  let url: URL;
  try {
    url = new URL(comEsquema);
  } catch {
    return invalido("Esse link não parece válido. Confere e cola de novo.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return invalido("Só dá para importar de link http ou https.");
  }
  if (url.username || url.password) {
    return invalido("Link com usuário e senha embutidos não é aceito. Cola o link público da receita.");
  }
  const hospedeiro = url.hostname.toLowerCase().replace(/\.$/, "");
  if (
    !hospedeiro ||
    hospedeiro === "localhost" ||
    hospedeiro.endsWith(".localhost") ||
    hospedeiro.endsWith(".local") ||
    hospedeiro.endsWith(".internal") ||
    !hospedeiro.includes(".")
  ) {
    return invalido("Esse endereço não é um site público de receita.");
  }
  // IP literal privado já cai aqui; nome que resolve para IP privado
  // quem barra é o servidor, depois de resolver o DNS.
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hospedeiro) || hospedeiro.includes(":")) {
    return invalido("Cola o link do site da receita, não um endereço de rede.");
  }
  return { ok: true, url: url.toString() };
}

/** Opções da importação por link, com pontos de injeção para teste. */
export interface OpcoesImportarPorLink {
  armazenamento: ArmazenamentoImportadas;
  /** Rota do servidor. Padrão: {@link ROTA_IMPORTAR_RECEITA}. */
  rota?: string;
  /** `fetch` alternativo, usado nos testes. */
  fetchImpl?: typeof fetch;
  /** Sinal para cancelar (ex.: a pessoa fechou a tela). */
  sinal?: AbortSignal;
  /** Relógio alternativo, usado nos testes. */
  agora?: Date;
}

/**
 * Importa a receita de um link: valida, pede a página ao servidor
 * (que busca com proteção SSRF), extrai aqui no aparelho e salva na
 * coleção pessoal. Site que bloqueia, rota fora do ar e página sem
 * receita viram erro organizado com a saída de colar o texto na mão.
 */
export async function importarReceitaPorLink(
  link: string,
  opcoes: OpcoesImportarPorLink,
): Promise<ResultadoImportacao> {
  const validacao = validarLinkReceita(link);
  if (!validacao.ok) {
    return {
      ok: false,
      codigo: "link-invalido",
      mensagem: validacao.mensagem,
      permiteColarTexto: true,
    };
  }
  const buscar = opcoes.fetchImpl ?? fetch;
  let resposta: Response;
  try {
    resposta = await buscar(opcoes.rota ?? ROTA_IMPORTAR_RECEITA, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: validacao.url }),
      ...(opcoes.sinal ? { signal: opcoes.sinal } : {}),
    });
  } catch {
    return {
      ok: false,
      codigo: "indisponivel",
      mensagem:
        "Não deu para buscar esse link agora (sem rede ou serviço fora do ar). " +
        "Tenta de novo ou cola o texto da receita aqui embaixo.",
      permiteColarTexto: true,
    };
  }

  let dados: unknown;
  try {
    dados = await resposta.json();
  } catch {
    dados = undefined;
  }
  const registro = ehRegistro(dados) ? dados : {};

  if (!resposta.ok || typeof registro.html !== "string") {
    const codigoServidor = typeof registro.erro === "string" ? registro.erro : "";
    const mensagemServidor =
      typeof registro.mensagem === "string" && registro.mensagem.trim()
        ? registro.mensagem
        : undefined;
    if (codigoServidor === "limite-diario") {
      return {
        ok: false,
        codigo: "indisponivel",
        mensagem:
          mensagemServidor ??
          "Você já importou muitas receitas por link hoje. Cola o texto da receita aqui embaixo por enquanto.",
        permiteColarTexto: true,
      };
    }
    if (codigoServidor === "site-bloqueou" || resposta.status === 403) {
      return {
        ok: false,
        codigo: "site-bloqueou",
        mensagem:
          mensagemServidor ??
          "Esse site não deixou a gente ler a página. Abre a receita lá, copia o texto e cola aqui embaixo que a gente guarda do mesmo jeito.",
        permiteColarTexto: true,
      };
    }
    if (codigoServidor === "link-invalido") {
      return {
        ok: false,
        codigo: "link-invalido",
        mensagem: mensagemServidor ?? "Esse link não é de um site público de receita.",
        permiteColarTexto: true,
      };
    }
    return {
      ok: false,
      codigo: "indisponivel",
      mensagem:
        mensagemServidor ??
        "Não deu para buscar esse link agora. Tenta de novo ou cola o texto da receita aqui embaixo.",
      permiteColarTexto: true,
    };
  }

  const urlFinal =
    typeof registro.urlFinal === "string" && /^https?:\/\//i.test(registro.urlFinal)
      ? registro.urlFinal
      : validacao.url;
  const extracao = extrairReceitaDoHtml(registro.html, urlFinal);
  if (!extracao.ok) {
    return {
      ok: false,
      codigo: "sem-receita",
      mensagem: extracao.mensagem,
      permiteColarTexto: true,
    };
  }
  return salvarReceitaImportada(
    opcoes.armazenamento,
    extracao.receita,
    opcoes.agora ?? new Date(),
  );
}

/** Importa colando o texto da receita, salvando na coleção pessoal. */
export function importarReceitaPorTexto(
  texto: string,
  opcoes: { armazenamento: ArmazenamentoImportadas; fonteUrl?: string; agora?: Date },
): ResultadoImportacao {
  const extracao = extrairReceitaDoTexto(texto, opcoes.fonteUrl);
  if (!extracao.ok) {
    return {
      ok: false,
      codigo: "sem-receita",
      mensagem: extracao.mensagem,
      permiteColarTexto: true,
    };
  }
  return salvarReceitaImportada(
    opcoes.armazenamento,
    extracao.receita,
    opcoes.agora ?? new Date(),
  );
}

/* ------------------------------------------------------------------ */
/* Matching pessoal das receitas importadas                            */
/* ------------------------------------------------------------------ */

/** Filtros que o matching pessoal sabe respeitar sem inventar dado. */
export interface FiltrosImportadas {
  dieta?: Diet | undefined;
  restricoes?: Restriction[] | undefined;
  /**
   * Assumir sal/óleo/alho/cebola como em casa, igual ao interruptor do
   * catálogo público. Básico assumido é nomeado no resultado.
   */
  assumirBasicosCozinha?: boolean;
  /**
   * Itens excluídos ("não tenho / não quero X"): receita importada com
   * ingrediente reconhecido excluído sai dos resultados, igual ao
   * catálogo. Ingrediente não reconhecido não é adivinhado.
   */
  excluidos?: string[];
}

/** Uma receita importada cruzada com o que a pessoa marcou. */
export interface ResultadoImportada {
  receita: ReceitaImportada;
  camada: MatchLayer;
  pontuacao: number;
  /** Ids do catálogo marcados que a receita usa. */
  aproveitados: string[];
  /** Ids do catálogo que a receita pede e não foram marcados. */
  faltantes: string[];
  /** Básicos de cozinha assumidos (não marcados) que a receita usa. */
  basicosAssumidos: string[];
  /**
   * Textos de ingredientes que não casaram com o catálogo. Enquanto
   * houver um, a receita nunca entra em "agora": não dá para afirmar
   * que não falta nada.
   */
  naoReconhecidos: string[];
  principalId: string;
  principalFaltando: boolean;
  explicacao: string;
}

const BASICO_COZINHA = new Set(BASICOS_COZINHA);

/**
 * Ingrediente principal provável: o primeiro reconhecido que não é
 * tempero nem básico de cozinha. Sem nenhum reconhecido, a receita
 * fica fora do matching (continua na coleção para abrir e cozinhar).
 */
export function principalDaImportada(receita: ReceitaImportada): string | undefined {
  const reconhecidos = receita.ingredientes
    .map((item) => item.ingredienteId)
    .filter((id): id is string => Boolean(id));
  return (
    reconhecidos.find((id) => {
      const item = INGREDIENTE_POR_ID.get(id);
      return item && item.categoria !== "temperos" && !BASICO_COZINHA.has(id);
    }) ?? reconhecidos[0]
  );
}

/** Dieta/restrições sobre os ingredientes reconhecidos, pelas flags. */
function respeitaFiltrosImportada(
  receita: ReceitaImportada,
  filtros: FiltrosImportadas,
): boolean {
  const dieta = filtros.dieta;
  const restricoes = filtros.restricoes ?? [];
  if (!dieta && restricoes.length === 0) return true;
  // Com ingrediente não reconhecido não dá para garantir dieta nem
  // restrição; a receita sai do resultado filtrado em vez de prometer.
  if (receita.ingredientes.some((item) => !item.ingredienteId)) return false;
  return receita.ingredientes.every((item) => {
    const flags = INGREDIENTE_POR_ID.get(item.ingredienteId ?? "")?.flags ?? {};
    if (dieta === "vegano" && flags.animal) return false;
    if (dieta === "vegetariano" && (flags.carne || flags.peixe)) return false;
    if (dieta === "pescetariano" && flags.carne) return false;
    return restricoes.every((restricao) => {
      switch (restricao) {
        case "sem-gluten":
          return !flags.gluten;
        case "sem-leite":
          return !flags.leite;
        case "sem-lactose":
          return !flags.lactose;
        case "sem-ovo":
          return !flags.ovo;
        case "sem-acucar":
          return !flags.acucarAdicionado;
      }
    });
  });
}

/**
 * Cruza a coleção pessoal com os ingredientes marcados, nas mesmas
 * camadas do catálogo público ("agora", "quase lá", "vale comprar").
 * Só entra receita com principal reconhecido e pelo menos um item
 * marcado aproveitado — igual à regra do catálogo.
 */
export function combinarReceitasImportadas(
  receitas: ReceitaImportada[],
  selecionadosIds: Iterable<string>,
  filtros: FiltrosImportadas = {},
): ResultadoImportada[] {
  const marcados = new Set(selecionadosIds);
  const resultados: ResultadoImportada[] = [];

  for (const receita of receitas) {
    const principalId = principalDaImportada(receita);
    if (!principalId) continue;
    if (!respeitaFiltrosImportada(receita, filtros)) continue;

    const idsReconhecidos = [
      ...new Set(
        receita.ingredientes
          .map((item) => item.ingredienteId)
          .filter((id): id is string => Boolean(id)),
      ),
    ];
    // Exclusão vale igual ao catálogo: contém item excluído, sai.
    if (idsReconhecidos.some((id) => (filtros.excluidos ?? []).includes(id))) continue;
    const naoReconhecidos = receita.ingredientes
      .filter((item) => !item.ingredienteId)
      .map((item) => item.texto);
    const aproveitados = idsReconhecidos.filter((id) => marcados.has(id));
    if (aproveitados.length === 0) continue;
    const basicosAssumidos = idsReconhecidos.filter(
      (id) =>
        !marcados.has(id) &&
        filtros.assumirBasicosCozinha &&
        BASICO_COZINHA.has(id) &&
        id !== principalId,
    );
    const faltantes = idsReconhecidos.filter(
      (id) => !marcados.has(id) && !basicosAssumidos.includes(id),
    );
    const principalFaltando = !marcados.has(principalId);
    const faltantesPesados = faltantes.filter((id) => !BASICO_COZINHA.has(id));

    let camada: MatchLayer;
    if (!principalFaltando && faltantes.length === 0 && naoReconhecidos.length === 0) {
      camada = "agora";
    } else if (
      !principalFaltando &&
      (faltantesPesados.length + naoReconhecidos.length <= 2 || faltantes.length <= 3)
    ) {
      camada = "quase-la";
    } else if (
      principalFaltando &&
      faltantesPesados.length + naoReconhecidos.length <= 2
    ) {
      camada = "vale-comprar";
    } else {
      continue;
    }

    const nome = (id: string) => INGREDIENTE_POR_ID.get(id)?.nome ?? id;
    const partes: string[] = [];
    if (camada === "agora") {
      partes.push(
        `Usa ${aproveitados.length} ${aproveitados.length === 1 ? "item marcado" : "itens marcados"} e não falta nada reconhecido.`,
      );
    } else if (faltantes.length > 0) {
      partes.push(`Falta: ${faltantes.map(nome).join(", ")}.`);
    }
    if (naoReconhecidos.length > 0) {
      partes.push(
        `Confira também: ${naoReconhecidos.join("; ")} (não reconhecido no catálogo).`,
      );
    }
    if (basicosAssumidos.length > 0) {
      partes.push(`Assumindo básico de cozinha: ${basicosAssumidos.map(nome).join(", ")}.`);
    }

    resultados.push({
      receita,
      camada,
      pontuacao:
        aproveitados.length * 20 -
        faltantes.length * 15 -
        naoReconhecidos.length * 10 -
        (receita.minutos ?? 30),
      aproveitados,
      faltantes,
      basicosAssumidos,
      naoReconhecidos,
      principalId,
      principalFaltando,
      explicacao: partes.join(" "),
    });
  }

  const ordem = { agora: 0, "quase-la": 1, "vale-comprar": 2 } as const;
  return resultados.sort(
    (a, b) => ordem[a.camada] - ordem[b.camada] || b.pontuacao - a.pontuacao,
  );
}

/* ------------------------------------------------------------------ */
/* Interface: HTML pronto (sempre escapado)                            */
/* ------------------------------------------------------------------ */

/**
 * Escapa texto vindo de fora antes de ir para o HTML. Receita importada
 * é conteúdo de terceiro: título, ingrediente e passo nunca entram crus
 * na página.
 */
export function escaparHtmlImportada(texto: string): string {
  return texto.replace(/[&<>"']/g, (caractere) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[caractere]!,
  );
}

const esc = escaparHtmlImportada;

/** Nome do site de origem para mostrar ("receitas.exemplo.com"). */
function nomeDaFonte(receita: ReceitaImportada): string {
  if (receita.fonteNome) return receita.fonteNome;
  if (receita.fonteUrl) {
    try {
      return new URL(receita.fonteUrl).hostname.replace(/^www\./, "");
    } catch {
      return "site de origem";
    }
  }
  return "texto colado por você";
}

/**
 * Formulário de importação pronto para a tela ligar nos eventos:
 * campo do link, botão importar, área de colar texto (a alternativa
 * quando o site bloqueia) e o aviso de uso pessoal. Os ids são fixos
 * (prefixo "importar-") para o coordenador ligar sem caçar seletor.
 */
export function htmlFormularioImportarReceita(opcoes: {
  mensagem?: string;
  mostrarColarTexto?: boolean;
} = {}): string {
  const mostrarColarTexto = opcoes.mostrarColarTexto ?? true;
  return `<section class="painel importar-receita" aria-labelledby="importar-titulo">
  <h2 id="importar-titulo">Importar receita por link</h2>
  <p class="nota">Achou uma receita em outro site? Cola o link que a gente guarda ela na sua coleção pessoal e cruza os ingredientes com o que você tem em casa.</p>
  <label class="campo importar-campo">
    <span>Link da receita</span>
    <input id="importar-link" type="url" inputmode="url" autocomplete="off"
      placeholder="https://site-de-receitas.com/bolo-de-cenoura" />
  </label>
  <button type="button" class="botao laranja" data-acao="importar-link">Importar receita</button>
  ${opcoes.mensagem ? `<p class="aviso" role="status">${esc(opcoes.mensagem)}</p>` : ""}
  ${mostrarColarTexto ? `<details class="importar-colar">
    <summary>Não deu pelo link? Cola o texto da receita</summary>
    <p class="nota">Abre a receita no site de origem, copia título, ingredientes e modo de preparo, e cola aqui. Funciona mesmo quando o site bloqueia a leitura do link.</p>
    <label class="campo importar-campo">
      <span>Texto da receita</span>
      <textarea id="importar-texto" rows="8"
        placeholder="Bolo de cenoura&#10;&#10;Ingredientes&#10;3 cenouras&#10;4 ovos&#10;...&#10;&#10;Modo de preparo&#10;Bata tudo no liquidificador..."></textarea>
    </label>
    <button type="button" class="botao" data-acao="importar-texto">Guardar texto colado</button>
  </details>` : ""}
  <p class="nota importar-aviso">${esc(AVISO_USO_PESSOAL)}</p>
</section>`;
}

/** Card de uma receita da coleção pessoal, com origem e aviso. */
export function htmlCartaoReceitaImportada(
  receita: ReceitaImportada,
  resultado?: ResultadoImportada,
): string {
  const selo = resultado
    ? resultado.camada === "agora"
      ? "Dá pra fazer agora"
      : resultado.camada === "quase-la"
        ? "Quase lá"
        : "Vale comprar um item"
    : "Sua coleção pessoal";
  const classe = resultado
    ? resultado.camada === "quase-la"
      ? "quase"
      : resultado.camada === "vale-comprar"
        ? "comprar"
        : "agora"
    : "importada";
  const naoReconhecidos = receita.ingredientes.filter((item) => !item.ingredienteId).length;
  return `<article class="receita ${classe} receita-importada">
  <div class="receita-topo"><span class="selo ${classe}">${esc(selo)}</span>
  <span class="importada-selo">uso pessoal</span></div>
  <h3>${esc(receita.titulo)}</h3>
  <ul class="meta-pilulas">
    ${receita.minutos ? `<li>⏱ ${receita.minutos} min</li>` : ""}
    ${receita.porcoes ? `<li>🍽 ${receita.porcoes} porç${receita.porcoes > 1 ? "ões" : "ão"}</li>` : ""}
    <li>${receita.ingredientes.length} ingredientes</li>
    ${naoReconhecidos ? `<li>${naoReconhecidos} a conferir</li>` : ""}
  </ul>
  ${resultado ? `<p class="receita-explicacao">${esc(resultado.explicacao)}</p>` : ""}
  <p class="nota importada-fonte">De ${esc(nomeDaFonte(receita))}${
    receita.fonteUrl
      ? ` · <a href="${esc(receita.fonteUrl)}" target="_blank" rel="noopener noreferrer">ver no site de origem</a>`
      : ""
  }</p>
  <div class="importada-acoes">
    <button type="button" class="botao laranja receita-abrir" data-acao="receita-importada" data-valor="${esc(receita.id)}">Ver receita <span aria-hidden="true">→</span></button>
    <button type="button" class="mini-botao" data-acao="remover-importada" data-valor="${esc(receita.id)}" aria-label="Remover ${esc(receita.titulo)} da coleção pessoal">Remover</button>
  </div>
</article>`;
}

/** Detalhe da receita importada: ingredientes originais e passos. */
export function htmlDetalheReceitaImportada(receita: ReceitaImportada): string {
  const itemIngrediente = (item: IngredienteImportado) => {
    const nomeCatalogo = item.ingredienteId
      ? INGREDIENTE_POR_ID.get(item.ingredienteId)?.nome
      : undefined;
    return `<li>${esc(item.texto)}${
      nomeCatalogo
        ? ` <span class="importada-reconhecido">(${esc(nomeCatalogo)} no catálogo)</span>`
        : ` <span class="importada-nao-reconhecido">(não reconhecido no catálogo — confira se tem em casa)</span>`
    }</li>`;
  };
  return `<section class="importada-detalhe" aria-labelledby="importada-titulo">
  <p class="nota"><span class="importada-selo">uso pessoal</span> De ${esc(nomeDaFonte(receita))}${
    receita.fonteUrl
      ? ` · <a href="${esc(receita.fonteUrl)}" target="_blank" rel="noopener noreferrer">ver no site de origem</a>`
      : ""
  }</p>
  <h2 id="importada-titulo">${esc(receita.titulo)}</h2>
  <ul class="meta-pilulas">
    ${receita.minutos ? `<li>⏱ ${receita.minutos} min</li>` : ""}
    ${receita.porcoes ? `<li>🍽 ${receita.porcoes} porç${receita.porcoes > 1 ? "ões" : "ão"}</li>` : ""}
  </ul>
  ${receita.imagemUrl ? `<img class="importada-foto" src="${esc(receita.imagemUrl)}" alt="Foto de ${esc(receita.titulo)} no site de origem" loading="lazy" referrerpolicy="no-referrer" />` : ""}
  <h3>Ingredientes</h3>
  <ul class="importada-ingredientes">${receita.ingredientes.map(itemIngrediente).join("")}</ul>
  <h3>Modo de preparo</h3>
  ${receita.passos.length
    ? `<ol class="importada-passos">${receita.passos.map((passo) => `<li>${esc(passo)}</li>`).join("")}</ol>`
    : `<p class="nota">O site de origem não deixou ler os passos. Abre a receita lá para cozinhar.</p>`}
  <p class="nota importar-aviso">${esc(AVISO_USO_PESSOAL)}</p>
  <button type="button" class="mini-botao" data-acao="remover-importada" data-valor="${esc(receita.id)}" aria-label="Remover ${esc(receita.titulo)} da coleção pessoal">Remover da minha coleção</button>
</section>`;
}

/** Lista da coleção pessoal inteira (ou o estado vazio honesto). */
export function htmlColecaoImportadas(receitas: ReceitaImportada[]): string {
  if (receitas.length === 0) {
    return `<section class="painel importar-colecao">
  <h2>Sua coleção pessoal</h2>
  <p class="nota">Nenhuma receita importada ainda. Cola um link acima e ela fica guardada só neste aparelho, pronta para cruzar com os ingredientes que você marcar.</p>
  <p class="nota importar-aviso">${esc(AVISO_USO_PESSOAL)}</p>
</section>`;
  }
  return `<section class="importar-colecao" aria-labelledby="colecao-titulo">
  <h2 id="colecao-titulo">Sua coleção pessoal (${receitas.length})</h2>
  <p class="nota importar-aviso">${esc(AVISO_USO_PESSOAL)}</p>
  <div class="grade">${receitas.map((receita) => htmlCartaoReceitaImportada(receita)).join("")}</div>
</section>`;
}
