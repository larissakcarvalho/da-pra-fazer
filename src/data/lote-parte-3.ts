/**
 * Lote parte 3 do catálogo: receitas veganas e sem leite do dia a dia,
 * pratos rápidos de lata e peixe e doces sem açúcar adicionado, com
 * redação própria.
 *
 * A definição curta guarda título, ingredientes e tempo; passos,
 * temperos, panelas e dificuldade próprios de cada prato moram em
 * DETALHES_PARTE_3, no mesmo formato de detalhes-expansao.ts. Os ids são
 * só os do catálogo de ingredients.ts.
 *
 * Regra de filtro deste lote: nas receitas veganas e sem leite, nenhum
 * ingrediente de origem animal entra — nem nos opcionais, porque o
 * filtro olha a lista inteira. Nos doces sem açúcar vale o mesmo para
 * açúcar, mel, leite condensado, geleia e achocolatado: o doce vem da
 * fruta madura, e nenhum opcional quebra a promessa do título. Os
 * temperos seguem a mesma regra nas quantidades e nas substituições.
 *
 * Hortelã não é ingrediente do catálogo, então aparece só como tempero
 * opcional nomeado, sem id. O creme gelado de maracujá dispensa
 * gelatina de propósito: a textura vem do mamão batido e do congelador.
 */
import type { Meal, Seasoning } from "../types.js";
import type { DetalheReceita } from "./detalhes-receitas.js";

/** Atalho para escrever tempero sem repetir os nomes dos campos. */
function t(
  nome: string,
  quantidade: string,
  momento: string,
  essencial: boolean,
  substituicao: string,
): Seasoning {
  return { nome, quantidade, momento, essencial, substituicao };
}

interface ReceitaCurta {
  titulo: string; culinaria: string; refeicoes: Meal[]; minutos: number;
  principalId: string; essenciais: string[]; opcionais: string[]; adaptada: boolean;
  uf?: string;
}

const DIA_A_DIA = "brasileira do dia a dia";

