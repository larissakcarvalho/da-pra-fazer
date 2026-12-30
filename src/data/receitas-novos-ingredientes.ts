/**
 * Receitas dos ingredientes que entraram no catálogo em 30/12/2026:
 * margarina, mexerica/tangerina, banana-da-terra, farofa pronta e cará.
 * São itens comuns da casa brasileira que faltavam como itens próprios —
 * margarina não é manteiga, banana-da-terra não é banana de comer crua e
 * farofa pronta não é farinha de mandioca crua, então cada um ganhou
 * receitas honestas que usam o item de verdade, com redação própria.
 *
 * Mesmo formato das outras expansões: a definição curta guarda título,
 * ingredientes e tempo; passos, temperos, panelas e dificuldade próprios
 * de cada prato moram em DETALHES_NOVOS_INGREDIENTES. Quantidades vêm do
 * catálogo de ingredients.ts e calorias/proteína são estimativas por
 * porção somadas dos ingredientes essenciais, nunca promessa de resultado.
 *
 * Foto: estas receitas ainda não têm foto própria do prato, então usam a
 * foto ilustrativa da categoria com o selo honesto "foto ilustrativa"
 * (src/lib/recipe-image.ts) — nunca foto de outro prato como se fosse delas.
 */
import type { Meal, Recipe, RecipeIngredient } from "../types.js";
import { INGREDIENTE_POR_ID } from "./ingredients.js";
import type { DetalheReceita } from "./detalhes-receitas.js";

/**
 * Estimativa de energia e proteína da quantidade padrão de cada
 * ingrediente usado aqui (total para 2 porções, antes de dividir), nos
 * mesmos valores aproximados das outras expansões: servem para comparar
 * receitas entre si, não para contar caloria com precisão.
 */
const NUTRICAO_PADRAO: Record<string, [number, number]> = {
  margarina: [200, 0], manteiga: [200, 0], ovo: [280, 24],
  leite: [225, 12], "queijo-coalho": [384, 26], frango: [520, 92],
  tomate: [44, 2], cebola: [44, 1], alho: [13, 1], cenoura: [50, 1],
  pimentao: [31, 1], "cheiro-verde": [10, 1], alface: [15, 1],
  couve: [50, 4], banana: [210, 2], "banana-da-terra": [440, 3],
  mexerica: [135, 2], maca: [95, 0], cara: [390, 6],
  cuscuz: [430, 9], "farinha-trigo": [455, 12], "farofa-pronta": [400, 3],
  "feijao-fradinho": [440, 28], acucar: [192, 0], mel: [128, 0],
  "azeite-oleo": [240, 0], "leite-coco": [460, 4], fermento: [0, 0],
};

/** Estimativa por porção somando os ingredientes essenciais. */
function estimativas(ingredientes: RecipeIngredient[], porcoes: number): [number, number] {
  let calorias = 0;
  let proteina = 0;
  for (const item of ingredientes.filter((i) => i.essencial)) {
    const nutricao = NUTRICAO_PADRAO[item.ingredienteId];
    if (!nutricao) throw new Error(`Sem estimativa nutricional para ${item.ingredienteId}`);
    calorias += nutricao[0];
    proteina += nutricao[1];
  }
  // Calorias arredondadas de 5 em 5 para não fingir precisão que não existe.
  return [Math.round(calorias / porcoes / 5) * 5, Math.round(proteina / porcoes)];
}

/**
 * Substitutos explícitos e coerentes, nos mesmos termos das outras
 * expansões: corte específico satisfaz o genérico, nunca o contrário.
 * Margarina no lugar de manteiga (e vice-versa) entra pela lista dirigida
 * de src/lib/matching.ts, nomeada no card — não por aqui.
 */
