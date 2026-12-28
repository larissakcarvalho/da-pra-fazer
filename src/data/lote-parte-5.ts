/**
 * Parte 5 do catálogo: leguminosas, tofu e ovo no dia a dia vegetariano,
 * pratos regionais simples de panela e dois doces sem açúcar adicionado.
 *
 * Mesmo formato dos lotes anteriores: a definição curta guarda título,
 * culinária, refeições, tempo e ingredientes (só ids de ingredients.ts,
 * com o principal fora da lista de essenciais); passos, temperos, panelas
 * e dificuldade próprios de cada prato moram em DETALHES_PARTE_5, logo
 * abaixo. Guarnição de acompanhamento entra como opcional, nunca como
 * essencial, e opcional não quebra o filtro óbvio do prato: receita
 * vegana só recebe opcional vegano e doce sem açúcar não recebe açúcar,
 * mel nem leite condensado nem como opcional.
 *
 * Feijão, grão-de-bico e frango desfiado entram já cozidos, como o
 * catálogo os descreve; o tempo de cada receita é o do preparo no dia,
 * sem contar molho de dessalga nem cozimento de véspera quando o passo
 * avisa que eles ficam de fora.
 */
import type { Meal, Seasoning } from "../types.js";
import type { DetalheReceita } from "./detalhes-receitas.js";

/** Definição curta de uma receita deste lote, no formato dos demais. */
export interface DefinicaoParte5 {
  titulo: string;
  culinaria: string;
  refeicoes: Meal[];
  minutos: number;
  principalId: string;
  essenciais: string[];
  opcionais: string[];
  adaptada: boolean;
  uf?: string;
}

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

const DIA_A_DIA = "brasileira do dia a dia";
const REGIONAL = "regional brasileira";

