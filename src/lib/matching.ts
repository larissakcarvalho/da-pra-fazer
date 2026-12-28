/**
 * Motor de combinação do Dá pra Fazer.
 *
 * Regras que não podem regredir:
 * 1. Nada vem pré-selecionado; só conta o que a pessoa marcou.
 * 2. Ingrediente principal não marcado nunca entra em "dá pra fazer agora".
 * 3. Equivalência automática é proibida: peixe não conta como sardinha.
 *    Só substituto explícito e coerente satisfaz item genérico da receita
 *    (patinho conta como "carne", nunca como "carne moída").
 */
import { INGREDIENTE_POR_ID } from "../data/ingredients.js";
import type {
  Diet,
  MatchResult,
  Recipe,
  Restriction,
  SearchFilters,
  SelectedIngredient,
} from "../types.js";

/** Verifica se uma receita respeita a dieta escolhida. */
export function respeitaDieta(receita: Recipe, dieta?: Diet): boolean {
  if (!dieta) return true;
  return receita.ingredientes.every(({ ingredienteId }) => {
    const flags = INGREDIENTE_POR_ID.get(ingredienteId)?.flags ?? {};
    if (dieta === "vegano") return !flags.animal;
    if (dieta === "vegetariano") return !flags.carne && !flags.peixe;
    // Pescetariano: sem carnes, mas peixe, ovo e leite podem entrar.
    return !flags.carne;
  });
}

/** Verifica se uma receita respeita todas as restrições escolhidas. */
export function respeitaRestricoes(
  receita: Recipe,
  restricoes: Restriction[],
): boolean {
  return receita.ingredientes.every(({ ingredienteId }) => {
    const flags = INGREDIENTE_POR_ID.get(ingredienteId)?.flags ?? {};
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

/** Aplica filtros de refeição, tempo, culinária, estado, dieta e fitness. */
export function passaNosFiltros(receita: Recipe, filtros: SearchFilters): boolean {
  if (filtros.refeicao && !receita.refeicoes.includes(filtros.refeicao)) return false;
  if (filtros.minutosMaximos && receita.minutos > filtros.minutosMaximos) return false;
  if (filtros.umaPanelaSo && receita.panelas > 1) return false;
  if (filtros.culinaria && receita.culinaria !== filtros.culinaria) return false;
  if (filtros.uf && receita.uf !== filtros.uf) return false;
  if (filtros.metaProteinaGramas && receita.proteinaEstimadaGramas < filtros.metaProteinaGramas) return false;
  return respeitaDieta(receita, filtros.dieta) && respeitaRestricoes(receita, filtros.restricoes);
}

/**
 * Combina receitas com os ingredientes marcados e separa em camadas.
 * A pontuação favorece aproveitamento, salvar item que vai vencer,
 * rapidez e o objetivo fitness escolhido, sempre de forma explicável.
 */
export function combinarReceitas(
  receitas: Recipe[],
  selecionados: SelectedIngredient[],
  filtros: SearchFilters,
): MatchResult[] {
  const porId = new Map(selecionados.map((item) => [item.ingredienteId, item]));
  const resultados: MatchResult[] = [];

  for (const receita of receitas) {
    if (!passaNosFiltros(receita, filtros)) continue;

    const aproveitados: string[] = [];
    const faltantesEssenciais: string[] = [];
    const faltantesOpcionais: string[] = [];
    let salvaItemQueVaiVencer = false;

    for (const item of receita.ingredientes) {
      // O item exato ou um substituto explícito dele (corte específico
      // satisfaz o genérico; o contrário, nunca).
      const selecao = porId.get(item.ingredienteId)
        ?? item.substitutos?.map((id) => porId.get(id)).find(Boolean);
      // Quantidade aproximada insuficiente conta como faltante essencial.
      const quantidadeOk =
        selecao?.quantidadeAproximada === undefined ||
        selecao.quantidadeAproximada >= item.quantidade;
      if (selecao && quantidadeOk) {
        aproveitados.push(selecao.ingredienteId);
        if (selecao.usarPrimeiro) salvaItemQueVaiVencer = true;
      } else if (item.essencial) {
        faltantesEssenciais.push(item.ingredienteId);
      } else {
        faltantesOpcionais.push(item.ingredienteId);
      }
    }

    // Principal genérico também é satisfeito pelo corte/tipo específico
    // marcado (ex.: principal "frango" com peito marcado); principal
    // específico (sardinha, carne moída) só pelo item exato.
    const itemPrincipal = receita.ingredientes.find(
      (i) => i.ingredienteId === receita.principalId,
    );
    const principalFaltando = !porId.has(receita.principalId)
      && !(itemPrincipal?.substitutos ?? []).some((id) => porId.has(id));
    const totalEssenciais = receita.ingredientes.filter((i) => i.essencial).length;
    const essenciaisAproveitados = totalEssenciais - faltantesEssenciais.length;

    // Sem nenhum item aproveitado, a receita não ajuda quem está com a
    // geladeira quase vazia; ela fica fora dos resultados.
    if (aproveitados.length === 0) continue;

    // Filtro de faltantes máximos: 0 deixa só o que dá pra fazer agora,
    // 1 e 2 aceitam completar pouquinho. Sem filtro, qualquer camada.
    if (
      filtros.faltantesMaximos !== undefined
      && faltantesEssenciais.length > filtros.faltantesMaximos
    ) continue;

    let camada: MatchResult["camada"];
    if (!principalFaltando && faltantesEssenciais.length === 0) {
      camada = "agora";
    } else if (!principalFaltando && faltantesEssenciais.length <= 2) {
      camada = "quase-la";
    } else if (principalFaltando && essenciaisAproveitados >= Math.ceil(totalEssenciais / 2)) {
      camada = "vale-comprar";
    } else {
      continue;
    }

    let pontuacao =
      aproveitados.length * 20 -
      faltantesEssenciais.length * 15 -
      receita.minutos +
      (salvaItemQueVaiVencer ? 60 : 0);
    if (filtros.fitness === "emagrecer") pontuacao += Math.max(0, 600 - receita.caloriasEstimadas) / 10;
    if (filtros.fitness === "ganhar-massa") pontuacao += receita.proteinaEstimadaGramas * 2;
    if (filtros.fitness === "comer-melhor") pontuacao += receita.proteinaEstimadaGramas;

    const nome = (id: string) => INGREDIENTE_POR_ID.get(id)?.nome ?? id;
    const explicacao =
      camada === "agora"
        ? `Usa ${aproveitados.length} itens marcados e não falta nada essencial.`
        : camada === "quase-la"
          ? `Falta só: ${faltantesEssenciais.map(nome).join(", ")}.`
          : `Falta o principal: ${nome(receita.principalId)}.`;

    resultados.push({
      receita,
      camada,
      pontuacao,
      aproveitados,
      faltantesEssenciais,
      faltantesOpcionais,
      principalFaltando,
      salvaItemQueVaiVencer,
      explicacao: salvaItemQueVaiVencer
        ? `${explicacao} Salva o item que vai vencer.`
        : explicacao,
    });
  }

  const ordem = { agora: 0, "quase-la": 1, "vale-comprar": 2 } as const;
  return resultados.sort(
    (a, b) => ordem[a.camada] - ordem[b.camada] || b.pontuacao - a.pontuacao,
  );
}