const SUBSTITUTOS: Record<string, string[]> = {
  frango: ["frango-inteiro", "peito-frango", "coxa-frango", "sobrecoxa", "asa-frango"],
  "queijo-coalho": ["queijo-minas"],
  leite: ["leite-sem-lactose"],
  couve: ["repolho"],
  "cheiro-verde": ["cebolinha"],
  alho: ["alho-po"],
  cebola: ["cebola-po"],
};

interface ReceitaCurta {
  titulo: string;
  refeicoes: Meal[];
  minutos: number;
  principalId: string;
  essenciais: string[];
  opcionais: string[];
  adaptada: boolean;
}

const CULINARIA = "brasileira do dia a dia";

/** As 10 receitas: duas para cada ingrediente novo. */
const DEFINICOES: ReceitaCurta[] = [
  { titulo: "Bolo simples de margarina", refeicoes: ["cafe-da-manha", "lanche", "doce"], minutos: 40, principalId: "margarina", essenciais: ["farinha-trigo", "ovo", "acucar", "fermento", "leite"], opcionais: ["canela", "coco-ralado"], adaptada: false },
  { titulo: "Cuscuz com ovo mexido e margarina", refeicoes: ["cafe-da-manha", "janta"], minutos: 15, principalId: "cuscuz", essenciais: ["ovo", "margarina"], opcionais: ["queijo-coalho", "cafe"], adaptada: false },
  { titulo: "Salada de frutas com mexerica e banana", refeicoes: ["cafe-da-manha", "lanche"], minutos: 10, principalId: "mexerica", essenciais: ["banana", "maca", "mel"], opcionais: ["mamao", "morango", "canela"], adaptada: false },
  { titulo: "Salada de mexerica, alface e cenoura", refeicoes: ["almoco", "janta"], minutos: 12, principalId: "mexerica", essenciais: ["alface", "cenoura", "azeite-oleo"], opcionais: ["rucula", "cebola"], adaptada: false },
  { titulo: "Banana-da-terra frita com queijo coalho", refeicoes: ["cafe-da-manha", "lanche", "janta"], minutos: 15, principalId: "banana-da-terra", essenciais: ["queijo-coalho", "azeite-oleo"], opcionais: ["canela", "acucar"], adaptada: false },
  { titulo: "Moqueca de banana-da-terra", refeicoes: ["almoco", "janta"], minutos: 30, principalId: "banana-da-terra", essenciais: ["leite-coco", "tomate", "cebola", "pimentao"], opcionais: ["dende", "cheiro-verde", "arroz"], adaptada: true },
  { titulo: "Farofa pronta com ovo e cebola", refeicoes: ["almoco", "janta"], minutos: 12, principalId: "farofa-pronta", essenciais: ["ovo", "cebola", "margarina"], opcionais: ["cheiro-verde", "bacon"], adaptada: false },
  { titulo: "Feijão fradinho com couve e farofa pronta", refeicoes: ["almoco", "janta"], minutos: 20, principalId: "feijao-fradinho", essenciais: ["couve", "farofa-pronta", "alho"], opcionais: ["linguica", "mexerica"], adaptada: false },
  { titulo: "Cará cozido com manteiga e cheiro-verde", refeicoes: ["cafe-da-manha", "janta"], minutos: 25, principalId: "cara", essenciais: ["manteiga", "cheiro-verde"], opcionais: ["queijo-coalho", "cafe"], adaptada: false },
  { titulo: "Sopa de cará com frango e cenoura", refeicoes: ["almoco", "janta"], minutos: 35, principalId: "cara", essenciais: ["frango", "cenoura", "cebola", "alho"], opcionais: ["cheiro-verde"], adaptada: false },
];

