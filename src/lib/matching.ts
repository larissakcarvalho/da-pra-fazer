/**
 * Motor de combinação do Dá pra Fazer.
 *
 * Regras que não podem regredir:
 * 1. Nada vem pré-selecionado; só conta o que a pessoa marcou.
 * 2. Ingrediente principal não marcado nunca entra em "dá pra fazer agora".
 * 3. Equivalência automática é proibida: peixe não conta como sardinha.
 *    Só substituto explícito e coerente satisfaz item genérico da receita
 *    (patinho conta como "carne", nunca como "carne moída").
 * 4. Preparo declarado é a única ponte para o item específico: patinho
 *    marcado como "moído" satisfaz "carne moída" — um item só, contado
 *    uma vez e nomeado no card. Sem o preparo marcado, não satisfaz.
 */
import { INGREDIENTES, INGREDIENTE_POR_ID, normalizarTexto } from "../data/ingredients.js";
import type {
  Diet,
  MatchResult,
  Preparo,
  PreparoUsado,
  Recipe,
  Restriction,
  SearchFilters,
  SelectedIngredient,
} from "../types.js";

/**
 * Preparos que mudam o que um corte satisfaz, com os cortes elegíveis.
 * Moído: só cortes bovinos sem osso (o "carne moída" das receitas é
 * bovino; lombo suíno moído seria troca de espécie em silêncio).
 * Desfiado: frango já cozido e desfiado satisfaz "frango desfiado".
 * "Em cubos" ficou de fora de propósito: nenhuma receita pede item
 * "em cubos", então seria atributo sem efeito — botão que não faz nada.
 */
export const PREPAROS: Record<
  Preparo,
  { rotulo: string; satisfazId: string; cortes: readonly string[] }
> = {
  moido: {
    rotulo: "moído",
    satisfazId: "carne-moida",
    cortes: [
      "carne", "contrafile", "alcatra", "patinho", "acem", "musculo",
      "fraldinha", "picanha", "file-mignon",
    ],
  },
  desfiado: {
    rotulo: "desfiado",
    satisfazId: "frango-desfiado",
    cortes: ["frango", "peito-frango", "coxa-frango", "sobrecoxa"],
  },
};

/** Preparos que a pessoa pode declarar para este ingrediente. */
export function preparosDoIngrediente(ingredienteId: string): Preparo[] {
  return (Object.keys(PREPAROS) as Preparo[]).filter((preparo) =>
    PREPAROS[preparo].cortes.includes(ingredienteId),
  );
}

/**
 * Seleção marcada que satisfaz o item da receita pelo preparo
 * declarado (ex.: patinho com preparo "moído" para "carne-moida").
 * Corte inelegível ou sem preparo marcado nunca satisfaz.
 */
function selecaoPorPreparo(
  selecionados: SelectedIngredient[],
  itemReceitaId: string,
): SelectedIngredient | undefined {
  return selecionados.find(
    (selecao) =>
      selecao.preparo !== undefined
      && PREPAROS[selecao.preparo].satisfazId === itemReceitaId
      && PREPAROS[selecao.preparo].cortes.includes(selecao.ingredienteId),
  );
}

/**
 * Oportunidade de preparo para um faltante: a pessoa já marcou um corte
 * elegível, só não declarou o preparo. A tela oferece "Tenho moído"
 * em vez de mandar marcar carne moída como segundo item e duplicar a
 * quantidade do mesmo pedaço de carne.
 */
export function oportunidadePreparo(
  selecionados: SelectedIngredient[],
  faltanteId: string,
): { ingredienteId: string; preparo: Preparo } | undefined {
  for (const selecao of selecionados) {
    if (selecao.preparo) continue;
    const preparo = preparosDoIngrediente(selecao.ingredienteId).find(
      (p) => PREPAROS[p].satisfazId === faltanteId,
    );
    if (preparo) return { ingredienteId: selecao.ingredienteId, preparo };
  }
  return undefined;
}

/**
 * Preparos entendidos numa frase falada, para os itens já reconhecidos:
 * "patinho moído" declara o preparo no patinho. Só atribui quando há
 * um único corte elegível daquele preparo na frase (ou todos, se a
 * palavra vier no plural: "patinho e acém moídos"). "Carne moída"
 * sozinha não declara nada: ela já é o item carne-moida.
 */