/** As 22 definições desta parte, na ordem dos blocos do cabeçalho. */
export const DEFINICOES_PARTE_5: DefinicaoParte5[] = [
  // Leguminosas, tofu e ovo: pratos vegetarianos do dia a dia.
  { titulo: "Feijão preto com couve e laranja", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 25, principalId: "feijao-preto", essenciais: ["couve", "laranja", "alho"], opcionais: ["arroz", "farinha-mandioca"], adaptada: false },
  { titulo: "Feijão carioca temperado com arroz e couve", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 30, principalId: "feijao-carioca", essenciais: ["arroz", "couve", "alho"], opcionais: ["cheiro-verde", "laranja"], adaptada: false },
  { titulo: "Lentilha com legumes e arroz", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 30, principalId: "lentilha", essenciais: ["cenoura", "arroz", "cebola"], opcionais: ["cheiro-verde", "limao"], adaptada: false },
  { titulo: "Salada de grão-de-bico com pepino e tomate", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta", "lanche"], minutos: 15, principalId: "grao-de-bico", essenciais: ["pepino", "tomate", "limao"], opcionais: ["cebola", "cheiro-verde"], adaptada: false },
  { titulo: "Curry de tofu com leite de coco", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 25, principalId: "tofu", essenciais: ["leite-coco", "curry", "tomate"], opcionais: ["arroz", "abobrinha"], adaptada: false },
  { titulo: "Tofu grelhado com shoyu e gengibre", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 18, principalId: "tofu", essenciais: ["shoyu", "gengibre"], opcionais: ["cebolinha", "arroz"], adaptada: false },
  { titulo: "Omelete de forno com legumes", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "almoco", "janta", "lanche"], minutos: 25, principalId: "ovo", essenciais: ["cenoura", "abobrinha", "queijo-mussarela"], opcionais: ["cheiro-verde", "tomate"], adaptada: false },
  { titulo: "Ovos no molho de tomate com feijão", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 25, principalId: "feijao", essenciais: ["tomate", "ovo", "pimentao"], opcionais: ["arroz", "cheiro-verde"], adaptada: true },
  { titulo: "Hambúrguer de lentilha com aveia", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta", "lanche"], minutos: 30, principalId: "lentilha", essenciais: ["aveia", "cenoura", "pao"], opcionais: ["alface", "tomate"], adaptada: false },
  { titulo: "Sopa de ervilha com hortelã e batata", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 30, principalId: "ervilha", essenciais: ["batata", "cebola"], opcionais: ["limao", "azeite-oleo"], adaptada: false },
  // Regional simples: versão rápida marcada como adaptada, variação com
  // base própria não.
  { titulo: "Galinha caipira rápida de panela", culinaria: REGIONAL, uf: "MG", refeicoes: ["almoco", "janta"], minutos: 30, principalId: "frango", essenciais: ["tomate", "cebola"], opcionais: ["cheiro-verde", "arroz"], adaptada: true },
  { titulo: "Arroz com pequi e frango simples", culinaria: REGIONAL, uf: "MT", refeicoes: ["almoco", "janta"], minutos: 30, principalId: "pequi", essenciais: ["arroz", "frango", "cebola"], opcionais: ["cheiro-verde", "pimenta-dedo-de-moca"], adaptada: false },
  { titulo: "Carne de sol com pirão de leite", culinaria: REGIONAL, uf: "RN", refeicoes: ["almoco", "janta"], minutos: 30, principalId: "carne-de-sol", essenciais: ["farinha-mandioca", "leite", "manteiga"], opcionais: ["cebola", "cheiro-verde"], adaptada: false },
  { titulo: "Galinhada mineira de panela com milho", culinaria: REGIONAL, uf: "MG", refeicoes: ["almoco", "janta"], minutos: 30, principalId: "frango", essenciais: ["arroz", "milho", "tomate"], opcionais: ["cheiro-verde", "pimenta-dedo-de-moca"], adaptada: false },
  { titulo: "Arroz de cuxá simples com ovo", culinaria: REGIONAL, uf: "MA", refeicoes: ["almoco", "janta"], minutos: 25, principalId: "cuxa", essenciais: ["arroz", "ovo", "tomate"], opcionais: ["alho", "pimenta-dedo-de-moca"], adaptada: true },
  { titulo: "Vatapá baiano rápido com frango desfiado", culinaria: REGIONAL, uf: "BA", refeicoes: ["almoco", "janta"], minutos: 30, principalId: "frango-desfiado", essenciais: ["leite-coco", "amendoim", "farinha-trigo"], opcionais: ["dende", "arroz"], adaptada: true },
  { titulo: "Bobó de camarão rápido adaptado", culinaria: REGIONAL, uf: "BA", refeicoes: ["almoco", "janta"], minutos: 30, principalId: "camarao", essenciais: ["mandioca", "leite-coco", "tomate"], opcionais: ["dende", "arroz"], adaptada: true },
  { titulo: "Escondidinho de charque com abóbora", culinaria: REGIONAL, uf: "PE", refeicoes: ["almoco", "janta"], minutos: 35, principalId: "carne-de-sol", essenciais: ["abobora", "queijo-coalho", "leite"], opcionais: ["cebola", "cheiro-verde"], adaptada: true },
  { titulo: "Arroz carreteiro de linguiça simples", culinaria: REGIONAL, uf: "RS", refeicoes: ["almoco", "janta"], minutos: 30, principalId: "linguica", essenciais: ["arroz", "tomate", "cebola"], opcionais: ["cheiro-verde", "pimentao"], adaptada: false },
  { titulo: "Moqueca de ovo com leite de coco", culinaria: REGIONAL, uf: "ES", refeicoes: ["almoco", "janta"], minutos: 25, principalId: "ovo", essenciais: ["leite-coco", "tomate", "pimentao"], opcionais: ["cheiro-verde", "arroz"], adaptada: true },
  // Doces sem açúcar adicionado, inclusive nos opcionais.
  { titulo: "Compota de mamão com cravo sem açúcar", culinaria: DIA_A_DIA, refeicoes: ["doce"], minutos: 30, principalId: "mamao", essenciais: ["cravo", "limao", "canela"], opcionais: ["baunilha", "coco-ralado"], adaptada: true },
  { titulo: "Doce de leite de coco sem açúcar adaptado", culinaria: DIA_A_DIA, refeicoes: ["doce"], minutos: 35, principalId: "leite-coco", essenciais: ["coco-ralado", "canela"], opcionais: ["baunilha", "limao"], adaptada: true },
];

/** Um detalhe por receita desta parte, indexado pelo título exato. */
export const DETALHES_PARTE_5: Record<string, DetalheReceita> = {
  "Feijão preto com couve e laranja": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("alho amassado", "3 dentes", "frito no óleo antes de o feijão voltar à panela", true, "alho em pó, 1 colher de chá, mexido no feijão quente"),
      t("louro", "2 folhas", "fervendo junto com o feijão enquanto apura", false, "cominho, 1/2 colher de chá, dá outro perfume e também combina"),
      t("sal", "1 colher de chá rasa", "provando o caldo já apurado", true, "feijão de sobra já temperado pede pouco ou nada; prove antes"),
    ],
    passos: [
      "Parta do feijão preto já cozido, com o caldo: aqueça numa panela em fogo baixo enquanto prepara o tempero, sem deixar ferver forte.",
      "Numa frigideira larga, frite o alho amassado em um fio de óleo por 1 minuto, só até perfumar; alho escuro amarga o feijão inteiro.",
      "Despeje o alho com o óleo sobre o feijão, junte o louro e apure por 10 minutos, amassando uma concha de grãos contra a lateral para o caldo encorpar.",
      "Na mesma frigideira, refogue a couve fatiada bem fina em óleo quente por 2 minutos, só até murchar e ficar verde viva; prove o sal do feijão e acerte.",
      "Sirva o feijão com a couve ao lado e a laranja descascada em gomos no prato, para espremer sobre a comida e cortar o peso do caldo; arroz já cozido e farinha entram só se tiver, como guarnição.",
    ],
  },
  "Feijão carioca temperado com arroz e couve": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("alho amassado", "3 dentes", "metade no arroz, metade refogado para o feijão", true, "alho em pó, 1 colher de chá no total"),
      t("colorau", "1 colher de chá", "no refogado do feijão, para dar cor ao caldo", false, "páprica doce, mesma quantidade"),
      t("sal", "1 colher de chá no arroz e a gosto no feijão", "provando os dois antes de servir", true, "feijão de sobra já temperado dispensa reforço"),
    ],
    passos: [
      "Comece pelo arroz: refogue metade do alho em óleo, junte o arroz lavado, cubra com água quente e sal e cozinhe tampado em fogo baixo por 12 a 15 minutos.",
      "Enquanto o arroz cozinha, frite o restante do alho com o colorau numa segunda panela por 1 minuto e despeje o feijão carioca já cozido, com o caldo.",
      "Apure o feijão por 8 minutos em fogo baixo, amassando alguns grãos com a concha para o caldo ficar encorpado sem precisar de farinha.",
      "Junte a couve fatiada fina direto na panela do feijão e tampe por 2 minutos: ela murcha no vapor do caldo e pega o tempero, sem sujar outra frigideira.",
      "Prove o sal dos dois, solte o arroz com um garfo e monte o prato com feijão e couve sobre o arroz; cheiro-verde picado e gomos de laranja por cima, se tiver.",
    ],
  },
  "Lentilha com legumes e arroz": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("cominho em pó", "1/2 colher de chá", "no refogado da cebola e da cenoura", false, "colorau colore sem o perfume terroso do cominho"),
      t("louro", "1 folha", "cozinhando junto com a lentilha", false, "retire a folha antes de servir; sem ela o prato fica mais simples"),
      t("sal e pimenta-do-reino", "a gosto", "provando a lentilha já macia", true, "um fio de limão no prato realça sem precisar de mais sal"),
    ],
    passos: [
      "Lave a lentilha seca e escorra; ela não precisa de molho, que é a vantagem dela sobre o feijão num dia corrido.",
      "Numa panela, refogue a cebola picada e a cenoura em cubinhos pequenos em óleo por 4 minutos, com o cominho, até a cebola murchar.",
      "Junte a lentilha e três xícaras de água, acrescente o louro e cozinhe tampado em fogo baixo por 18 a 20 minutos, até os grãos macios mas ainda inteiros.",
      "Enquanto a lentilha cozinha, faça o arroz branco soltinho na segunda panela, do seu jeito, e mantenha tampado.",
      "Acerte sal e pimenta da lentilha, retire o louro e sirva sobre o arroz, com cheiro-verde picado e um fio de limão por cima, se tiver.",
    ],
  },
  "Salada de grão-de-bico com pepino e tomate": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("limão espremido", "suco de 1 unidade", "sobre a salada montada, antes de descansar", true, "vinagre de maçã, 1 colher de sopa, cumpre o papel ácido"),
      t("azeite", "2 colheres de sopa", "junto com o limão, como molho da salada", true, "óleo comum funciona, mas perde o perfume do azeite"),
      t("sal e pimenta-do-reino", "a gosto", "provando depois do descanso curto", true, "grão-de-bico de lata já vem salgado; escorra e prove antes"),
    ],
    passos: [
      "Escorra o grão-de-bico já cozido e enxágue em água corrente; se for de lata, isso tira o gosto da conserva e parte do sal.",
      "Corte o pepino em cubinhos do tamanho do grão e o tomate em cubos um pouco maiores, retirando as sementes se estiver muito aguado.",
      "Junte tudo numa tigela funda e, se usar cebola, fatie bem fina e deixe 5 minutos no suco de limão antes de misturar, para perder a ardência.",
      "Tempere com limão, azeite, sal e pimenta, misture com cuidado e descanse 10 minutos fora da geladeira para o grão absorver o molho.",
      "Prove o sal de novo, jogue cheiro-verde picado se tiver e sirva como prato único leve ou acompanhamento de arroz e legumes grelhados.",
    ],
  },
  "Curry de tofu com leite de coco": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("curry em pó", "1 colher de sopa", "frito no óleo por 30 segundos antes do leite de coco", true, "cúrcuma com cominho e coentro em pó imita parte do perfume"),
      t("sal", "1 colher de chá rasa", "no molho, provando antes de o tofu entrar", true, "um fio de shoyu salga e escurece o molho; reduza o sal se usar"),
      t("limão espremido", "suco de 1/2 unidade", "no fim, fora do fogo", false, "vinagre de maçã, 1 colher de chá, no lugar do limão"),
    ],
    passos: [
      "Escorra o tofu, seque com papel-toalha e corte em cubos de uns 2 centímetros; tofu molhado desmancha e não pega o molho.",
      "Se for acompanhar com arroz, coloque o arroz para cozinhar na segunda panela agora, para ficar pronto junto com o curry.",
      "Numa panela larga, aqueça óleo, frite o curry em pó por 30 segundos mexendo e junte o tomate picado, cozinhando 4 minutos até virar um molho ralo.",
      "Despeje o leite de coco, tempere com sal e ferva de leve por 3 minutos; se usar abobrinha, ela entra agora em cubos e cozinha junto.",
      "Acomode os cubos de tofu no molho e cozinhe em fogo baixo por 5 minutos, sacudindo a panela em vez de mexer com colher; desligue, pingue o limão e sirva sobre o arroz, se tiver feito.",
    ],
  },
  "Tofu grelhado com shoyu e gengibre": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("shoyu", "3 colheres de sopa", "metade na marinada curta, metade na frigideira quente no fim", true, "shoyu light pede um fio a mais para o mesmo sal"),
      t("gengibre ralado", "1 colher de chá cheia", "na marinada, junto com o shoyu", true, "gengibre em pó, 1/2 colher de chá, perfuma menos"),
      t("sal", "quase nada, a gosto", "só se o shoyu não der conta", false, "prove um cubo grelhado antes de salgar a leva inteira"),
    ],
    passos: [
      "Corte o tofu em fatias grossas ou cubos grandes e seque bem com papel-toalha, apertando de leve: superfície seca é o que doura na frigideira.",
      "Misture metade do shoyu com o gengibre ralado, envolva o tofu e descanse 10 minutos enquanto a frigideira esquenta.",
      "Aqueça uma frigideira larga com um fio de óleo até quase fumegar e deite o tofu numa camada só, sem amontoar.",
      "Grelhe por 3 a 4 minutos de cada lado sem ficar mexendo, até formar uma crosta dourada que solta sozinha da frigideira.",
      "Despeje o restante do shoyu pelas bordas quentes, sacuda a panela por 30 segundos para glacear e sirva com cebolinha picada por cima e arroz já cozido ao lado, se tiver.",
    ],
  },
  "Omelete de forno com legumes": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal e pimenta-do-reino", "a gosto", "nos ovos batidos, lembrando que a mussarela salga", true, "queijo bem salgado dispensa parte do sal dos ovos"),
      t("orégano seco", "1 colher de chá", "polvilhado sobre a mussarela antes do forno", false, "cheiro-verde picado por cima depois de assado também perfuma"),
      t("alho em pó", "1/2 colher de chá", "nos ovos batidos", false, "um dente de alho amassado refogado com os legumes faz o mesmo papel"),
    ],
    passos: [
      "Aqueça o forno a 190 °C e unte uma assadeira pequena ou refratário; omelete de forno gruda se a forma estiver seca.",
      "Rale a cenoura grossa, corte a abobrinha em cubinhos pequenos e, se usar tomate, retire as sementes para não aguarem a massa.",
      "Bata os ovos numa tigela com sal, pimenta e alho em pó só até misturar, e incorpore os legumes e metade da mussarela ralada.",
      "Despeje na assadeira, cubra com o restante da mussarela e o orégano e asse por 18 a 20 minutos, até firmar no centro e dourar as bordas.",
      "Descanse 3 minutos antes de cortar em quadrados, para não desmanchar; sirva quente ou morno, com cheiro-verde por cima se tiver.",
    ],
  },
  "Ovos no molho de tomate com feijão": {
    panelas: 1, dificuldade: "media",
    temperos: [
      t("cominho em pó", "1/2 colher de chá", "no molho de tomate, antes de o feijão entrar", false, "páprica defumada muda o perfume e também combina com ovo"),
      t("pimenta calabresa", "1 pitada", "no molho, para um ardor de fundo", false, "molho de pimenta à mesa deixa cada um decidir"),
      t("sal", "a gosto", "provando o molho já com o feijão", true, "feijão de sobra já temperado pede pouco reforço"),
    ],
    passos: [
      "Esta é a ideia do shakshouka em versão de despensa: em vez de feijão branco, entra o feijão cozido que houver em casa, com um pouco do caldo.",
      "Numa frigideira larga com tampa, refogue o pimentão em tiras finas em óleo por 4 minutos, junte o tomate picado, o cominho e a pimenta e cozinhe até virar um molho espesso, uns 8 minutos.",
      "Misture o feijão com parte do caldo, acerte o sal e ferva de leve por 3 minutos; o molho deve ficar grosso o bastante para segurar os ovos.",
      "Abra covinhas no molho com as costas da colher e quebre um ovo em cada uma, tampe e cozinhe em fogo bem baixo por 5 a 6 minutos.",
      "O ponto é clara firme e gema ainda mole ao balançar a frigideira; desligue, jogue cheiro-verde se tiver e sirva direto da frigideira, com arroz já cozido ou pão para recolher o molho.",
    ],
  },
  "Hambúrguer de lentilha com aveia": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("cominho em pó", "1 colher de chá", "na massa de lentilha, junto com a cenoura", false, "colorau dá cor sem o perfume terroso"),
      t("alho amassado", "2 dentes", "refogado com a cenoura ralada", true, "alho em pó, 1/2 colher de chá, misturado na massa"),
      t("sal e pimenta-do-reino", "a gosto", "provando a massa antes de modelar", true, "um fio de shoyu tempera e escurece; reduza o sal se usar"),
    ],
    passos: [
      "Cozinhe a lentilha seca em água por 15 minutos, até macia mas sem desmanchar, escorra muito bem e amasse metade dos grãos com um garfo.",
      "Refogue a cenoura ralada fina com o alho em óleo por 3 minutos, até murchar e secar a água que ela solta.",
      "Misture lentilha, cenoura, aveia, cominho, sal e pimenta e descanse 10 minutos: a aveia hidrata e é ela que dá liga sem ovo.",
      "Modele discos grossos com as mãos úmidas, apertando bem; se a massa rachar nas bordas, junte uma colher de água e amasse de novo.",
      "Grelhe numa frigideira com óleo por 4 minutos de cada lado, sem apertar, até criar crosta; monte no pão tostado com alface seca e tomate, se tiver.",
    ],
  },
  "Sopa de ervilha com hortelã e batata": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("hortelã fresca", "8 folhas picadas", "no fim, com o fogo desligado", true, "hortelã seca, 1 colher de chá, entra junto com a batata"),
      t("alho amassado", "2 dentes", "no refogado da cebola", false, "alho-poró fatiado refogado junto também perfuma a sopa"),
      t("sal e pimenta-do-reino", "a gosto", "provando a sopa já batida ou amassada", true, "um fio de limão no prato levanta o sabor sem mais sal"),
    ],
    passos: [
      "Use ervilha fresca ou congelada para caber no tempo da receita; ervilha seca pede molho e cozimento bem mais longo.",
      "Refogue a cebola picada e o alho em óleo por 4 minutos numa panela funda, sem deixar dourar demais.",
      "Junte a batata em cubos pequenos, cubra com um litro de água quente e cozinhe por 12 minutos, até a batata começar a desmanchar nas bordas.",
      "Acrescente a ervilha e cozinhe mais 6 minutos, só até ficar macia e verde viva; ervilha cozida demais perde a cor e o frescor.",
      "Amasse parte da sopa com o amassador ou bata metade e volte à panela, acerte sal e pimenta, desligue e misture a hortelã picada; sirva com um fio de azeite e limão, se tiver.",
    ],
  },
  "Galinha caipira rápida de panela": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("colorau", "1 colher de chá", "no refogado da cebola, para dar a cor da galinha caipira", false, "cúrcuma amarela mais e perfuma diferente"),
      t("alho amassado", "3 dentes", "esfregado nos pedaços de frango com o sal", true, "alho em pó, 1 colher de chá, no tempero do frango"),
      t("sal e pimenta-do-reino", "a gosto", "no frango, antes de dourar", true, "prove o caldo depois da pressão antes de reforçar"),
    ],
    passos: [
      "Galinha caipira de verdade é dura e demora; esta versão rápida usa frango comum em pedaços pequenos, temperado com sal, pimenta e alho.",
      "Doure os pedaços numa panela de pressão com óleo, sem amontoar, por 4 minutos de cada lado; essa crosta é o sabor que imita o cozimento longo.",
      "Junte a cebola picada e o colorau, refogue 3 minutos raspando o fundo e acrescente o tomate picado e um copo de água quente.",
      "Tampe e cozinhe na pressão por 12 minutos depois que chiar; enquanto isso, cozinhe o arroz na segunda panela, se for acompanhar.",
      "Tire a pressão com cuidado, confira se a carne soltou do osso sem rosado junto a ele, apure o molho destampado por 4 minutos e finalize com cheiro-verde, se tiver.",
    ],
  },
  "Arroz com pequi e frango simples": {
    panelas: 1, dificuldade: "media",
    temperos: [
      t("sal", "1 colher de chá e meia", "no frango e ajuste no caldo do arroz", true, "prove o caldo com o pequi antes de reforçar"),
      t("alho amassado", "3 dentes", "no refogado da cebola, depois de dourar o frango", true, "alho em pó, 1 colher de chá"),
      t("cheiro-verde picado", "2 colheres de sopa", "por cima do arroz pronto", false, "coentro picado, para quem gosta do perfume forte"),
    ],
    passos: [
      "Avise a mesa antes de servir: pequi se come raspando a polpa com os dentes, nunca mordendo, porque por dentro há espinhos finos escondidos.",
      "Tempere os pedaços pequenos de frango com sal e doure numa panela larga com óleo por 6 minutos, virando para pegar cor de todos os lados.",
      "Junte a cebola picada e o alho, refogue 3 minutos e acrescente os pequis inteiros com um copo de água quente; cozinhe tampado por 8 minutos.",
      "Misture o arroz lavado, complete a água até cobrir um dedo acima dos grãos, prove o sal e, se usar pimenta, junte-a inteira para perfumar sem arder.",
      "Cozinhe tampado em fogo baixo por 12 a 15 minutos, descanse 5 minutos sem abrir, solte com garfo sem esmagar os pequis e sirva com cheiro-verde por cima, se tiver.",
    ],
  },
  "Carne de sol com pirão de leite": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("manteiga", "2 colheres de sopa", "na frigideira da carne e um pouco no pirão", true, "manteiga de garrafa, se tiver, é o perfume clássico do sertão"),
      t("sal", "quase nada, a gosto", "só no pirão, provando depois da farinha", true, "a carne de sol manda no sal do prato; não salgue a carne"),
      t("cheiro-verde picado", "2 colheres de sopa", "por cima da carne acebolada", false, "coentro picado também combina com carne de sol"),
    ],
    passos: [
      "Se a carne de sol estiver muito salgada, deixe de molho em água por 1 hora trocando a água uma vez; esse molho fica fora do tempo da receita. Escorra e seque bem.",
      "Corte a carne em tiras ou cubos e frite numa frigideira larga com metade da manteiga por 7 a 8 minutos, até dourar as bordas.",
      "Se usar cebola, junte em rodelas à frigideira nos últimos 3 minutos, para murchar na gordura da carne sem queimar.",
      "Numa panela, ferva o leite com o restante da manteiga e despeje a farinha de mandioca em fio, mexendo sem parar com colher de pau para não empelotar.",
      "Cozinhe o pirão por 3 minutos mexendo, até ficar cremoso e soltar do fundo; prove o sal, sirva a carne sobre o pirão e finalize com cheiro-verde, se tiver.",
    ],
  },
  "Galinhada mineira de panela com milho": {
    panelas: 1, dificuldade: "media",
    temperos: [
      t("cúrcuma", "1 colher de chá", "no refogado, para o arroz ficar dourado", false, "colorau deixa o arroz avermelhado em vez de amarelo"),
      t("sal e pimenta-do-reino", "a gosto", "no frango, antes de dourar, e ajuste no caldo", true, "prove o caldo antes de o arroz entrar"),
      t("cheiro-verde picado", "3 colheres de sopa", "misturado no fim, fora do fogo", false, "cebolinha picada também finaliza a galinhada"),
    ],
    passos: [
      "Nesta galinhada mineira o milho é a base do prato, não enfeite: é ele que adoça o arroz e diferencia esta panela de outras galinhadas.",
      "Tempere os pedaços de frango com sal e pimenta e doure bem numa panela larga com óleo, uns 5 minutos de cada lado, sem amontoar.",
      "Retire o frango, refogue cebola e alho na gordura que ficou, junte o tomate picado e a cúrcuma e cozinhe até virar um molho espesso.",
      "Volte o frango, junte o milho debulhado, a pimenta inteira se usar e água quente até quase cobrir e cozinhe tampado por 10 minutos, até o frango cozinhar junto ao osso.",
      "Acrescente o arroz lavado, ajuste o sal do caldo, tampe e cozinhe em fogo baixo por 12 a 15 minutos sem abrir toda hora; descanse 5 minutos, solte com garfo e misture o cheiro-verde, se tiver.",
    ],
  },
  "Arroz de cuxá simples com ovo": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("alho amassado", "3 dentes", "no refogado das folhas de cuxá", false, "sem alho o cuxá fica só no azedinho da folha; também funciona"),
      t("sal", "1 colher de chá", "no arroz e ajuste no molho de cuxá", true, "prove o molho antes de salgar: a folha já tem sabor marcante"),
      t("pimenta dedo-de-moça", "1 unidade sem sementes, picada", "no molho de cuxá, para perfumar sem arder demais", false, "pimenta-de-cheiro picada perfuma com menos ardor"),
    ],
    passos: [
      "Esta é a versão simples do arroz de cuxá maranhense, sem camarão: quem sustenta o prato é a folha de vinagreira e o ovo por cima.",
      "Cozinhe o arroz branco soltinho numa panela, com sal, e mantenha tampado enquanto faz o cuxá.",
      "Na outra panela, frite os ovos num fio de óleo até a clara firmar e a gema ainda mole, retire e reserve num prato.",
      "Na mesma panela, refogue o alho e a pimenta, se usar, junte as folhas de cuxá picadas e o tomate e cozinhe com meia xícara de água por 8 a 10 minutos, até desmancharem num molho verde e azedinho; acerte o sal.",
      "Misture o molho de cuxá ao arroz quente ou sirva por cima de cada prato, acomode o ovo frito sobre o arroz e leve à mesa na hora.",
    ],
  },
  "Vatapá baiano rápido com frango desfiado": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("dendê", "1 colher de sopa", "no fim, mexendo no creme já pronto", false, "sem dendê o vatapá perde a cor e o perfume baiano, mas continua cremoso"),
      t("gengibre ralado", "1 colher de chá", "no leite de coco, enquanto aquece", false, "gengibre em pó, 1/2 colher de chá"),
      t("sal", "a gosto", "provando o creme já encorpado", true, "frango desfiado de sobra já temperado pede pouco sal"),
    ],
    passos: [
      "Vatapá tradicional leva pão ou farinha cozinhando devagar; esta versão rápida engrossa com farinha de trigo e usa frango desfiado já pronto.",
      "Bata no liquidificador o leite de coco com o amendoim até virar um creme liso, sem pedaços grandes de amendoim.",
      "Despeje numa panela, junte o gengibre e aqueça em fogo baixo; dissolva a farinha de trigo em meia xícara de água fria e misture em fio, mexendo sempre.",
      "Cozinhe mexendo por 6 a 8 minutos, até o creme encorpar, brilhar e soltar do fundo; farinha crua tem gosto, então não tenha pressa nesta etapa.",
      "Misture o frango desfiado, aqueça por 3 minutos, acerte o sal e, se usar dendê, incorpore agora; sirva de colher, com arroz cozido na segunda panela se for acompanhar.",
    ],
  },
  "Bobó de camarão rápido adaptado": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("dendê", "1 colher de sopa", "metade no refogado do tomate, metade no fim", false, "sem dendê o bobó fica mais pálido; o leite de coco segura o sabor"),
      t("coentro picado", "3 colheres de sopa", "no fim, com o fogo desligado", true, "cheiro-verde sem coentro muda a assinatura do prato"),
      t("sal", "a gosto", "nos camarões e ajuste no creme", true, "prove o creme de mandioca antes de reforçar"),
    ],
    passos: [
      "Cozinhe a mandioca descascada em água com sal por 15 a 18 minutos, até o garfo entrar fácil; retire o fio central de cada pedaço.",
      "Bata a mandioca quente no liquidificador com parte da água do cozimento e metade do leite de coco, até virar um creme liso e espesso.",
      "Na mesma panela da mandioca, já vazia, refogue cebola e tomate picados em óleo, com metade do dendê se usar, por 5 minutos, até virar um molho ralo; a segunda panela fica para o arroz, se for acompanhar.",
      "Despeje o creme de mandioca sobre o refogado, junte o restante do leite de coco e ferva de leve por 3 minutos, mexendo para não grudar no fundo.",
      "Acrescente os camarões limpos e cozinhe só 3 a 4 minutos, até rosados e curvados em C; desligue, misture o coentro e o restante do dendê e sirva com o arroz da segunda panela, se tiver feito.",
    ],
  },
  "Escondidinho de charque com abóbora": {
    panelas: 3, dificuldade: "media",
    temperos: [
      t("manteiga do purê de abóbora", "1 colher de sopa", "no purê de abóbora, ainda quente", false, "um fio de azeite também dá brilho ao purê"),
      t("sal", "pouco, a gosto", "só no purê, provando antes de montar", true, "charque e queijo coalho já salgam o conjunto"),
      t("cheiro-verde picado", "2 colheres de sopa", "no charque refogado, fora do fogo", false, "coentro picado combina com abóbora e charque"),
    ],
    passos: [
      "Cozinhe a abóbora em cubos em água com pouco sal por 12 a 15 minutos, até desmanchar; escorra bem, porque purê aguado afunda o escondidinho.",
      "Amasse a abóbora quente com o leite aos poucos e a manteiga, até um purê firme que sustenta a colher; prove o sal com cuidado.",
      "Numa frigideira, frite o charque dessalgado e desfiado ou picado bem fino por 6 minutos, com a cebola se usar, até dourar as pontas; misture o cheiro-verde fora do fogo.",
      "Monte numa assadeira ou refratário: metade do purê, todo o charque, o restante do purê por cima, alisando com as costas da colher.",
      "Cubra com o queijo coalho ralado ou em fatias finas e leve ao forno quente ou à airfryer por 10 minutos, só até o queijo derreter e dourar em pontos; descanse 5 minutos antes de servir.",
    ],
  },
  "Arroz carreteiro de linguiça simples": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("alho amassado", "3 dentes", "no refogado da cebola, na gordura da linguiça", true, "alho em pó, 1 colher de chá, junto com o arroz"),
      t("colorau", "1 colher de chá", "na gordura da linguiça, antes do arroz", false, "páprica defumada reforça o defumado da linguiça"),
      t("sal", "pouco, a gosto", "provando o caldo antes de tampar", true, "a linguiça manda no sal; quase nunca precisa de reforço"),
    ],
    passos: [
      "O carreteiro clássico é de charque; este troca a base para linguiça, que já vem temperada e solta a gordura onde o arroz vai fritar.",
      "Corte a linguiça em rodelas e frite numa panela larga até dourar e soltar gordura, cerca de 6 minutos, sem pressa.",
      "Na mesma gordura, refogue a cebola, o alho e o tomate picados, com o colorau e o pimentão em cubinhos se usar, raspando o fundo da panela.",
      "Junte o arroz lavado, frite os grãos por 2 minutos misturando com a linguiça e cubra com água quente, um dedo acima do arroz; prove o sal.",
      "Tampe e cozinhe em fogo baixo por 12 a 15 minutos, descanse 5 minutos tampado e solte com garfo; o ponto do carreteiro é úmido, e o cheiro-verde vai por cima se tiver.",
    ],
  },
  "Moqueca de ovo com leite de coco": {
    panelas: 1, dificuldade: "media",
    temperos: [
      t("colorau", "1 colher de chá", "dissolvido no óleo quente do refogado", true, "páprica doce, mesma quantidade"),
      t("coentro e cebolinha", "3 colheres de sopa picados", "metade no molho, metade no fim", false, "só cebolinha, se coentro dividir a mesa"),
      t("sal", "a gosto", "provando o molho antes de os ovos entrarem", true, "um fio de limão no prato realça sem mais sal"),
    ],
    passos: [
      "Moqueca capixaba de verdade é de peixe, sem leite de coco; esta versão adaptada troca o peixe por ovo pochê no molho de tomate com leite de coco.",
      "Numa panela larga, aqueça óleo com o colorau sem queimar e faça camadas de cebola, tomate e pimentão fatiados, como uma cama para os ovos.",
      "Despeje o leite de coco, tempere com sal e metade do cheiro-verde e ferva de leve por 6 minutos, até o molho encorpar um pouco.",
      "Abaixe o fogo ao mínimo, abra covinhas no molho e quebre um ovo em cada uma; tampe e cozinhe por 5 a 6 minutos, sem mexer com colher.",
      "Confira a clara firme e a gema ainda mole, finalize com o restante do cheiro-verde, se usar, e sirva direto da panela, com arroz já cozido ao lado para recolher o molho.",
    ],
  },
  "Compota de mamão com cravo sem açúcar": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("cravo-da-índia", "4 unidades", "na panela desde o começo do cozimento", true, "retire os cravos antes de servir para ninguém morder um"),
      t("canela em pau", "1 unidade", "fervendo junto com o mamão", true, "canela em pó, 1 colher de chá, mexida no fim"),
      t("limão espremido", "suco de 1/2 unidade", "no fim, fora do fogo", true, "raspas de laranja perfumam sem a acidez do limão"),
    ],
    passos: [
      "Escolha mamão maduro, mas ainda firme: sem açúcar na receita, é o doce natural da fruta que sustenta a compota, e mamão mole demais desmancha.",
      "Descasque, retire as sementes e corte a polpa em cubos grandes, de uns 3 centímetros, para aguentarem o cozimento sem virar purê.",
      "Coloque numa panela com meia xícara de água, os cravos e a canela em pau e cozinhe tampado em fogo baixo por 15 minutos.",
      "Destampe e cozinhe mais 8 a 10 minutos, mexendo com cuidado de vez em quando, até os cubos translúcidos e o caldo reduzido a uma calda rala da própria fruta.",
      "Desligue, junte o suco de limão e a baunilha se usar, retire cravos e canela e sirva morno ou gelado, com coco ralado sem açúcar por cima se tiver.",
    ],
  },
  "Doce de leite de coco sem açúcar adaptado": {
    panelas: 1, dificuldade: "media",
    temperos: [
      t("canela em pau", "1 unidade", "na redução do leite de coco, do começo ao fim", true, "canela em pó, 1 colher de chá, só no fim para não escurecer demais"),
      t("baunilha", "1 colher de chá", "fora do fogo, no creme já reduzido", false, "raspas de limão por cima dão frescor no lugar da baunilha"),
      t("pitada de sal", "1 pitada", "no começo da redução", true, "não substitua: sem sal o coco fica sem graça, mesmo sem açúcar"),
    ],
    passos: [
      "Seja honesto com o nome: isto não é doce de leite tradicional, que leva leite e açúcar; é um creme de coco reduzido, sem açúcar adicionado, para comer de colher.",
      "Despeje o leite de coco numa panela larga e funda, junte a canela em pau e a pitada de sal e leve ao fogo médio até começar a ferver.",
      "Abaixe o fogo e reduza por 20 a 25 minutos, mexendo com frequência e raspando o fundo, porque leite de coco gruda e queima fácil no fim.",
      "Quando o creme estiver espesso, brilhante e soltando do fundo ao passar a colher, misture o coco ralado sem açúcar e cozinhe mais 3 minutos.",
      "Desligue, retire a canela, junte a baunilha se usar e passe para um pote; ele firma mais ao esfriar e fica melhor gelado, com raspas de limão por cima se tiver.",
    ],
  },
};
