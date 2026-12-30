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
 * 5. Substituição só da lista dirigida e segura (SUBSTITUICOES_DIRIGIDAS),
 *    sempre nomeada no card ("trocando X por Y", com nota quando muda o
 *    cozimento) e nunca para o ingrediente principal: principal não
 *    marcado continua fora do "agora", com ou sem substituto em casa.
 * 6. Item excluído ("não tenho / não quero X") tira dos resultados toda
 *    receita que o contém, essencial ou opcional, e nunca entra por
 *    básico assumido nem por substituição.
 * 7. "Usar logo" é declaração da pessoa, sem validade inventada: cada
 *    item marcado assim e aproveitado sobe a receita no ranking, e o
 *    card nomeia quais itens ela aproveita.
 * 8. Quantidade aproximada menor que a pedida não satisfaz o item
 *    (marcou 1 ovo, a receita pede 4: fora do "agora"), mas também
 *    não vira "falta ovo" em silêncio: o resultado registra a
 *    quantidade curta e a explicação avisa quanto tem e quanto pede,
 *    para a pessoa reduzir a porção ou completar.
 */
import { INGREDIENTES, INGREDIENTE_POR_ID, normalizarTexto } from "../data/ingredients.js";
import type {
  Diet,
  MatchResult,
  Preparo,
  PreparoUsado,
  QuantidadeInsuficiente,
  Recipe,
  Restriction,
  SearchFilters,
  SelectedIngredient,
  SubstituicaoUsada,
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
 * Substituições dirigidas e seguras: pares fechados, revisados um a um,
 * em que o item marcado ("para") pode entrar no lugar do item da
 * receita ("de") sem estragar o prato. Não é equivalência automática:
 * fora desta lista, nada substitui nada. Quando a troca muda o
 * cozimento, a nota curta vai junto no card (ex.: iogurte no lugar de
 * creme de leite entra fora do fogo, senão talha). Troca que só funciona
 * num contexto (farinha de trigo por amido em bolo, tomate por molho em
 * salada) ficou de fora de propósito.
 */
export const SUBSTITUICOES_DIRIGIDAS: readonly SubstituicaoUsada[] = [
  // Laticínios cremosos: o ponto de atenção é o calor e o sal.
  { deId: "creme-de-leite", paraId: "iogurte", nota: "mistura com o fogo desligado: iogurte talha se ferver" },
  { deId: "creme-de-leite", paraId: "requeijao", nota: "fica mais encorpado e salgado: reduz o sal" },
  { deId: "iogurte", paraId: "creme-de-leite", nota: "fica mais gorduroso e menos ácido" },
  { deId: "requeijao", paraId: "creme-de-leite", nota: "fica mais ralo: reduz um pouco no fogo" },
  { deId: "requeijao", paraId: "iogurte", nota: "mais ácido e ralo: mistura fora do fogo" },
  { deId: "leite", paraId: "leite-sem-lactose" },
  { deId: "leite", paraId: "leite-po", nota: "dissolve o leite em pó em água morna antes de usar" },
  { deId: "leite", paraId: "leite-coco", nota: "muda o sabor: fica com gosto de coco" },
  { deId: "leite-coco", paraId: "leite", nota: "perde o sabor de coco do prato" },
  // Gorduras de refogar/assar: manteiga queima antes do óleo.
  { deId: "manteiga", paraId: "azeite-oleo", nota: "para refogar e assar salgado funciona; em bolo muda a textura" },
  { deId: "azeite-oleo", paraId: "manteiga", nota: "manteiga queima mais fácil: fogo médio-baixo" },
  // Margarina e manteiga: mesma função na frigideira e no bolo, sabor
  // diferente. As flags são as mesmas (margarina pode levar leite), então
  // a troca nunca fura filtro de dieta nem de restrição.
  { deId: "manteiga", paraId: "margarina", nota: "funciona igual na frigideira e no bolo; o sabor fica menos amanteigado" },
  { deId: "margarina", paraId: "manteiga", nota: "manteiga queima mais fácil: fogo médio-baixo" },
  // Cítricos de comer e de suco: mexerica é mais doce e menos ácida.
  { deId: "laranja", paraId: "mexerica", nota: "mexerica é mais doce e menos ácida: prova e acerta o açúcar" },
  { deId: "mexerica", paraId: "laranja", nota: "laranja é mais ácida: pode pedir um pouco mais de açúcar" },
  // Raízes de cozinhar parecidas: cará e inhame trocam em sopa e cozido.
  // Banana-da-terra NÃO troca com banana comum (uma é de fritar/cozinhar,
  // a outra de comer crua) e farofa pronta não troca com farinha crua.
  { deId: "inhame", paraId: "cara", nota: "cará cozinha um pouco mais rápido: fica de olho no ponto" },
  { deId: "cara", paraId: "inhame", nota: "inhame demora um pouco mais e engrossa mais o caldo" },
  // Queijos fatiáveis/raláveis parecidos; coalho não derrete igual.
  { deId: "queijo-mussarela", paraId: "queijo-prato" },
  { deId: "queijo-prato", paraId: "queijo-mussarela" },
  { deId: "queijo-mussarela", paraId: "queijo-coalho", nota: "coalho gratina menos e fica firme, não derrete igual" },
  { deId: "queijo-minas", paraId: "ricota", nota: "ricota é mais seca e esfarela mais" },
  { deId: "ricota", paraId: "queijo-minas" },
  // Ácidos e doces: intensidade diferente pede ajuste de quantidade.
  { deId: "limao", paraId: "vinagre", nota: "usa menos: vinagre é mais ácido, e entra no fim" },
  { deId: "vinagre", paraId: "limao", nota: "limão é mais suave: prova e acerta a acidez" },
  { deId: "acucar", paraId: "mel", nota: "mel adoça e doura mais: usa um pouco menos" },
  { deId: "mel", paraId: "acucar", nota: "perde o perfume do mel; adoça a gosto" },
  // Tomate concentrado × molho pronto: concentração oposta.
  { deId: "molho-tomate", paraId: "extrato-tomate", nota: "extrato é concentrado: dilui com água e acerta sal e açúcar" },
  { deId: "extrato-tomate", paraId: "molho-tomate", nota: "molho é mais ralo: deixa reduzir um pouco mais no fogo" },
  // Bases com tempo de cozimento diferente, dito na nota.
  { deId: "arroz", paraId: "arroz-integral", nota: "integral leva mais tempo e mais água" },
  { deId: "arroz-integral", paraId: "arroz", nota: "arroz branco cozinha mais rápido: fica de olho na água" },
  { deId: "macarrao", paraId: "macarrao-instantaneo", nota: "cozinha bem mais rápido: entra no fim, sem o tempero do pacotinho" },
  { deId: "milho", paraId: "milho-lata", nota: "milho de lata já vem cozido: entra no fim" },
  { deId: "milho-lata", paraId: "milho", nota: "milho fresco precisa cozinhar antes de entrar" },
  { deId: "mandioca", paraId: "batata", nota: "batata cozinha mais rápido: entra depois dos outros itens" },
  { deId: "batata", paraId: "mandioquinha", nota: "mandioquinha cozinha mais rápido e desmancha mais" },
  // Chocolate e derivados: açúcar e amargor mudam.
  { deId: "chocolate", paraId: "cacau", nota: "cacau é amargo: adoça a gosto" },
  { deId: "chocolate", paraId: "achocolatado", nota: "achocolatado já tem açúcar: reduz o açúcar da receita" },
  { deId: "cacau", paraId: "achocolatado", nota: "achocolatado já tem açúcar: reduz o açúcar da receita" },
  // Frios fatiados parecidos e farinha de empanar.
  { deId: "presunto", paraId: "peito-peru-fatiado" },
  { deId: "peito-peru-fatiado", paraId: "presunto" },
  { deId: "farinha-rosca", paraId: "farinha-mandioca", nota: "empana mais crocante e dourado" },
  { deId: "amido-milho", paraId: "farinha-trigo", nota: "engrossa menos e deixa o molho opaco: dissolve bem e cozinha 1 minuto a mais" },
];

/**
 * Substituição dirigida disponível para um item da receita, dado o que
 * a pessoa marcou: devolve a troca (com nota) ou nada. Item excluído
 * nunca entra como substituto, e a ordem da lista é a preferência.
 */
export function substituicaoDirigida(
  itemReceitaId: string,
  marcados: ReadonlySet<string>,
  excluidos: ReadonlySet<string> = new Set(),
): SubstituicaoUsada | undefined {
  return SUBSTITUICOES_DIRIGIDAS.find(
    (troca) =>
      troca.deId === itemReceitaId
      && marcados.has(troca.paraId)
      && !excluidos.has(troca.paraId),
  );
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
  const excluidos = new Set(filtros.excluidos ?? []);
  const resultados: MatchResult[] = [];

  for (const receita of receitas) {
    if (!passaNosFiltros(receita, filtros)) continue;
    // "Não tenho / não quero X": receita que contém item excluído sai
    // dos resultados, seja ele essencial ou opcional. Vale também para
    // básico de cozinha: excluir cebola vence o interruptor de básicos.
    if (receita.ingredientes.some((item) => excluidos.has(item.ingredienteId))) continue;

    const aproveitados: string[] = [];
    const faltantesEssenciais: string[] = [];
    const faltantesOpcionais: string[] = [];
    const basicosAssumidos: string[] = [];
    const preparosUsados: PreparoUsado[] = [];
    const substituicoesUsadas: SubstituicaoUsada[] = [];
    const itensUsarLogo: string[] = [];
    const quantidadesInsuficientes: QuantidadeInsuficiente[] = [];
    // Um item marcado satisfaz um item da receita, nunca dois: o
    // patinho moído é um pedaço só de carne, então não pode contar
    // como "carne moída" e como "carne" na mesma receita duplicando
    // a quantidade. O principal vem primeiro na lista e fica com ele.
    const selecoesUsadas = new Set<string>();

    for (const item of receita.ingredientes) {
      // O item exato, o preparo declarado que o satisfaz (patinho
      // moído para carne moída), um substituto explícito dele (corte
      // específico satisfaz o genérico; o contrário, nunca) ou, por
      // último, uma substituição dirigida e segura marcada pela pessoa
      // (iogurte no lugar de creme de leite), sempre nomeada no card.
      // Substituição dirigida nunca vale para o ingrediente principal:
      // principal não marcado não entra em "agora" por troca nenhuma.
      // Item excluído não entra por nenhuma dessas pontes.
      const porPreparo = selecaoPorPreparo(selecionados, item.ingredienteId);
      const trocaDirigida = item.ingredienteId === receita.principalId
        ? undefined
        : SUBSTITUICOES_DIRIGIDAS.find(
            (troca) =>
              troca.deId === item.ingredienteId
              && porId.has(troca.paraId)
              && !excluidos.has(troca.paraId)
              && !selecoesUsadas.has(troca.paraId),
          );
      const candidatas: (SelectedIngredient | undefined)[] = [
        porId.get(item.ingredienteId),
        porPreparo,
        ...(item.substitutos ?? []).map((id) => porId.get(id)),
        trocaDirigida ? porId.get(trocaDirigida.paraId) : undefined,
      ];
      // Quantidade aproximada insuficiente não satisfaz: a próxima
      // candidata (preparo, substituto, troca) ainda pode satisfazer.
      const selecao = candidatas.find(
        (candidata): candidata is SelectedIngredient =>
          candidata !== undefined
          && !excluidos.has(candidata.ingredienteId)
          && !selecoesUsadas.has(candidata.ingredienteId)
          && (candidata.quantidadeAproximada === undefined
            || candidata.quantidadeAproximada >= item.quantidade),
      );
      if (!selecao) {
        // Nenhuma candidata satisfez. Se alguma estava marcada mas em
        // quantidade curta, registra para o aviso: é diferente de não
        // ter o item, e o card precisa dizer isso com os números.
        const curta = candidatas.find(
          (candidata): candidata is SelectedIngredient =>
            candidata !== undefined
            && !excluidos.has(candidata.ingredienteId)
            && !selecoesUsadas.has(candidata.ingredienteId)
            && candidata.quantidadeAproximada !== undefined
            && candidata.quantidadeAproximada < item.quantidade,
        );
        if (curta) {
          quantidadesInsuficientes.push({
            ingredienteId: item.ingredienteId,
            marcadoId: curta.ingredienteId,
            tem: curta.quantidadeAproximada!,
            precisa: item.quantidade,
            unidade: item.unidade,
            essencial: item.essencial,
          });
        }
      }
      if (selecao) {
        selecoesUsadas.add(selecao.ingredienteId);
        aproveitados.push(selecao.ingredienteId);
        if (selecao === porPreparo && selecao.preparo) {
          preparosUsados.push({
            ingredienteId: selecao.ingredienteId,
            preparo: selecao.preparo,
            satisfazId: item.ingredienteId,
          });
        }
        if (trocaDirigida && selecao.ingredienteId === trocaDirigida.paraId
          && selecao.ingredienteId !== item.ingredienteId) {
          substituicoesUsadas.push(trocaDirigida);
        }
        if (selecao.usarPrimeiro) itensUsarLogo.push(selecao.ingredienteId);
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
    // Básico assumido sozinho não traz receita nenhuma. Exceção: item
    // marcado em quantidade curta (1 ovo para receita de 4) mantém a
    // receita visível com o aviso, em vez de sumir sem explicação.
    if (aproveitados.length === 0 && quantidadesInsuficientes.length === 0) continue;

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

    // "Usar logo": cada item marcado assim e aproveitado pesa no
    // ranking (não é bônus único): receita que salva dois itens sobe
    // mais que a que salva um. Sem data nem validade inventada.
    let pontuacao =
      aproveitados.length * 20 -
      faltantesEssenciais.length * 15 -
      receita.minutos +
      itensUsarLogo.length * 60;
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
    // Substituição nunca entra em silêncio: o card diz "trocando X por
    // Y" e, quando a troca muda o cozimento, a nota curta de preparo.
    const trocas = substituicoesUsadas.length
      ? ` ${substituicoesUsadas.map((troca) =>
          `Trocando ${nome(troca.deId).toLowerCase()} por ${nome(troca.paraId).toLowerCase()}${troca.nota ? ` — ${troca.nota}` : ""}.`,
        ).join(" ")}`
      : "";
    // Quantidade curta nomeada com números: "você marcou 1 unidades de
    // ovo e a receita pede 4 unidades". Sem isso, o card dizia só
    // "falta ovo" para quem tinha ovo em casa, só não o bastante.
    const formatarQtd = (valor: number) =>
      String(Math.round(valor * 100) / 100).replace(".", ",");
    const curtas = quantidadesInsuficientes.length
      ? ` Quantidade curta: ${quantidadesInsuficientes.map((curta) =>
          `você marcou ${formatarQtd(curta.tem)} ${curta.unidade} de ${nome(curta.marcadoId).toLowerCase()} e a receita pede ${formatarQtd(curta.precisa)} ${curta.unidade}`,
        ).join("; ")} — dá pra reduzir a porção ou completar.`
      : "";
    const usarLogo = itensUsarLogo.length
      ? ` Usa logo: ${itensUsarLogo.map((id) => nome(id).toLowerCase()).join(", ")} — priorizada porque você marcou pra usar logo.`
      : "";
    // Faltante que é só quantidade curta não entra no "falta só": a
    // pessoa tem o item, e o aviso de quantidade curta (abaixo) é
    // quem explica. Os demais faltantes continuam nomeados aqui.
    const idsCurtos = new Set(quantidadesInsuficientes.map((c) => c.ingredienteId));
    const faltantesReais = faltantesEssenciais.filter((id) => !idsCurtos.has(id));
    const explicacao =
      (camada === "agora"
        ? `Usa ${aproveitados.length} ${aproveitados.length === 1 ? "item marcado" : "itens marcados"} e não falta nada essencial.`
        : camada === "quase-la"
          ? (faltantesReais.length
              ? `Falta só: ${faltantesReais.map(nome).join(", ")}.`
              : "Você tem os itens, mas algum está em quantidade menor que a pedida.")
          : `Falta o principal: ${nome(receita.principalId)}${faltantesReais.filter((id) => id !== receita.principalId).length ? ` (e ${faltantesReais.filter((id) => id !== receita.principalId).map(nome).join(", ")})` : ""}.`)
      + assumidos + preparos + trocas + curtas + usarLogo;

    resultados.push({
      receita,
      camada,
      pontuacao,
      aproveitados,
      faltantesEssenciais,
      faltantesOpcionais,
      basicosAssumidos,
      preparosUsados,
      substituicoesUsadas,
      principalFaltando,
      salvaItemQueVaiVencer: itensUsarLogo.length > 0,
      itensUsarLogo,
      quantidadesInsuficientes,
      explicacao,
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

  const excluidos = new Set(filtros.excluidos ?? []);
  const candidatos = INGREDIENTES.filter(
    (ingrediente) =>
      !marcados.has(ingrediente.id)
      // Item excluído ("não tenho / não quero") nunca é sugerido de volta.
      && !excluidos.has(ingrediente.id)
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