export function preparosDaFala(
  frase: string,
  idsReconhecidos: string[],
): Map<string, Preparo> {
  const texto = ` ${normalizarTexto(frase)} `;
  const achados = new Map<string, Preparo>();
  const palavras: [Preparo, RegExp, RegExp][] = [
    ["moido", /\b(moido|moida)\b/, /\b(moidos|moidas)\b/],
    ["desfiado", /\b(desfiado|desfiada)\b/, /\b(desfiados|desfiadas)\b/],
  ];
  for (const [preparo, singular, plural] of palavras) {
    const elegiveis = idsReconhecidos.filter((id) =>
      PREPAROS[preparo].cortes.includes(id),
    );
    if (!elegiveis.length) continue;
    if (plural.test(texto)) {
      elegiveis.forEach((id) => achados.set(id, preparo));
    } else if (singular.test(texto) && elegiveis.length === 1) {
      achados.set(elegiveis[0]!, preparo);
    }
  }
  return achados;
}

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
    const preparosUsados: PreparoUsado[] = [];
    // Um item marcado satisfaz um item da receita, nunca dois: o
    // patinho moído é um pedaço só de carne, então não pode contar
    // como "carne moída" e como "carne" na mesma receita duplicando
    // a quantidade. O principal vem primeiro na lista e fica com ele.
    const selecoesUsadas = new Set<string>();
    let salvaItemQueVaiVencer = false;

    for (const item of receita.ingredientes) {
      // O item exato, o preparo declarado que o satisfaz (patinho
      // moído para carne moída) ou um substituto explícito dele
      // (corte específico satisfaz o genérico; o contrário, nunca).
      const porPreparo = selecaoPorPreparo(selecionados, item.ingredienteId);
      const selecao = [
        porId.get(item.ingredienteId),
        porPreparo,
        ...(item.substitutos ?? []).map((id) => porId.get(id)),
      ].find(
        (candidata) =>
          candidata !== undefined && !selecoesUsadas.has(candidata.ingredienteId),
      );
      // Quantidade aproximada insuficiente conta como faltante essencial.
      const quantidadeOk =
        selecao?.quantidadeAproximada === undefined ||
        selecao.quantidadeAproximada >= item.quantidade;
      if (selecao && quantidadeOk) {
        selecoesUsadas.add(selecao.ingredienteId);
        aproveitados.push(selecao.ingredienteId);
        if (selecao === porPreparo && selecao.preparo) {
          preparosUsados.push({
            ingredienteId: selecao.ingredienteId,
            preparo: selecao.preparo,
            satisfazId: item.ingredienteId,
          });
        }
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
    // específico (sardinha) só pelo item exato. Carne moída tem a ponte
    // do preparo declarado: patinho moído é o principal, nomeado.
    const itemPrincipal = receita.ingredientes.find(
      (i) => i.ingredienteId === receita.principalId,
    );
    const principalFaltando = !porId.has(receita.principalId)
      && !(itemPrincipal?.substitutos ?? []).some((id) => porId.has(id))
      && !selecaoPorPreparo(selecionados, receita.principalId);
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
    // Preparo nunca entra em silêncio: o card diz que o patinho entrou
    // moído, como um item só, no lugar da carne moída da receita.
    const preparos = preparosUsados.length
      ? ` ${preparosUsados.map((uso) =>
          `Entra como ${PREPAROS[uso.preparo].rotulo}: ${nome(uso.ingredienteId)} ${PREPAROS[uso.preparo].rotulo} conta como ${nome(uso.satisfazId).toLowerCase()}, um item só.`,
        ).join(" ")}`
      : "";
    const explicacao =
      (camada === "agora"
        ? `Usa ${aproveitados.length} ${aproveitados.length === 1 ? "item marcado" : "itens marcados"} e não falta nada essencial.`
        : camada === "quase-la"
          ? `Falta só: ${faltantesEssenciais.map(nome).join(", ")}.`
          : `Falta o principal: ${nome(receita.principalId)}${faltantesEssenciais.length > 1 ? ` (e ${faltantesEssenciais.filter((id) => id !== receita.principalId).map(nome).join(", ")})` : ""}.`)
      + assumidos + preparos;

    resultados.push({
      receita,
      camada,
      pontuacao,
      aproveitados,
      faltantesEssenciais,
      faltantesOpcionais,
      basicosAssumidos,
      preparosUsados,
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
