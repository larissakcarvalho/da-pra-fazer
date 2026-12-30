/**
 * Páginas compartilháveis por par de ingredientes:
 * "o que fazer com frango e ovo?" vira URL própria
 * (/o-que-fazer-com/frango-e-ovo/), com as receitas que usam os dois
 * itens como essenciais e link para abrir o app já com os dois marcados.
 *
 * Regras para não virar página vazia nem promessa falsa:
 * - Só par com pelo menos 2 receitas reais que usam os dois itens como
 *   essenciais (principal ou essencial). Item opcional não conta: a
 *   receita pode nem levar o item, e a página não pode prometer o que o
 *   prato não tem.
 * - Temperos ficam fora (ninguém procura "o que fazer com sal e
 *   orégano") e azeite/óleo também, pelo mesmo motivo.
 * - A ordem do par é alfabética pelo id, para cada par ter uma URL
 *   canônica só, independente da ordem em que a pessoa pensou.
 *
 * As páginas são geradas no build (scripts/build.mjs) a partir desta
 * lista: o app continua SPA estática, sem rota nova no cliente e sem
 * quebrar offline/PWA. O sitemap gerado no build inclui os pares.
 */
import type { Ingredient, Recipe } from "../types.js";

/** Um par de ingredientes com página própria e suas receitas. */
export interface ParIngredientes {
  /** Ids dos dois ingredientes, em ordem alfabética. */
  ids: [string, string];
  /** Trecho da URL: "frango-e-ovo". */
  slug: string;
  /** Nomes curtos para a frase: ["frango", "ovo"]. */
  nomes: [string, string];
  /** Pergunta da página: "O que fazer com frango e ovo?" */
  pergunta: string;
  /** Receitas que usam os dois itens como essenciais, da mais rápida. */
  receitas: Recipe[];
}

/** Mínimo de receitas reais para o par ganhar página. */
export const MINIMO_RECEITAS_PAR = 2;

/**
 * Nome curto do ingrediente para a frase da página: sem o parêntese
 * explicativo ("Carne (qualquer corte)" vira "carne"), sem a alternativa
 * depois da barra ("Mexerica / tangerina" vira "mexerica") e em
 * minúsculas, como quem digita a pergunta na busca.
 */
export function nomeCurtoIngrediente(ingrediente: Ingredient): string {
  return ingrediente.nome
    .replace(/\s*\(.*\)\s*$/, "")
    .split("/")[0]!
    .trim()
    .toLowerCase();
}

/** Slug canônico do par, com os ids em ordem alfabética. */
export function slugDoPar(idA: string, idB: string): string {
  return [idA, idB].sort().join("-e-");
}

/**
 * Todos os pares com página própria, dos com mais receitas para os com
 * menos (desempate pelo slug, para a ordem ser estável entre builds).
 */
export function gerarPares(
  receitas: Recipe[],
  ingredientes: Ingredient[],
): ParIngredientes[] {
  const porId = new Map(ingredientes.map((i) => [i.id, i]));
  const elegivel = (id: string): boolean => {
    const ingrediente = porId.get(id);
    return (
      ingrediente !== undefined
      && ingrediente.categoria !== "temperos"
      && id !== "azeite-oleo"
    );
  };
  const porSlug = new Map<string, { ids: [string, string]; receitas: Recipe[] }>();
  for (const receita of receitas) {
    const essenciais = [
      ...new Set(
        receita.ingredientes
          .filter((item) => item.essencial)
          .map((item) => item.ingredienteId)
          .filter(elegivel),
      ),
    ].sort();
    for (let a = 0; a < essenciais.length; a++) {
      for (let b = a + 1; b < essenciais.length; b++) {
        const ids: [string, string] = [essenciais[a]!, essenciais[b]!];
        const slug = slugDoPar(ids[0], ids[1]);
        const par = porSlug.get(slug) ?? { ids, receitas: [] };
        par.receitas.push(receita);
        porSlug.set(slug, par);
      }
    }
  }
  return [...porSlug.values()]
    .filter((par) => par.receitas.length >= MINIMO_RECEITAS_PAR)
    .map((par) => {
      const nomes: [string, string] = [
        nomeCurtoIngrediente(porId.get(par.ids[0])!),
        nomeCurtoIngrediente(porId.get(par.ids[1])!),
      ];
      return {
        ids: par.ids,
        slug: slugDoPar(par.ids[0], par.ids[1]),
        nomes,
        pergunta: `O que fazer com ${nomes[0]} e ${nomes[1]}?`,
        receitas: [...par.receitas].sort(
          (x, y) => x.minutos - y.minutos || x.titulo.localeCompare(y.titulo, "pt-BR"),
        ),
      };
    })
    .sort(
      (x, y) =>
        y.receitas.length - x.receitas.length || x.slug.localeCompare(y.slug),
    );
}

/**
 * Link para abrir o app já com os ingredientes do par marcados
 * (/?ingredientes=frango,ovo). É a única forma de o app abrir com itens
 * marcados: a pessoa clicou num link que diz exatamente isso. Abrir o
 * app direto continua começando limpo, sem nada pré-selecionado.
 */
export function linkAppComIngredientes(ids: readonly string[]): string {
  return `/?ingredientes=${ids.join(",")}`;
}

/**
 * Lê os ids de ingrediente de um link ?ingredientes=a,b, mantendo só ids
 * que existem no catálogo, sem repetir e com teto de 10 itens (link
 * adulterado não marca o catálogo inteiro nem quebra a tela).
 */
export function ingredientesDoLink(
  busca: string,
  catalogo: readonly Ingredient[],
): string[] {
  const bruto = new URLSearchParams(busca).get("ingredientes");
  if (!bruto) return [];
  const validos = new Set(catalogo.map((i) => i.id));
  return [...new Set(bruto.split(",").map((id) => id.trim()))]
    .filter((id) => validos.has(id))
    .slice(0, 10);
}