/** Definições curtas do lote, na ordem dos detalhes abaixo. */
export const DEFINICOES_PARTE_3: ReceitaCurta[] = [
  // Vegano e sem leite: nada de origem animal, nem nos opcionais.
  { titulo: "Mingau de aveia com leite de coco e banana", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche"], minutos: 12, principalId: "aveia", essenciais: ["leite-coco", "banana", "canela"], opcionais: ["coco-ralado", "amendoim"], adaptada: false },
  { titulo: "Tapioca de banana com pasta de amendoim", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche"], minutos: 10, principalId: "tapioca", essenciais: ["banana", "pasta-amendoim", "canela"], opcionais: ["amendoim", "coco-ralado"], adaptada: false },
  { titulo: "Cuscuz com coco ralado e leite de coco", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche"], minutos: 15, principalId: "cuscuz", essenciais: ["coco-ralado", "leite-coco"], opcionais: ["banana"], adaptada: false },
  { titulo: "Vitamina de manga com leite de coco", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche"], minutos: 8, principalId: "manga", essenciais: ["leite-coco", "banana"], opcionais: ["aveia", "canela"], adaptada: false },
  { titulo: "Tofu mexido com tomate e cúrcuma", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "almoco", "janta"], minutos: 15, principalId: "tofu", essenciais: ["tomate", "curcuma", "cebola"], opcionais: ["cheiro-verde", "pimentao"], adaptada: false },
  { titulo: "Pão com homus e tomate", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche", "janta"], minutos: 10, principalId: "grao-de-bico", essenciais: ["pao", "tomate", "limao"], opcionais: ["alho", "azeite-oleo", "alface"], adaptada: false },
  { titulo: "Bolo de banana sem ovo e sem leite", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche", "doce"], minutos: 40, principalId: "banana", essenciais: ["farinha-trigo", "acucar", "fermento"], opcionais: ["canela", "aveia"], adaptada: false },
  { titulo: "Brigadeiro de banana com cacau", culinaria: DIA_A_DIA, refeicoes: ["doce", "lanche"], minutos: 15, principalId: "banana", essenciais: ["cacau", "pasta-amendoim"], opcionais: ["coco-ralado", "canela"], adaptada: false },
  { titulo: "Sorvete de manga com leite de coco", culinaria: DIA_A_DIA, refeicoes: ["doce", "lanche"], minutos: 15, principalId: "manga", essenciais: ["leite-coco", "limao"], opcionais: ["banana", "coco-ralado"], adaptada: false },
  { titulo: "Doce de abóbora com coco", culinaria: DIA_A_DIA, refeicoes: ["doce"], minutos: 35, principalId: "abobora", essenciais: ["coco-ralado", "acucar", "cravo"], opcionais: ["canela"], adaptada: false },
  { titulo: "Pipoca doce de canela sem manteiga", culinaria: DIA_A_DIA, refeicoes: ["lanche", "doce"], minutos: 12, principalId: "milho-pipoca", essenciais: ["acucar", "canela", "azeite-oleo"], opcionais: ["coco-ralado"], adaptada: false },
  { titulo: "Salada de frutas com hortelã e limão", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche", "doce"], minutos: 12, principalId: "mamao", essenciais: ["banana", "maca", "limao"], opcionais: ["morango", "manga", "laranja"], adaptada: false },
  // Lata e peixe: o que a despensa resolve sem ida ao mercado.
  { titulo: "Macarrão com sardinha, limão e alho", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 20, principalId: "sardinha", essenciais: ["macarrao", "limao", "alho"], opcionais: ["cheiro-verde", "azeitona", "pimenta-calabresa"], adaptada: false },
  { titulo: "Atum com batata e ovo cozido", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 25, principalId: "atum", essenciais: ["batata", "ovo", "limao"], opcionais: ["cebola", "cheiro-verde", "azeite-oleo"], adaptada: false },
  { titulo: "Moqueca rápida de peixe com leite de coco", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 30, principalId: "peixe", essenciais: ["leite-coco", "tomate", "pimentao"], opcionais: ["cebola", "cheiro-verde", "arroz"], adaptada: true },
  { titulo: "Tapioca de sardinha com tomate", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche", "janta"], minutos: 12, principalId: "sardinha", essenciais: ["tapioca", "tomate", "limao"], opcionais: ["cebola", "cheiro-verde"], adaptada: false },
  // Doce sem açúcar: zero açúcar adicionado, inclusive nos opcionais.
  { titulo: "Banana assada com canela sem açúcar", culinaria: DIA_A_DIA, refeicoes: ["doce", "lanche"], minutos: 20, principalId: "banana", essenciais: ["canela", "limao"], opcionais: ["aveia", "pasta-amendoim"], adaptada: false },
  { titulo: "Maçã cozida com aveia sem açúcar", culinaria: DIA_A_DIA, refeicoes: ["doce", "cafe-da-manha", "lanche"], minutos: 18, principalId: "maca", essenciais: ["aveia", "canela"], opcionais: ["pasta-amendoim", "coco-ralado"], adaptada: false },
  { titulo: "Mousse de abacate com cacau sem açúcar", culinaria: DIA_A_DIA, refeicoes: ["doce"], minutos: 12, principalId: "abacate", essenciais: ["cacau", "banana"], opcionais: ["canela", "coco-ralado"], adaptada: false },
  { titulo: "Salada de frutas com iogurte sem açúcar", culinaria: DIA_A_DIA, refeicoes: ["doce", "cafe-da-manha", "lanche"], minutos: 12, principalId: "iogurte", essenciais: ["banana", "morango", "mamao"], opcionais: ["aveia", "canela", "maca"], adaptada: false },
  { titulo: "Bolo de banana e aveia sem açúcar", culinaria: DIA_A_DIA, refeicoes: ["doce", "cafe-da-manha", "lanche"], minutos: 40, principalId: "banana", essenciais: ["aveia", "ovo", "fermento"], opcionais: ["canela"], adaptada: false },
  { titulo: "Creme gelado de maracujá com mamão", culinaria: DIA_A_DIA, refeicoes: ["doce"], minutos: 15, principalId: "maracuja", essenciais: ["mamao", "limao"], opcionais: ["banana", "coco-ralado"], adaptada: false },
];

/** Um detalhe por receita do lote, indexado pelo título exato. */
export const DETALHES_PARTE_3: Record<string, DetalheReceita> = {
  "Mingau de aveia com leite de coco e banana": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("canela em pó", "1 colher de chá", "metade na panela, metade polvilhada na tigela", true, "canela em pau fervida junto perfuma mais devagar"),
      t("pitada de sal", "1 pitada", "no leite de coco, antes da aveia", false, "realça o doce da banana; sem a pitada fica mais neutro"),
      t("baunilha", "1/2 colher de chá", "fora do fogo, com o mingau pronto", false, "raspas de limão deixam o mingau mais fresco"),
    ],
    passos: [
      "Amasse uma banana bem madura com um garfo até virar um purê; é ela que adoça o mingau, sem açúcar nenhum.",
      "Leve o leite de coco ao fogo baixo com a pitada de sal e, quando começar a fumegar, junte a aveia mexendo sem parar.",
      "Cozinhe por 4 a 5 minutos mexendo o fundo da panela, até a aveia inchar e o mingau ficar cremoso e pesado na colher.",
      "Desligue, misture o purê de banana, a metade da canela e a baunilha; se engrossar demais, solte com um pouco de água quente.",
      "Sirva na tigela com rodelas da outra banana por cima, o resto da canela e coco ralado ou amendoim picado, se tiver.",
    ],
  },
  "Tapioca de banana com pasta de amendoim": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("canela em pó", "1 colher de chá", "sobre a banana, antes de dobrar a tapioca", true, "noz-moscada ralada, uma pitada, aquece do mesmo jeito"),
      t("pitada de sal", "1 pitada", "na goma peneirada, para realçar o doce", false, "pasta de amendoim já salgada dispensa a pitada"),
      t("cravo em pó", "1 pitada", "misturado à canela, só um fundo de perfume", false, "pode omitir: a canela já domina o recheio"),
    ],
    passos: [
      "Peneire a goma de tapioca com a pitada de sal; goma peneirada espalha fina, não racha e não fica borrachuda.",
      "Aqueça uma frigideira antiaderente em fogo médio e espalhe a goma com uma colher, formando um disco uniforme até as bordas.",
      "Quando as bordas soltarem da frigideira, em cerca de 1 minuto, espalhe a pasta de amendoim numa metade do disco, sem chegar à beirada.",
      "Distribua as rodelas de banana sobre a pasta, polvilhe a canela com o cravo e dobre a tapioca ao meio com uma espátula.",
      "Deixe mais 30 segundos de cada lado para a banana aquecer e a pasta amolecer, e sirva na hora, com amendoim picado ou coco ralado por cima se quiser crocância.",
    ],
  },
  "Cuscuz com coco ralado e leite de coco": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1/2 colher de chá", "na massa do flocão, antes de hidratar", true, "cuscuz de coco também aceita só uma pitada, mais suave"),
      t("canela em pó", "1/2 colher de chá", "polvilhada sobre o cuscuz já regado", false, "sem canela o perfume fica só do coco e do milho"),
    ],
    passos: [
      "Misture o flocão com o sal e metade do coco ralado e hidrate com cerca de meia xícara de água, mexendo com os dedos até virar uma farofa úmida que aperta e solta; descanse 10 minutos.",
      "Coloque a massa na cuscuzeira sem apertar, só nivelando com a colher, e cozinhe no vapor por 10 minutos depois que a água ferver.",
      "Enquanto isso, aqueça o leite de coco numa panelinha até quase ferver, sem deixar borbulhar forte para não talhar.",
      "Desenforme o cuscuz num prato fundo, fure a superfície com um garfo e regue com o leite de coco quente aos poucos, para absorver sem virar papa.",
      "Cubra com o resto do coco ralado e a canela e sirva quente; rodelas de banana ao lado adoçam para quem dispensa açúcar no cuscuz.",
    ],
  },
  "Vitamina de manga com leite de coco": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("canela em pó", "1/2 colher de chá", "polvilhada no copo, na hora de servir", false, "cacau em pó muda a vitamina para um tom achocolatado"),
      t("baunilha", "1/2 colher de chá", "batida junto com a manga e o leite de coco", false, "raspas de limão refrescam sem adoçar"),
    ],
    passos: [
      "Escolha manga e banana bem maduras: nesta vitamina o doce vem só da fruta, então fruta verde deixa tudo sem graça.",
      "Descasque a manga, corte a polpa em pedaços grandes e coloque no liquidificador com o leite de coco bem gelado.",
      "Junte a banana em rodelas, a baunilha e a aveia, se usar, e bata por 1 minuto até ficar liso e cremoso, sem fiapos da manga.",
      "Prove antes de servir: se ficar grosso demais, complete com um pouco de água gelada e bata mais 10 segundos.",
      "Sirva imediatamente num copo alto com a canela por cima, porque a aveia engrossa a vitamina enquanto ela descansa.",
    ],
  },
  "Tofu mexido com tomate e cúrcuma": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("cúrcuma", "1 colher de chá", "sobre o tofu amassado, ainda na frigideira", true, "é ela que dá a cor amarela; sem cúrcuma o tofu fica pálido"),
      t("sal e pimenta-do-reino", "a gosto", "provando no fim, com o tomate já murcho", true, "páprica defumada, 1/2 colher de chá, dá um fundo defumado"),
      t("páprica doce", "1/2 colher de chá", "junto com a cúrcuma, para arredondar a cor", false, "colorau cumpre o mesmo papel de cor"),
    ],
    passos: [
      "Escorra o tofu, aperte entre folhas de papel-toalha para tirar o excesso de água e amasse com um garfo em pedaços irregulares, do tamanho de ovos mexidos.",
      "Refogue a cebola picada num fio de óleo por 3 minutos, até murchar; se usar pimentão, ele entra agora em cubinhos.",
      "Junte o tofu amassado, a cúrcuma e a páprica e mexa em fogo médio por 4 minutos, para o tempero pegar em todos os pedaços.",
      "Acrescente o tomate picado e cozinhe por mais 3 minutos, só até ele amolecer e soltar um caldinho que umedece o tofu.",
      "Acerte sal e pimenta, desligue e sirva quente com cheiro-verde por cima, no pão torrado ou acompanhando o almoço.",
    ],
  },
  "Pão com homus e tomate": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1/2 colher de chá", "batido junto com o grão-de-bico", true, "prove no fim: o limão muda a percepção do sal"),
      t("cominho em pó", "1/2 colher de chá", "no homus, junto com o suco de limão", false, "pode omitir se não gostar do perfume do cominho"),
      t("páprica defumada", "1/2 colher de chá", "polvilhada sobre o homus já no pão", false, "páprica doce colore sem o fundo defumado"),
    ],
    passos: [
      "Este homus é a versão simplificada, sem tahine: bata o grão-de-bico cozido e escorrido com o suco de limão, o sal, o cominho e o alho, se usar.",
      "Com o liquidificador ou processador ligado, pingue água gelada aos poucos, uma colher de cada vez, até a pasta ficar lisa e cremosa; azeite, se tiver, entra em fio no fim.",
      "Prove e ajuste limão e sal: homus bom é azedinho e bem temperado, porque o pão dilui o sabor.",
      "Toste as fatias de pão numa frigideira seca até dourarem levemente e ficarem firmes para segurar a pasta.",
      "Espalhe o homus generosamente, cubra com rodelas de tomate temperadas com uma pitada de sal, polvilhe a páprica e sirva com folhas de alface, se tiver.",
    ],
  },
  "Bolo de banana sem ovo e sem leite": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("canela em pó", "1 colher de chá", "na massa, junto com a farinha", false, "noz-moscada ralada, uma pitada, também aquece o sabor"),
      t("pitada de sal", "1 pitada", "na massa, para equilibrar o açúcar", true, "sem a pitada o bolo fica enjoativo; não pule"),
      t("baunilha do bolo de banana", "1 colher de chá", "no purê de banana, antes da farinha", false, "raspas de limão deixam o bolo mais fresco"),
    ],
    passos: [
      "Amasse as bananas bem maduras com um garfo até virar um purê grosso; é a banana que liga a massa no lugar do ovo, então quanto mais madura, melhor.",
      "Misture ao purê o açúcar, a baunilha e um quarto de xícara de óleo, mexendo até o açúcar começar a dissolver.",
      "Incorpore a farinha peneirada com o fermento, a canela e a pitada de sal, mexendo só até sumir a farinha seca; aveia, se usar, entra agora.",
      "Despeje em forma untada com óleo e enfarinhada e asse a 180 °C por 35 a 40 minutos, até dourar e o palito sair limpo do centro.",
      "Espere amornar por 10 minutos antes de desenformar, porque bolo sem ovo é mais frágil quente, e sirva em fatias com café passado.",
    ],
  },
  "Brigadeiro de banana com cacau": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("canela em pó", "1/2 colher de chá", "na panela, junto com o cacau", false, "pode omitir e deixar só o sabor do cacau e da banana"),
      t("pitada de sal", "1 pitada", "na massa, para realçar o cacau", false, "pasta de amendoim já salgada dispensa a pitada"),
    ],
    passos: [
      "Amasse as bananas bem maduras até virar um purê liso, sem pedaços, porque pedaço de banana aparece na bolinha depois.",
      "Leve o purê ao fogo baixo com o cacau, a pasta de amendoim, a canela e a pitada de sal, mexendo sem parar com uma colher de pau.",
      "Cozinhe por 8 a 10 minutos, raspando o fundo, até a massa engrossar, desgrudar do fundo da panela e deixar um caminho quando a colher passa.",
      "Despeje num prato untado com um fio de óleo, espalhe e deixe esfriar por completo; na geladeira, firma em cerca de 30 minutos.",
      "Enrole bolinhas com as mãos levemente untadas e passe no coco ralado ou num pouco de cacau, e guarde na geladeira até servir.",
    ],
  },
  "Sorvete de manga com leite de coco": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("raspas de limão", "de 1/2 unidade", "batidas junto com a manga congelada", false, "raspas de laranja perfumam de um jeito mais doce"),
      t("hortelã fresca", "folhas para servir", "sobre cada bola, na hora de servir", false, "coco ralado por cima também decora e dá textura"),
      t("pitada de sal", "1 pitada", "no leite de coco, antes de bater", false, "realça o doce da manga; pode omitir se preferir"),
    ],
    passos: [
      "Corte a manga madura em cubos e congele num prato por pelo menos 4 horas; manga congelada é a base que dá corpo ao sorvete sem máquina.",
      "Bata os cubos congelados no processador ou liquidificador potente, parando para raspar as laterais algumas vezes, até virar uma farofa grossa.",
      "Junte o leite de coco aos poucos, o suco e as raspas de limão e a pitada de sal, e continue batendo até ficar cremoso e brilhante; banana congelada, se usar, entra agora para adoçar e dar cremosidade.",
      "Pare de bater assim que atingir textura de sorvete de máquina: bater demais aquece e derrete a mistura.",
      "Sirva em bolas na hora, com coco ralado e folha de hortelã por cima, ou volte ao congelador por 1 hora para firmar mais.",
    ],
  },
  "Doce de abóbora com coco": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("cravo-da-índia", "4 unidades", "na panela, desde o começo do cozimento", true, "retire os cravos antes de servir para ninguém morder um"),
      t("canela em pau", "1 unidade", "fervendo junto com a abóbora e o açúcar", false, "canela em pó no fim, se não tiver a em pau"),
      t("pitada de sal", "1 pitada", "junto com o açúcar, para equilibrar o doce", false, "sem a pitada o doce fica mais direto e enjoativo"),
    ],
    passos: [
      "Descasque a abóbora, retire as sementes e corte a polpa em cubos médios, mais ou menos do mesmo tamanho para cozinharem por igual.",
      "Leve os cubos ao fogo baixo com o açúcar, os cravos, a canela em pau e a pitada de sal, sem água: a abóbora solta o próprio líquido.",
      "Cozinhe tampado por 15 minutos, mexendo de vez em quando, até os cubos amaciarem e começarem a desmanchar nas bordas.",
      "Destampe, amasse parte dos cubos com a colher deixando alguns pedaços inteiros e cozinhe por mais 10 minutos, até o doce ficar brilhante e pesado.",
      "Desligue, misture o coco ralado, retire cravos e canela e sirva morno ou gelado, em potinhos, como doce de colher.",
    ],
  },
  "Pipoca doce de canela sem manteiga": {
    panelas: 1, dificuldade: "media",
    temperos: [
      t("canela em pó", "1 colher de chá", "polvilhada sobre a pipoca ainda quente", true, "canela misturada ao açúcar queima; por cima no fim é melhor"),
      t("pitada de sal", "1 pitada", "junto com a canela, sobre a pipoca pronta", false, "o contraste salgado realça o caramelo; pode omitir"),
      t("noz-moscada ralada", "1 pitada", "misturada à canela do acabamento", false, "pode omitir: a canela já perfuma a pipoca toda"),
    ],
    passos: [
      "Coloque o óleo, o milho de pipoca e o açúcar numa panela larga e funda, misture bem e leve ao fogo médio com a tampa entreaberta.",
      "Mexa a panela de vez em quando segurando pelas alças, para o açúcar não grudar e queimar num canto só.",
      "Quando os estouros começarem, tampe de vez e continue sacudindo a panela sobre o fogo, sem abrir, até os estouros espaçarem.",
      "Desligue assim que o intervalo entre estouros passar de 3 segundos: o caramelo continua cozinhando no calor da panela e queima rápido.",
      "Despeje imediatamente numa tigela grande, polvilhe a canela com a noz-moscada e a pitada de sal, misture com duas colheres e espere 2 minutos para o caramelo firmar e ficar crocante; coco ralado por cima, se quiser.",
    ],
  },
  "Salada de frutas com hortelã e limão": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("hortelã fresca", "folhas de 2 ramos", "rasgadas sobre as frutas, na hora de servir", false, "sem hortelã a salada fica só cítrica, também funciona"),
      t("raspas de limão", "de 1/2 unidade", "misturadas ao suco que tempera as frutas", false, "raspas de laranja perfumam de um jeito mais doce"),
      t("canela em pó", "1 pitada", "sobre a banana, para não escurecer tão rápido", false, "pode omitir se preferir só o frescor do limão"),
    ],
    passos: [
      "Descasque o mamão, retire as sementes e corte a polpa em cubos médios; corte a maçã com casca em cubos menores, para dar crocância.",
      "Esprema o limão sobre a maçã assim que cortar: o ácido segura o escurecimento e já tempera a salada.",
      "Junte o mamão e as outras frutas que tiver — morango cortado ao meio, manga em cubos, gomos de laranja sem a pele branca — e misture com delicadeza.",
      "Acrescente a banana em rodelas por último, com a pitada de canela, para ela não desmanchar nem escurecer no fundo da tigela.",
      "Leve à geladeira por 15 minutos para os sabores se encontrarem e sirva gelada, com as folhas de hortelã rasgadas por cima na hora.",
    ],
  },
  "Macarrão com sardinha, limão e alho": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("pimenta calabresa", "1 pitada", "no óleo com o alho, para um ardor de fundo", false, "molho de pimenta à mesa deixa cada um decidir"),
      t("raspas de limão", "de 1/2 unidade", "sobre o macarrão pronto, junto com o suco", true, "o suco sozinho já refresca; as raspas perfumam mais"),
      t("cheiro-verde picado", "2 colheres de sopa", "misturado fora do fogo, antes de servir", false, "coentro picado combina com sardinha e limão"),
    ],
    passos: [
      "Cozinhe o macarrão em água bem salgada até ficar al dente e reserve uma xícara da água do cozimento antes de escorrer.",
      "Enquanto isso, escorra as sardinhas guardando um pouco do óleo da lata e retire a espinha central se quiser, mantendo os filés em pedaços grandes.",
      "Aqueça o óleo da lata com um fio de azeite e doure o alho fatiado em fogo baixo por 2 minutos, sem deixar queimar e amargar.",
      "Junte as sardinhas e a pimenta calabresa e aqueça por 2 minutos só para pegar o perfume do alho; sardinha cozinhando demais resseca e desmancha.",
      "Misture o macarrão escorrido com um pouco da água reservada para dar brilho, desligue, junte o suco e as raspas de limão, o cheiro-verde e as azeitonas, se usar, e sirva na hora.",
    ],
  },
  "Atum com batata e ovo cozido": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal e pimenta-do-reino", "a gosto", "sobre a batata ainda morna, provando o conjunto", true, "atum em lata já vem salgado; prove antes de reforçar"),
      t("cheiro-verde picado", "2 colheres de sopa", "por cima, na hora de montar o prato", false, "cebolinha fina também refresca o atum"),
      t("mostarda", "1 colher de chá", "misturada ao limão e ao azeite do tempero", false, "sem mostarda o tempero fica só cítrico, mais leve"),
    ],
    passos: [
      "Cozinhe as batatas com casca em água com sal por 15 a 18 minutos, até o garfo entrar fácil sem desmanchar; escorra e deixe amornar.",
      "Na mesma água ou em outra panelinha, cozinhe os ovos por 9 minutos depois da fervura, resfrie em água fria e descasque com cuidado.",
      "Corte as batatas mornas em cubos grandes e tempere ainda mornas com sal e pimenta, para absorverem o tempero melhor.",
      "Escorra o atum, desfaça em lascas grandes com um garfo e misture o suco de limão, a mostarda e um fio de azeite, se usar; cebola roxa em fatias finas entra aqui, se tiver.",
      "Monte o prato com a batata, o atum temperado e os ovos cortados em quartos por cima, jogue o cheiro-verde e sirva morno ou em temperatura ambiente.",
    ],
  },
  "Moqueca rápida de peixe com leite de coco": {
    panelas: 1, dificuldade: "media",
    temperos: [
      t("sal e pimenta-do-reino", "a gosto", "no peixe, 15 minutos antes de ir à panela", true, "tempere o molho também, provando antes de servir"),
      t("colorau", "1 colher de chá", "no refogado, para dar cor ao leite de coco", false, "páprica doce também avermelha o molho, sem dendê"),
      t("cheiro-verde picado", "3 colheres de sopa", "por cima, com o fogo desligado", true, "coentro picado é o clássico da moqueca, se gostar"),
    ],
    passos: [
      "Tempere o peixe em postas ou filés grossos com sal, pimenta e suco de limão, se tiver, e descanse por 15 minutos; esta é a versão rápida do dia a dia, sem dendê.",
      "Numa panela larga, refogue a cebola em rodelas e o pimentão em tiras num fio de óleo por 4 minutos, até murcharem sem dourar.",
      "Junte o tomate em rodelas, o colorau e metade do cheiro-verde, tampe e cozinhe por 5 minutos, até virar um molho ralo e perfumado.",
      "Acomode o peixe sobre o molho sem amontoar, despeje o leite de coco por cima, tampe e cozinhe em fogo baixo por 8 a 10 minutos, sem mexer para não quebrar as postas.",
      "Confira o ponto: o peixe deve estar opaco e lascar fácil com o garfo. Acerte o sal, jogue o resto do cheiro-verde e sirva com arroz branco para aproveitar o molho.",
    ],
  },
  "Tapioca de sardinha com tomate": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal e pimenta-do-reino", "a gosto", "provando o recheio antes de montar", true, "sardinha em lata já é salgada; ajuste com cuidado"),
      t("cheiro-verde picado", "1 colher de sopa", "no recheio, já fora do fogo", false, "coentro picado combina com sardinha e tomate"),
      t("raspas de limão", "de 1/2 unidade", "sobre o recheio, junto com o suco", false, "o suco sozinho já corta a gordura da sardinha"),
    ],
    passos: [
      "Escorra as sardinhas, retire a espinha central se quiser e desfaça os filés em pedaços médios numa tigela, sem virar pasta.",
      "Misture o tomate picado sem sementes, a cebola bem picadinha, se usar, o suco e as raspas de limão, o cheiro-verde, sal e pimenta; prove o recheio pronto.",
      "Peneire a goma de tapioca e espalhe numa frigideira antiaderente quente em fogo médio, formando um disco fino e uniforme.",
      "Quando as bordas soltarem, em cerca de 1 minuto, distribua o recheio de sardinha numa metade do disco, sem encharcar a massa.",
      "Dobre a tapioca ao meio com uma espátula, aperte levemente e deixe mais 30 segundos de cada lado só para aquecer o recheio; sirva imediatamente.",
    ],
  },
  "Banana assada com canela sem açúcar": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("canela em pó", "1 colher de chá", "polvilhada sobre as bananas antes do forno", true, "canela em pau ao lado na assadeira perfuma mais devagar"),
      t("raspas de limão", "de 1/2 unidade", "sobre as bananas prontas, fora do forno", false, "raspas de laranja perfumam de um jeito mais doce"),
      t("noz-moscada ralada", "1 pitada", "misturada à canela do polvilho", false, "pode omitir: a canela já domina o perfume"),
    ],
    passos: [
      "Escolha bananas bem maduras, com a casca já pintada: sem açúcar nenhum, é a maturação que faz a sobremesa.",
      "Descasque e corte as bananas ao meio no sentido do comprimento, acomodando as metades numa assadeira com o corte para cima.",
      "Pingue o suco de limão sobre as metades, para não escurecerem, e polvilhe a canela com a noz-moscada por cima de tudo.",
      "Asse a 200 °C por 15 a 18 minutos, até a banana amolecer, dourar nas bordas e soltar um caldinho na assadeira; aveia por cima, se usar, entra nos últimos 5 minutos para tostar.",
      "Sirva morna, regando com o caldinho da assadeira e as raspas de limão por cima; uma colher de pasta de amendoim ao lado vira acompanhamento, se quiser.",
    ],
  },
  "Maçã cozida com aveia sem açúcar": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("canela em pau", "1 unidade", "fervendo junto com a maçã e a aveia", true, "canela em pó no fim, se não tiver a em pau"),
      t("noz-moscada ralada", "1 pitada", "sobre a tigela servida", false, "pode omitir: a canela já perfuma o conjunto"),
      t("raspas de limão", "de 1/2 unidade", "fora do fogo, para acordar o sabor", false, "raspas de laranja combinam com maçã e canela"),
    ],
    passos: [
      "Descasque as maçãs, retire o miolo com as sementes e corte em cubos médios; maçã mais madura adoça mais, já que não entra açúcar.",
      "Leve os cubos ao fogo baixo com meia xícara de água e a canela em pau, tampe e cozinhe por 8 minutos, até a maçã amolecer e soltar o suco.",
      "Junte a aveia mexendo sem parar e cozinhe por mais 3 a 4 minutos, até virar um creme grosso que desgruda levemente do fundo.",
      "Desligue um ponto antes do que você quer: a aveia continua engrossando enquanto a tigela descansa.",
      "Retire a canela em pau, sirva morno com a noz-moscada e as raspas de limão por cima, e pasta de amendoim ou coco ralado, se tiver.",
    ],
  },
  "Mousse de abacate com cacau sem açúcar": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("baunilha", "1 colher de chá", "batida junto com o abacate e a banana", false, "raspas de laranja combinam com cacau e abacate"),
      t("canela em pó", "1/2 colher de chá", "batida junto ou polvilhada na taça", false, "pode omitir e deixar só o sabor do cacau"),
      t("pitada de sal", "1 pitada", "na mousse, para realçar o cacau", true, "sem a pitada o cacau fica apagado; não pule"),
    ],
    passos: [
      "Use abacate maduro, que cede ao apertar de leve, e banana bem madura: sem açúcar, os dois precisam estar no ponto para a mousse ficar doce e cremosa.",
      "Coloque no liquidificador a polpa do abacate, a banana em rodelas, o cacau, a baunilha, a canela e a pitada de sal.",
      "Bata por 1 a 2 minutos, parando para raspar as laterais, até virar um creme liso, brilhante e sem nenhum pedaço verde aparecendo.",
      "Prove o doce: se a banana não deu conta, bata mais meia banana madura em vez de adoçar de outro jeito.",
      "Distribua em taças e leve à geladeira por pelo menos 1 hora para firmar e gelar; sirva com coco ralado ou uma pitada de cacau por cima.",
    ],
  },
  "Salada de frutas com iogurte sem açúcar": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("canela em pó", "1/2 colher de chá", "polvilhada sobre o iogurte, na tigela", false, "cacau em pó muda o acabamento para um tom achocolatado"),
      t("hortelã fresca", "folhas para servir", "rasgadas sobre cada tigela", false, "sem hortelã fica só fruta e iogurte, também funciona"),
      t("raspas de limão", "de 1/2 unidade", "misturadas ao iogurte antes de montar", false, "raspas de laranja perfumam de um jeito mais doce"),
    ],
    passos: [
      "Escolha frutas bem maduras — banana pintada, mamão macio, morango vermelho até o cabinho — porque o iogurte natural não adoça nada sozinho.",
      "Corte o mamão em cubos, os morangos ao meio e a banana em rodelas grossas; maçã em cubinhos, se usar, entra com casca para dar crocância.",
      "Misture as raspas de limão ao iogurte natural numa tigela, provando: ele deve ficar azedinho e perfumado, que é o contraste com a fruta.",
      "Monte em tigelas individuais com as frutas por baixo e o iogurte por cima, sem misturar tudo para não virar papa; aveia, se usar, vai sobre o iogurte.",
      "Polvilhe a canela, rasgue as folhas de hortelã por cima e sirva imediatamente, bem gelado, antes que a banana escureça.",
    ],
  },
  "Bolo de banana e aveia sem açúcar": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("canela em pó", "1 colher de chá", "na massa, junto com a aveia", false, "noz-moscada ralada, uma pitada, também aquece o sabor"),
      t("baunilha", "1 colher de chá", "nos ovos batidos com a banana", false, "raspas de limão deixam o bolo mais fresco"),
      t("pitada de sal", "1 pitada", "na massa, para realçar o doce da banana", true, "sem a pitada o bolo fica sem graça; não pule"),
    ],
    passos: [
      "Use bananas bem maduras, quase pretas: neste bolo sem açúcar, são elas que adoçam e umedecem a massa inteira.",
      "Bata no liquidificador as bananas com os ovos e a baunilha por 1 minuto, até virar um creme liso e espumoso.",
      "Despeje numa tigela e incorpore a aveia, o fermento, a canela e a pitada de sal, mexendo só até a aveia hidratar; descanse a massa por 5 minutos para a aveia inchar.",
      "Asse em forma untada a 180 °C por 30 a 35 minutos, até firmar no centro e dourar nas bordas; o palito deve sair quase limpo, com migalhas úmidas.",
      "Espere amornar por 10 minutos antes de desenformar e sirva em fatias; no dia seguinte, a fatia aquecida na frigideira recupera a maciez.",
    ],
  },
  "Creme gelado de maracujá com mamão": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("hortelã fresca", "folhas para servir", "sobre cada potinho, na hora de servir", false, "coco ralado por cima também decora e dá textura"),
      t("raspas de limão", "de 1/2 unidade", "batidas junto com o mamão e o maracujá", false, "raspas de laranja suavizam a acidez do maracujá"),
    ],
    passos: [
      "Corte os maracujás ao meio, retire a polpa com uma colher e passe por uma peneira apertando bem, para aproveitar o suco e deixar as sementes de fora; reserve uma colher de polpa com sementes para decorar.",
      "Bata no liquidificador o suco de maracujá com o mamão maduro em cubos, o suco e as raspas de limão, até virar um creme liso e encorpado; banana madura, se usar, entra agora para adoçar sem açúcar.",
      "Prove o equilíbrio: o creme deve ser azedinho e doce ao mesmo tempo, porque o congelador apaga um pouco o sabor.",
      "Despeje num pote com tampa e leve ao congelador, mexendo com um garfo a cada 30 minutos nas primeiras 2 horas, para não virar um bloco de gelo duro.",
      "Sirva em potinhos quando estiver cremoso e firme, como sorvete mole, com a polpa de maracujá reservada, coco ralado e folha de hortelã por cima.",
    ],
  },
};