/** Detalhes próprios de cada receita, indexados pelo título exato. */
export const DETALHES_NOVOS_INGREDIENTES: Record<string, DetalheReceita> = {
  "Bolo simples de margarina": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      { nome: "pitada de sal na massa", quantidade: "1 pitada", momento: "junto com a farinha", essencial: false, substituicao: "pode omitir, mas o sal realça o doce" },
      { nome: "canela em pó para polvilhar", quantidade: "1 colher de chá", momento: "por cima do bolo ainda morno", essencial: false, substituicao: "açúcar com cacau, uma colher de sopa" },
      { nome: "essência de baunilha", quantidade: "1 colher de chá", momento: "na massa, antes da farinha", essencial: false, substituicao: "raspas de limão ou de mexerica" },
    ],
    passos: [
      "Deixe a margarina fora da geladeira por uns 20 minutos para amolecer; margarina gelada não bate direito e o bolo fica pesado.",
      "Bata a margarina com o açúcar até virar um creme claro, junte os ovos um a um e depois o leite, misturando bem a cada adição.",
      "Peneire a farinha com o fermento por cima e mexa só até sumir a farinha seca; mexer demais deixa o bolo borrachudo.",
      "Despeje em forma untada e enfarinhada e asse a 180 °C por 30 a 35 minutos, até o palito sair limpo do centro.",
      "Espere 10 minutos antes de desenformar, porque bolo de margarina quente quebra fácil; sirva morno ou em temperatura ambiente.",
    ],
  },
  "Cuscuz com ovo mexido e margarina": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      { nome: "sal na água do flocão", quantidade: "1 colher de chá rasa", momento: "ao hidratar o cuscuz", essencial: true, substituicao: "sal só no ovo, se preferir controlar" },
      { nome: "pimenta-do-reino no ovo", quantidade: "1 pitada", momento: "com o ovo ainda mole na frigideira", essencial: false, substituicao: "páprica doce, uma pitada" },
      { nome: "cheiro-verde picado", quantidade: "1 colher de sopa", momento: "por cima do cuscuz pronto", essencial: false, substituicao: "cebolinha picada" },
    ],
    passos: [
      "Hidrate o flocão de milho com água e o sal até ficar como areia molhada e deixe descansar 5 minutos para o grão inchar.",
      "Cozinhe no vapor na cuscuzeira ou em peneira sobre panela com água por 8 a 10 minutos, até firmar e soltar fácil da forma.",
      "Enquanto o cuscuz cozinha, derreta metade da margarina em frigideira antiaderente em fogo baixo e mexa os ovos devagar, tirando do fogo ainda cremosos.",
      "Desenforme o cuscuz num prato, abra uma cavidade no meio com a colher e coloque o resto da margarina para derreter no calor dele.",
      "Sirva o ovo mexido por cima ou ao lado, com café passado se tiver; cuscuz bom é cuscuz comido na hora, ainda soltando vapor.",
    ],
  },
  "Salada de frutas com mexerica e banana": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      { nome: "mel para adoçar", quantidade: "2 colheres de sopa", momento: "por cima das frutas já cortadas", essencial: true, substituicao: "açúcar, 1 colher de sopa, ou nada se a fruta estiver doce" },
      { nome: "suco de limão para não escurecer", quantidade: "suco de 1/2 limão", momento: "sobre a banana e a maçã cortadas", essencial: false, substituicao: "suco da própria mexerica" },
      { nome: "folhas de hortelã", quantidade: "6 folhas", momento: "rasgadas por cima ao servir", essencial: false, substituicao: "canela em pó, uma pitada" },
    ],
    passos: [
      "Descasque as mexericas, separe os gomos e tire as sementes e o máximo dos fiapos brancos, que amargam a salada.",
      "Corte a banana em rodelas e a maçã em cubinhos com casca, e junte tudo numa tigela grande.",
      "Regue com o suco de limão e misture com cuidado para a banana e a maçã não escurecerem enquanto você termina.",
      "Adicione o mel, misture de novo e prove: mexerica doce pede menos mel, mexerica azedinha pede um fio a mais.",
      "Leve à geladeira por 15 minutos se der tempo; gelada, a salada fica mais refrescante e o caldo das frutas se forma.",
    ],
  },
  "Salada de mexerica, alface e cenoura": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      { nome: "sal no molho", quantidade: "1/2 colher de chá", momento: "dissolvido no suco de mexerica do molho", essencial: true, substituicao: "sal só na hora de comer, provando antes" },
      { nome: "pimenta-do-reino moída na hora", quantidade: "1 pitada", momento: "sobre a salada montada", essencial: false, substituicao: "pimenta calabresa, uma pitada bem pequena" },
      { nome: "vinagre de maçã", quantidade: "1 colher de chá", momento: "no molho, se a mexerica estiver muito doce", essencial: false, substituicao: "suco de limão, 1 colher de chá" },
    ],
    passos: [
      "Descasque duas mexericas, separe os gomos, tire as sementes e corte cada gomo ao meio para não estourar na boca de uma vez.",
      "Esprema a terceira mexerica e misture o suco com o azeite ou óleo, o sal e a pimenta: é o molho, agridoce e sem precisar de limão.",
      "Rasgue as folhas de alface com a mão em pedaços grandes e rale a cenoura no ralo grosso.",
      "Monte numa travessa com a alface embaixo, a cenoura por cima e os gomos de mexerica espalhados, para aparecerem.",
      "Regue com o molho só na hora de servir, senão a alface murcha; misture à mesa, na frente de quem vai comer.",
    ],
  },
  "Banana-da-terra frita com queijo coalho": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      { nome: "canela em pó", quantidade: "1 colher de chá", momento: "polvilhada sobre a banana ainda quente", essencial: false, substituicao: "açúcar com canela, 1 colher de sopa" },
      { nome: "pitada de sal no queijo", quantidade: "1 pitada", momento: "só se o coalho estiver sem sal", essencial: false, substituicao: "o próprio sal do queijo costuma bastar" },
    ],
    passos: [
      "Escolha banana-da-terra bem madura, com a casca amarela e manchas pretas: verde ela fica travosa e não adoça na fritura.",
      "Descasque e corte em fatias grossas no sentido do comprimento, com cerca de 1 cm, para não desmanchar na frigideira.",
      "Aqueça o óleo em frigideira antiaderente em fogo médio e frite as fatias 2 a 3 minutos de cada lado, até dourar e caramelizar as bordas.",
      "Na mesma frigideira, grelhe as fatias de queijo coalho por 1 minuto de cada lado, só até marcar e amolecer por dentro.",
      "Sirva a banana quente com o queijo por cima ou ao lado e a canela polvilhada; é café da manhã e janta leve ao mesmo tempo.",
    ],
  },
  "Moqueca de banana-da-terra": {
    panelas: 1, dificuldade: "media",
    temperos: [
      { nome: "azeite de dendê", quantidade: "1 colher de sopa", momento: "no refogado, antes do leite de coco", essencial: false, substituicao: "sem dendê ela fica mais leve, tipo moqueca capixaba" },
      { nome: "sal no molho", quantidade: "1 colher de chá rasa", momento: "provando depois que o leite de coco entra", essencial: true, substituicao: "sal aos poucos, porque o molho reduz" },
      { nome: "coentro fresco", quantidade: "1/2 maço picado", momento: "no fim, com o fogo desligado", essencial: false, substituicao: "cheiro-verde ou salsinha, para quem não gosta de coentro" },
      { nome: "pimenta dedo-de-moça", quantidade: "1 unidade sem sementes", momento: "picada no refogado", essencial: false, substituicao: "molho de pimenta à mesa, para cada um dosar" },
    ],
    passos: [
      "Corte as bananas-da-terra maduras mas firmes em rodelas grossas de 2 cm; se estiverem moles demais, desmancham no molho.",
      "Refogue a cebola e o pimentão em rodelas no azeite ou óleo (e no dendê, se usar) por 3 minutos, até murchar sem dourar.",
      "Junte o tomate picado e cozinhe mais 3 minutos, até virar um molho rústico e o tomate perder o gosto de cru.",
      "Acomode as rodelas de banana sobre o refogado, despeje o leite de coco, tampe e cozinhe em fogo baixo por 10 minutos, sem mexer muito para não quebrar.",
      "Prove o sal, desligue o fogo, espalhe o coentro ou cheiro-verde e sirva com arroz branco, que puxa o molho todo.",
    ],
  },
  "Farofa pronta com ovo e cebola": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      { nome: "sal com cuidado", quantidade: "1 pitada, provando", momento: "no ovo, porque a farofa pronta já vem temperada", essencial: false, substituicao: "sem sal nenhum, se a farofa for bem salgada" },
      { nome: "pimenta-do-reino", quantidade: "1 pitada", momento: "com o ovo ainda mole", essencial: false, substituicao: "páprica defumada, uma pitada" },
      { nome: "cheiro-verde picado", quantidade: "2 colheres de sopa", momento: "no fim, fora do fogo", essencial: false, substituicao: "cebolinha picada" },
    ],
    passos: [
      "Derreta a margarina em frigideira grande em fogo médio e refogue a cebola em fatias finas até ficar transparente e levemente dourada.",
      "Quebre os ovos direto na frigideira, tempere com a pimenta e mexa devagar, deixando pedaços grandes de ovo cozido.",
      "Quando o ovo estiver quase firme, abaixe o fogo e despeje a farofa pronta por cima, misturando para ela absorver a margarina.",
      "Mexa por 1 a 2 minutos só para aquecer e deixar a farofa soltinha; farofa pronta já vem torrada e queima se esquecer no fogo.",
      "Prove antes de salgar, porque a farofa de pacote já traz sal, finalize com cheiro-verde e sirva como acompanhamento ou prato principal com feijão.",
    ],
  },
  "Feijão fradinho com couve e farofa pronta": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      { nome: "sal no feijão", quantidade: "1 colher de chá rasa", momento: "depois de refogar o alho, provando o caldo", essencial: true, substituicao: "sal aos poucos, a farofa pronta também salga o prato" },
      { nome: "folha de louro", quantidade: "1 folha", momento: "cozinhando junto com o feijão", essencial: false, substituicao: "cominho, 1/2 colher de chá" },
      { nome: "pimenta calabresa", quantidade: "1 pitada", momento: "no refogado do alho", essencial: false, substituicao: "molho de pimenta à mesa" },
    ],
    passos: [
      "Se o feijão fradinho ainda estiver cru, cozinhe em água com o louro até ficar macio mas inteiro, uns 25 minutos; se já estiver cozido, só aqueça.",
      "Refogue o alho picado em um fio de óleo até dourar de leve e misture ao feijão escorrido, com um pouco do caldo para não secar.",
      "Corte a couve em tirinhas finas e refogue rápido na mesma panela quente, 2 minutos, só até murchar e ficar verde viva.",
      "Monte no prato com o feijão de um lado, a couve do outro e a farofa pronta por cima do feijão, sem misturar tudo antes.",
      "Sirva com gomos de mexerica ao lado se tiver: o azedinho corta a gordura e faz o papel da laranja da feijoada.",
    ],
  },
  "Cará cozido com manteiga e cheiro-verde": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      { nome: "sal na água do cozimento", quantidade: "1 colher de chá", momento: "na água, antes de o cará entrar", essencial: true, substituicao: "sal só na manteiga derretida, provando" },
      { nome: "pimenta-do-reino", quantidade: "1 pitada", momento: "sobre o cará já com manteiga", essencial: false, substituicao: "páprica doce, uma pitada" },
    ],
    passos: [
      "Descasque o cará com faca afiada tirando toda a casca marrom, porque ela amarga; corte em pedaços grandes, de uns 4 cm.",
      "Cozinhe em água fervente com sal por 15 a 20 minutos, até o garfo entrar fácil mas o pedaço ainda segurar o formato.",
      "Escorra bem e volte o cará quente para a panela vazia por 1 minuto, para secar a superfície e a manteiga grudar melhor.",
      "Coloque a manteiga por cima e tampe por 2 minutos, deixando derreter no vapor do próprio cará.",
      "Espalhe o cheiro-verde picado e sirva quente, com café passado ou queijo coalho grelhado se tiver em casa.",
    ],
  },
  "Sopa de cará com frango e cenoura": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      { nome: "sal no caldo", quantidade: "1 colher de chá rasa", momento: "provando depois que o frango cozinhar", essencial: true, substituicao: "sal aos poucos, o caldo reduz e concentra" },
      { nome: "colorau", quantidade: "1 colher de chá", momento: "no refogado do frango, para dar cor", essencial: false, substituicao: "cúrcuma, 1/2 colher de chá" },
      { nome: "cheiro-verde picado", quantidade: "2 colheres de sopa", momento: "no fim, com o fogo desligado", essencial: false, substituicao: "cebolinha ou salsinha picada" },
    ],
    passos: [
      "Refogue a cebola e o alho picados em um fio de óleo até murchar, junte o frango em pedaços e o colorau e doure por 5 minutos.",
      "Cubra com água quente, tampe e cozinhe por 15 minutos, até o frango ficar macio e o caldo pegar gosto.",
      "Descasque o cará, corte em cubos médios e junte à panela com a cenoura em rodelas; complete a água se precisar cobrir tudo.",
      "Cozinhe mais 12 a 15 minutos em fogo médio, até o cará ficar macio e começar a engrossar o caldo naturalmente.",
      "Amasse dois ou três pedaços de cará contra a lateral da panela para a sopa ficar cremosa, prove o sal e finalize com cheiro-verde.",
    ],
  },
};

