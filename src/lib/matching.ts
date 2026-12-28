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
import { INGREDIENTES, INGREDIENTE_POR_ID } from "../data/ingredients.js";
import type {
  Diet,
  MatchResult,
  Recipe,
  Restriction,
  SearchFilters,
  SelectedIngredient,
} from "../types.js";

/**
 * Básicos universais de cozinha: quase toda receita pede sal, óleo,
 * alho e cebola como essenciais, e tratá-los como bloqueio comum
 * esvaziava o resultado (ovo+frango+arroz+macarrão+feijão rendia só
 * 2 ideias, porque tomate+cebola+alho já estouravam o corte).
 * Com o interruptor ligado, eles são assumidos e nomeados na tela;
 * desligado, são faltante leve no limiar das camadas. Nunca contam
 * como item marcado nem como principal disponível.
 */
export const BASICOS_COZINHA: readonly string[] = [
  "sal",
  "azeite-oleo",
  "alho",
  "cebola",
];
const BASICO_COZINHA = new Set(BASICOS_COZINHA);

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
    const basicosAssumidos: string[] = [];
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
      } else if (
        item.essencial
        && filtros.assumirBasicosCozinha
        && BASICO_COZINHA.has(item.ingredienteId)
        && item.ingredienteId !== receita.principalId
      ) {
        // Básico assumido pelo interruptor visível: não bloqueia, mas
        // fica registrado para a tela nomear o que está assumindo.
        // Nunca vale para o principal nem conta como item marcado.
        basicosAssumidos.push(item.ingredienteId);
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
    // Sem nenhum item marcado aproveitado, a receita não ajuda quem
    // está com a geladeira quase vazia; ela fica fora dos resultados.
    // Básico assumido sozinho não traz receita nenhuma.
    if (aproveitados.length === 0) continue;

    // Faltantes que não são básico de cozinha: são os que pesam no
    // limiar das camadas. Alho/cebola/óleo/sal faltando não pode
    // esvaziar a lista de quem marcou 5 itens de verdade.
    const faltantesPesados = faltantesEssenciais.filter(
      (id) => !BASICO_COZINHA.has(id),
    );

    // Filtro de faltantes máximos escolhido pela pessoa continua
    // valendo sobre os faltantes reais (básico assumido não conta).
    if (
      filtros.faltantesMaximos !== undefined
      && faltantesEssenciais.length > filtros.faltantesMaximos
    ) continue;

    let camada: MatchResult["camada"];
    if (!principalFaltando && faltantesEssenciais.length === 0) {
      camada = "agora";
    } else if (
      !principalFaltando
      && (faltantesPesados.length <= 2 || faltantesEssenciais.length <= 3)
    ) {
      // "Quase lá" generoso: até 2 faltantes de verdade, ou até 3 no
      // total quando parte é básico de cozinha (tomate+cebola+alho
      // não pode sumir com galinhada, penne com frango e arroz com ovo).
      camada = "quase-la";
    } else if (principalFaltando && faltantesPesados.length <= 2) {
      // Falta o principal e no máximo mais um item de verdade:
      // comprando o principal (e completando pouquinho) destrava.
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
    const assumidos = basicosAssumidos.length
      ? ` Assumindo básico de cozinha: ${basicosAssumidos.map(nome).join(", ")}.`
      : "";
    const explicacao =
      (camada === "agora"
        ? `Usa ${aproveitados.length} ${aproveitados.length === 1 ? "item marcado" : "itens marcados"} e não falta nada essencial.`
        : camada === "quase-la"
          ? `Falta só: ${faltantesEssenciais.map(nome).join(", ")}.`
          : `Falta o principal: ${nome(receita.principalId)}${faltantesEssenciais.length > 1 ? ` (e ${faltantesEssenciais.filter((id) => id !== receita.principalId).map(nome).join(", ")})` : ""}.`)
      + assumidos;

    resultados.push({
      receita,
      camada,
      pontuacao,
      aproveitados,
      faltantesEssenciais,
      faltantesOpcionais,
      basicosAssumidos,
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

/** Item que, se a pessoa tiver, desbloqueia mais receitas. */
export interface ItemDesbloqueio {
  ingredienteId: string;
  /** Receitas novas que entram nos resultados com este item. */
  novasReceitas: number;
  /** Receitas que passam a ser "dá pra fazer agora" com este item. */
  novasAgora: number;
}

/**
 * Painel "Acrescentar para desbloquear": para cada item ainda não
 * marcado, mede de verdade quantas receitas entram e quantas viram
 * "agora" se ele for marcado — sem estimativa inventada. Básico já
 * assumido pelo interruptor não entra (já está contando); com o
 * interruptor desligado, básico aparece aqui como qualquer item.
 */
export function itensParaDesbloquear(
  receitas: Recipe[],
  selecionados: SelectedIngredient[],
  filtros: SearchFilters,
  limite = 6,
): ItemDesbloqueio[] {
  const marcados = new Set(selecionados.map((item) => item.ingredienteId));
  const atuais = combinarReceitas(receitas, selecionados, filtros);
  const idsAtuais = new Set(atuais.map((r) => r.receita.id));
  const agoraAtuais = new Set(
    atuais.filter((r) => r.camada === "agora").map((r) => r.receita.id),
  );

  const candidatos = INGREDIENTES.filter(
    (ingrediente) =>
      !marcados.has(ingrediente.id)
      && !(filtros.assumirBasicosCozinha && BASICO_COZINHA.has(ingrediente.id)),
  );

  return candidatos
    .map((ingrediente) => {
      const comItem = combinarReceitas(
        receitas,
        [...selecionados, { ingredienteId: ingrediente.id }],
        filtros,
      );
      return {
        ingredienteId: ingrediente.id,
        novasReceitas: comItem.filter((r) => !idsAtuais.has(r.receita.id)).length,
        novasAgora: comItem.filter(
          (r) => r.camada === "agora" && !agoraAtuais.has(r.receita.id),
        ).length,
      };
    })
    .filter((item) => item.novasReceitas > 0 || item.novasAgora > 0)
    .sort(
      (a, b) =>
        b.novasAgora - a.novasAgora
        || b.novasReceitas - a.novasReceitas
        || a.ingredienteId.localeCompare(b.ingredienteId),
    )
    .slice(0, limite);
}