/** Expande a definição curta em uma receita completa e consistente. */
function montar(r: ReceitaCurta): Recipe {
  const detalhe = DETALHES_NOVOS_INGREDIENTES[r.titulo];
  if (!detalhe) throw new Error(`Receita sem detalhes próprios: ${r.titulo}`);
  const ids = [r.principalId, ...r.essenciais.filter((id) => id !== r.principalId)];
  const comQuantidade = (id: string, essencial: boolean): RecipeIngredient => {
    const ingrediente = INGREDIENTE_POR_ID.get(id);
    if (!ingrediente) throw new Error(`Ingrediente fora do catálogo: ${id}`);
    const substitutos = SUBSTITUTOS[id];
    return {
      ingredienteId: id,
      quantidade: ingrediente.quantidadeExemplo,
      unidade: ingrediente.unidade,
      essencial,
      ...(substitutos ? { substitutos } : {}),
    };
  };
  const ingredientes: RecipeIngredient[] = [
    ...ids.map((id) => comQuantidade(id, true)),
    ...r.opcionais.map((id) => comQuantidade(id, false)),
  ];
  const porcoes = 2;
  const [calorias, proteina] = estimativas(ingredientes, porcoes);
  return {
    id: r.titulo.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-"),
    titulo: r.titulo,
    culinaria: CULINARIA,
    refeicoes: r.refeicoes,
    minutos: r.minutos,
    porcoes,
    dificuldade: detalhe.dificuldade,
    panelas: detalhe.panelas,
    principalId: r.principalId,
    ingredientes,
    temperos: detalhe.temperos,
    passos: detalhe.passos,
    caloriasEstimadas: calorias,
    proteinaEstimadaGramas: proteina,
    versaoAdaptada: r.adaptada,
    ...(r.adaptada
      ? { observacao: "Versão rápida adaptada para o dia a dia; o preparo tradicional pode ser diferente e mais demorado." }
      : {}),
  };
}

/** As 10 receitas dos ingredientes novos, prontas para o catálogo. */
export const RECEITAS_NOVOS_INGREDIENTES: Recipe[] = DEFINICOES.map(montar);
