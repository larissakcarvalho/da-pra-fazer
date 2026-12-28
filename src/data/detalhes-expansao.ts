/**
 * Detalhes próprios das receitas da expansão: passos, temperos, panelas e
 * dificuldade, receita por receita, com redação própria.
 *
 * Mesmo padrão de detalhes-receitas.ts: `panelas` conta os recipientes de
 * preparo usados de fato e `dificuldade` segue a técnica, não só o
 * relógio. Os temperos são do prato — cuscuz com leite não leva o mesmo
 * conjunto da tapioca de banana — e cada passo traz tempo, ponto e o
 * cuidado que evita o erro mais comum daquele preparo.
 */
import type { Seasoning } from "../types.js";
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

/** Um detalhe por receita da expansão, indexado pelo título exato. */
export const DETALHES_EXPANSAO: Record<string, DetalheReceita> = {
  "Cuscuz com leite e queijo coalho": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1/2 colher de chá", "na massa do flocão, antes de hidratar", true, "queijo coalho já é salgado; prove antes de aumentar"),
      t("manteiga derretida", "1 colher de sopa", "sobre o cuscuz desenformado, ainda quente", true, "manteiga de garrafa, se tiver, perfuma mais"),
      t("açúcar", "1 colher de chá", "no leite morno, para quem gosta do contraste", false, "sem açúcar o leite só umedece; também funciona"),
    ],
    passos: [
      "Misture o flocão com o sal e hidrate com cerca de meia xícara de água, mexendo com os dedos até virar uma farofa úmida que aperta e solta; descanse 10 minutos.",
      "Coloque a massa na cuscuzeira sem apertar, só nivelando com a colher, e cozinhe no vapor por 10 minutos depois que a água ferver.",
      "Enquanto isso, aqueça o leite até quase ferver e doure as fatias de queijo coalho numa frigideira seca, 2 minutos de cada lado.",
      "Desenforme o cuscuz num prato fundo, regue com o leite morno aos poucos para ele absorver sem virar papa.",
      "Cubra com o queijo coalho dourado e a manteiga derretida e sirva na hora, com café passado se tiver.",
    ],
  },
  "Tapioca de banana com canela": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("canela em pó", "1 colher de chá", "sobre a banana, antes de dobrar a tapioca", true, "canela em pau ralada na hora fica mais perfumada"),
      t("açúcar mascavo", "1 colher de chá", "junto com a canela, só se a banana estiver verde", false, "mel por cima depois de pronta, um fio fino"),
      t("pitada de sal", "1 pitada", "na goma peneirada, para realçar o doce", false, "pode omitir se preferir só o sabor da banana"),
    ],
    passos: [
      "Peneire a goma de tapioca para tirar os gruminhos e misture a pitada de sal; goma peneirada espalha fina e não racha.",
      "Aqueça uma frigideira antiaderente em fogo médio e espalhe a goma com uma colher, formando um disco fino e uniforme.",
      "Quando as bordas soltarem da frigideira, em cerca de 1 minuto, espalhe a pasta de amendoim numa metade do disco e distribua as rodelas de banana por cima.",
      "Polvilhe a canela sobre a banana, dobre a tapioca ao meio com uma espátula e deixe mais 30 segundos para aquecer o recheio e derreter levemente a pasta.",
      "Sirva imediatamente, porque tapioca espera mal: esfriando, ela endurece e perde a maciez.",
    ],
  },
  "Tapioca de frango desfiado com tomate": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("colorau", "1/2 colher de chá", "no refogado do frango com o tomate", false, "páprica doce dá cor parecida, com perfume diferente"),
      t("cheiro-verde picado", "2 colheres de sopa", "no frango já desligado, antes de rechear", false, "cebolinha fina também refresca o recheio"),
      t("sal e pimenta-do-reino", "a gosto", "provando o frango antes de montar", true, "frango de sobra já temperado pede pouco sal"),
    ],
    passos: [
      "Refogue o tomate picado num fio de óleo por 3 minutos, até virar um molhinho, e junte o frango desfiado com o colorau.",
      "Cozinhe por mais 3 minutos mexendo, só para o frango absorver o molho sem ressecar; acerte sal e pimenta.",
      "Desligue, misture o cheiro-verde e, se usar requeijão, incorpore agora para o recheio ficar cremoso.",
      "Espalhe a goma peneirada na frigideira quente, espere as bordas soltarem e coloque o recheio numa metade.",
      "Dobre ao meio, aperte levemente com a espátula por 30 segundos e sirva quente, com o queijo derretendo por dentro.",
    ],
  },
  "Pão de queijo de frigideira": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1/2 colher de chá", "na massa, junto com o polvilho", true, "parmesão e mussarela já salgam; não exagere"),
      t("orégano seco", "1/2 colher de chá", "polvilhado sobre a massa na frigideira", false, "alecrim bem picadinho muda o perfume, mas combina"),
      t("queijo parmesão ralado", "2 colheres de sopa", "na massa, para reforçar o sabor de queijo", false, "queijo minas curado ralado cumpre o mesmo papel"),
    ],
    passos: [
      "Numa tigela, misture o polvilho, o ovo, o leite, o sal e metade da mussarela ralada até virar uma massa mole e homogênea.",
      "Aqueça uma frigideira antiaderente untada em fogo baixo e despeje a massa, espalhando como uma panqueca grossa.",
      "Tampe e cozinhe por 4 a 5 minutos, até a superfície firmar e a base dourar sem queimar.",
      "Espalhe o restante da mussarela e o orégano por cima, tampe de novo por 2 minutos para o queijo derreter.",
      "Deslize para um prato, corte em fatias como pizza e sirva quente, com o queijo ainda puxando.",
    ],
  },
  "Bolo de cenoura com cobertura de chocolate": {
    panelas: 3, dificuldade: "media",
    temperos: [
      t("canela em pó", "1/2 colher de chá", "na massa, junto com a farinha", false, "noz-moscada ralada, uma pitada, também aquece o sabor"),
      t("sal", "1 pitada", "na massa, para equilibrar o açúcar", true, "não substitua: sem sal o bolo fica enjoativo"),
      t("baunilha", "1 colher de chá", "na cobertura de chocolate, fora do fogo", false, "raspas de laranja na cobertura combinam com a cenoura"),
    ],
    passos: [
      "Bata no liquidificador a cenoura picada, os ovos, o óleo e o açúcar por 2 minutos, até virar um creme liso e laranja.",
      "Despeje numa tigela e incorpore a farinha peneirada com o fermento e a canela, mexendo só até sumir a farinha seca.",
      "Asse em forma untada e enfarinhada a 180 °C por 35 a 40 minutos; o palito deve sair limpo do centro do bolo.",
      "Para a cobertura, leve o chocolate com um pouco de leite ao fogo baixo mexendo até engrossar levemente e brilhar.",
      "Desligue, junte a baunilha e espalhe a cobertura sobre o bolo ainda morno, deixando escorrer pelas laterais.",
    ],
  },
  "Panqueca fofinha com banana e mel": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("canela em pó", "1/2 colher de chá", "na massa, junto com a farinha", false, "cacau em pó transforma em panqueca de chocolate"),
      t("baunilha", "1 colher de chá", "na parte líquida da massa", false, "raspas de limão deixam a massa mais fresca"),
      t("mel", "2 colheres de sopa", "em fio sobre a pilha, na hora de servir", true, "geleia de fruta ou pasta de amendoim também cobrem bem"),
    ],
    passos: [
      "Misture a farinha, o fermento, a canela e uma pitada de sal numa tigela; noutra, bata o ovo com o leite e a baunilha.",
      "Junte o líquido ao seco mexendo pouco, só até hidratar: gruminhos pequenos são bem-vindos e deixam a panqueca fofa.",
      "Descanse a massa por 5 minutos enquanto aquece uma frigideira antiaderente untada em fogo médio-baixo.",
      "Despeje conchas de massa e cozinhe até bolhas estourarem na superfície, cerca de 2 minutos; vire e doure o outro lado por 1 minuto.",
      "Empilhe as panquecas com rodelas de banana entre elas e finalize com o fio de mel por cima da pilha.",
    ],
  },
  "Ovos mexidos cremosos com queijo": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1/2 colher de chá", "nos ovos batidos, antes de ir à frigideira", true, "queijo já salga; prove antes de reforçar"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "sobre os ovos prontos, no prato", false, "páprica defumada dá cor e um fundo defumado"),
      t("cebolinha picada", "1 colher de sopa", "por cima, com o fogo já desligado", false, "cheiro-verde picado também refresca"),
    ],
    passos: [
      "Bata os ovos com o leite e o sal só até a gema e a clara se misturarem, sem espumar demais.",
      "Derreta a manteiga numa frigideira em fogo bem baixo; ovo mexido cremoso não combina com fogo alto.",
      "Despeje os ovos e mexa devagar com uma espátula, raspando o fundo em movimentos largos e contínuos.",
      "Quando ainda estiverem úmidos e brilhantes, desligue o fogo e misture a mussarela ralada: o calor residual derrete o queijo.",
      "Sirva imediatamente numa tigela ou sobre torrada, com a pimenta e a cebolinha por cima.",
    ],
  },
  "Sanduíche de frango desfiado com cenoura": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("mostarda", "1 colher de chá", "misturada ao requeijão do recheio", false, "limão espremido dá acidez parecida, mais leve"),
      t("cheiro-verde picado", "2 colheres de sopa", "no frango desfiado, antes de montar", false, "cebolinha fina também funciona bem aqui"),
      t("sal e pimenta-do-reino", "a gosto", "provando o recheio antes de fechar o sanduíche", true, "frango de sobra temperado pede ajuste menor"),
    ],
    passos: [
      "Numa tigela, misture o frango desfiado com a cenoura ralada fina e o cheiro-verde picado.",
      "Incorpore o requeijão com a mostarda até o recheio ficar úmido e ligado, sem virar pasta mole demais.",
      "Prove e acerte sal e pimenta; recheio de sanduíche precisa estar bem temperado porque o pão dilui o sabor.",
      "Monte sobre o pão com folhas de alface bem secas, que protegem o pão da umidade do recheio.",
      "Feche, aperte levemente com a palma da mão, corte ao meio na diagonal e sirva em seguida.",
    ],
  },
  "Sanduíche natural de atum com alface": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("limão espremido", "suco de 1/2 unidade", "sobre o atum escorrido, antes de misturar", true, "vinagre de maçã, 1 colher de chá, cumpre o papel ácido"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "na pasta de atum, provando ao final", false, "páprica doce colore sem apimentar"),
      t("cebolinha picada", "1 colher de sopa", "misturada à pasta de atum", false, "cheiro-verde picado também refresca a pasta"),
    ],
    passos: [
      "Escorra bem o atum da lata, apertando com um garfo, porque o líquido em excesso encharca o pão.",
      "Desfaça o atum numa tigela e misture o limão, a pimenta, a cebolinha e o requeijão, se usar, até virar uma pasta.",
      "Prove o sal com cuidado: atum em lata já vem salgado e raramente precisa de reforço.",
      "Monte o sanduíche com alface seca sobre o pão, a pasta de atum generosa e rodelas de tomate por cima.",
      "Feche, corte ao meio e sirva na hora; se for levar na marmita, monte o tomate separado para não molhar o pão.",
    ],
  },
  "Vitamina de mamão com aveia": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("canela em pó", "1/2 colher de chá", "batida junto ou polvilhada no copo", false, "cacau em pó muda a vitamina para um tom achocolatado"),
      t("mel", "1 colher de sopa", "no liquidificador, só se o mamão estiver verde", false, "banana madura adoça e engrossa ao mesmo tempo"),
      t("baunilha", "1/2 colher de chá", "batida com o leite e o mamão", false, "pode omitir: mamão maduro já perfuma sozinho"),
    ],
    passos: [
      "Descasque o mamão, retire as sementes e corte a polpa em pedaços grandes para o liquidificador trabalhar fácil.",
      "Coloque no copo o leite bem gelado, o mamão e a aveia, nessa ordem, para a aveia não grudar no fundo.",
      "Bata por 1 minuto até ficar cremoso e sem pedaços; se ficar grosso demais, complete com um pouco mais de leite.",
      "Prove o doce antes de adoçar: mamão bem maduro costuma dispensar mel ou açúcar.",
      "Sirva imediatamente num copo alto, com a canela polvilhada por cima, porque a aveia engrossa a vitamina ao descansar.",
    ],
  },
  "Bolo de fubá com queijo": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("erva-doce", "1 colher de chá", "na massa, junto com o fubá", false, "sem erva-doce o bolo fica só com o perfume do milho"),
      t("sal", "1 pitada", "na massa, para realçar o queijo", true, "queijo minas salgado pede só a pitada mesmo"),
      t("canela em pó", "1/2 colher de chá", "polvilhada sobre a fatia servida", false, "açúcar com canela por cima vira uma casquinha doce"),
    ],
    passos: [
      "Bata no liquidificador o leite, os ovos, o açúcar e o queijo minas em pedaços até virar um creme uniforme.",
      "Despeje numa tigela e misture o fubá, o fermento, a erva-doce e o sal, mexendo até a massa ficar homogênea e mole.",
      "Asse em forma untada e polvilhada com fubá a 180 °C por 35 a 40 minutos, até dourar e firmar no centro.",
      "Espere amornar por 10 minutos antes de desenformar, porque bolo de fubá quente quebra com facilidade.",
      "Sirva em fatias generosas com café passado; no dia seguinte, aqueça a fatia na frigideira para recuperar a maciez.",
    ],
  },
  "Arroz-doce com canela": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("canela em pau", "1 unidade", "fervendo junto com o arroz e o leite", true, "canela em pó no fim, se não tiver a em pau"),
      t("cravo-da-índia", "3 unidades", "na panela, desde o começo do cozimento", false, "retire os cravos antes de servir para ninguém morder um"),
      t("raspas de limão", "de 1/2 unidade", "no fim, com o fogo desligado", false, "raspas de laranja também perfumam o doce"),
    ],
    passos: [
      "Lave o arroz rapidamente e leve ao fogo com água suficiente para cobrir dois dedos acima, cozinhando até quase secar.",
      "Junte o leite quente, a canela em pau e os cravos, abaixe o fogo e cozinhe mexendo de vez em quando por 15 minutos.",
      "Quando o arroz estiver macio e o leite cremoso, acrescente o açúcar e cozinhe mais 5 minutos para encorpar.",
      "Desligue um pouco antes do ponto que você quer: arroz-doce engrossa bastante enquanto esfria na tigela.",
      "Retire a canela e os cravos, junte as raspas de limão e sirva morno ou gelado, com canela em pó por cima.",
    ],
  },
  "Mousse de limão com leite condensado": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("raspas de limão", "de 1 unidade", "misturadas à mousse e um pouco por cima", true, "raspas de laranja mudam o perfume, mas combinam"),
      t("pitada de sal", "1 pitada", "batida junto, para cortar o enjoativo", false, "pode omitir se preferir o doce mais direto"),
      t("hortelã fresca", "folhas para decorar", "sobre cada taça, na hora de servir", false, "uma rodela fina de limão também decora bem"),
    ],
    passos: [
      "Bata no liquidificador o leite condensado com o creme de leite por 1 minuto, até ficar bem homogêneo.",
      "Com o liquidificador ligado, despeje o suco de limão em fio: é o ácido que firma a mousse, sem gelatina.",
      "Bata mais 30 segundos, junte as raspas e a pitada de sal e prove o equilíbrio entre doce e azedo.",
      "Distribua em taças ou potinhos e leve à geladeira por pelo menos 2 horas para firmar por completo.",
      "Sirva gelada, com raspas frescas e a folha de hortelã por cima de cada taça.",
    ],
  },
  "Sorvete caseiro de banana com pasta de amendoim": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("canela em pó", "1/2 colher de chá", "batida junto com a banana congelada", false, "cacau em pó transforma em sorvete de chocolate"),
      t("pitada de sal", "1 pitada", "na pasta de amendoim, para realçar o sabor", false, "pasta já salgada dispensa a pitada"),
      t("mel", "1 colher de sopa", "em fio sobre as bolas servidas", false, "amendoim picado por cima dá crocância no lugar"),
    ],
    passos: [
      "Corte as bananas maduras em rodelas e congele num prato por pelo menos 4 horas; banana congelada é a base do sorvete.",
      "Bata as rodelas congeladas no processador ou liquidificador potente, parando para raspar as laterais algumas vezes.",
      "Quando virar uma farofa grossa, junte a pasta de amendoim, o leite aos poucos e a canela, e continue batendo.",
      "Pare quando a textura ficar cremosa e brilhante, como sorvete de máquina; bater demais derrete a mistura.",
      "Sirva em bolas na hora ou volte ao congelador por 1 hora para firmar mais, com o mel em fio por cima.",
    ],
  },
  "Maçã assada com aveia e canela": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("canela em pó", "1 colher de chá", "misturada à aveia da cobertura", true, "canela em pau ralada perfuma ainda mais"),
      t("açúcar mascavo", "1 colher de sopa", "na cobertura, para caramelizar no forno", false, "mel sobre a maçã pronta adoça sem caramelizar"),
      t("noz-moscada ralada", "1 pitada", "na cobertura, junto com a canela", false, "pode omitir: a canela já domina o perfume"),
    ],
    passos: [
      "Corte as maçãs ao meio, retire o miolo com as sementes com uma colher e faça um corte raso na casca para não estourar.",
      "Misture a aveia com a manteiga amolecida, o açúcar mascavo, a canela e a noz-moscada até virar uma farofa úmida.",
      "Recheie cada metade de maçã com a farofa, apertando levemente para ela não cair durante o forno.",
      "Asse em assadeira com um dedo de água no fundo a 190 °C por 25 minutos, até a maçã macia e a cobertura dourada.",
      "Sirva morna, sozinha ou com uma colher de iogurte natural por cima para contrastar o doce.",
    ],
  },
  "Crepioca de presunto e queijo": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("orégano seco", "1/2 colher de chá", "sobre o queijo, antes de dobrar", false, "manjericão fresco rasgado também combina com o presunto"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "na massa de ovo e tapioca", false, "páprica doce colore a massa sem apimentar"),
      t("sal", "1 pitada", "na massa, lembrando que presunto e queijo salgam", true, "se o presunto for bem salgado, dispense a pitada"),
    ],
    passos: [
      "Bata o ovo com a goma de tapioca, o sal e a pimenta até virar uma massa líquida e sem grumos de goma.",
      "Despeje numa frigideira antiaderente aquecida em fogo médio, girando para espalhar como uma panqueca fina.",
      "Quando a superfície firmar, em cerca de 2 minutos, distribua o presunto e a mussarela numa metade da massa.",
      "Polvilhe o orégano, dobre ao meio com a espátula e deixe mais 1 minuto para o queijo derreter por dentro.",
      "Sirva imediatamente, cortada ao meio, com o queijo puxando; crepioca fria perde a graça rápido.",
    ],
  },
  "Ovos cozidos no molho de tomate": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("páprica defumada", "1 colher de chá", "no molho, junto com a cebola refogada", false, "colorau dá cor sem o fundo defumado"),
      t("cominho em pó", "1/2 colher de chá", "no molho, antes de os ovos entrarem", false, "pode omitir se não gostar do perfume do cominho"),
      t("cheiro-verde picado", "3 colheres de sopa", "por cima, com o fogo desligado", true, "coentro picado muda o sotaque do prato, mas funciona"),
    ],
    passos: [
      "Cozinhe os ovos em água fervente por 9 minutos, escorra, resfrie em água fria e descasque com cuidado para não rasgar a clara.",
      "Refogue a cebola e o alho num fio de óleo por 4 minutos, junte o molho de tomate, a páprica e o cominho.",
      "Cozinhe o molho em fogo baixo por 8 minutos, até encorpar e perder o gosto de tomate cru; acerte o sal.",
      "Corte os ovos ao meio no sentido do comprimento e acomode as metades no molho, com a gema para cima.",
      "Tampe por 3 minutos só para aquecer os ovos sem endurecer a gema, jogue o cheiro-verde e sirva com arroz branco.",
    ],
  },
  "Fritada de batata com ovo e cebola": {
    panelas: 1, dificuldade: "media",
    temperos: [
      t("pimenta-do-reino moída", "1/2 colher de chá", "nos ovos batidos", false, "pimenta calabresa, uma pitada, para quem gosta de ardor"),
      t("cheiro-verde picado", "2 colheres de sopa", "nos ovos batidos, antes de despejar", false, "cebolinha fina também perfuma a fritada"),
      t("sal", "1 colher de chá rasa", "metade na batata, metade nos ovos", true, "queijo ralado por cima reduz a necessidade de sal"),
    ],
    passos: [
      "Corte as batatas em rodelas finas, de meio centímetro, para cozinharem por igual sem desmanchar na frigideira.",
      "Cozinhe as rodelas em óleo ou azeite em fogo baixo com a cebola fatiada por 12 minutos, mexendo de vez em quando, até macias.",
      "Bata os ovos com sal, pimenta e cheiro-verde, despeje sobre a batata e abaixe o fogo ao mínimo.",
      "Tampe e cozinhe por 6 a 8 minutos, até a superfície firmar mas ainda estar úmida no centro.",
      "Deslize para um prato, cubra com a frigideira e vire de uma vez para dourar o outro lado por 2 minutos; sirva em fatias.",
    ],
  },
  "Arroz com frango desfiado e milho": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("cúrcuma", "1/2 colher de chá", "no refogado, para amarelar o arroz", false, "colorau dá um tom mais avermelhado ao prato"),
      t("cheiro-verde picado", "3 colheres de sopa", "misturado no fim, fora do fogo", true, "cebolinha picada também finaliza bem"),
      t("sal e pimenta-do-reino", "a gosto", "provando o conjunto antes de servir", true, "arroz e frango de sobra já trazem sal; ajuste no fim"),
    ],
    passos: [
      "Refogue a cenoura ralada ou em cubinhos num fio de óleo por 3 minutos, até começar a amaciar e soltar a cor.",
      "Junte o frango desfiado e o milho escorrido, tempere com a cúrcuma e refogue por mais 3 minutos mexendo.",
      "Acrescente o arroz cozido soltando os grãos com um garfo, para ele aquecer sem empapar.",
      "Pingue duas colheres de água, tampe e deixe em fogo baixo por 4 minutos, só para os sabores se encontrarem.",
      "Desligue, misture o cheiro-verde, prove o sal e sirva como prato único, com salada ao lado se tiver.",
    ],
  },
  "Frango desfiado refogado com pimentão": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("colorau", "1 colher de chá", "no refogado da cebola e do pimentão", false, "páprica doce também colore o frango"),
      t("cominho em pó", "1/2 colher de chá", "junto com o frango desfiado", false, "pode omitir: o pimentão já perfuma o refogado"),
      t("cheiro-verde picado", "2 colheres de sopa", "no fim, com o fogo desligado", true, "coentro picado combina com o pimentão e o tomate"),
    ],
    passos: [
      "Corte o pimentão em tiras finas e a cebola em meias-luas; refogue os dois em óleo por 5 minutos, até murcharem.",
      "Junte o tomate picado e o colorau e cozinhe por 4 minutos, até o tomate desmanchar e virar um molho ralo.",
      "Acrescente o frango desfiado e o cominho, misturando bem para cada fio de frango pegar o molho.",
      "Cozinhe por mais 4 minutos em fogo médio, mexendo, até o líquido reduzir e o frango ficar úmido, não encharcado.",
      "Acerte o sal, desligue, jogue o cheiro-verde e sirva com arroz branco ou como recheio de tapioca e sanduíche.",
    ],
  },
  "Peito de frango grelhado com limão e ervas": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("lemon pepper", "1 colher de chá", "esfregado nos filés antes de grelhar", false, "raspas de limão com pimenta-do-reino fazem o mesmo papel"),
      t("alecrim picado", "1 colher de chá", "na marinada curta com o limão e o alho", false, "tomilho seco também perfuma o frango grelhado"),
      t("sal", "1 colher de chá rasa", "nos filés, 15 minutos antes de ir à frigideira", true, "lemon pepper já pode ter sal; confira o rótulo"),
    ],
    passos: [
      "Abra os filés de peito ao meio ou bata levemente para ficarem com espessura uniforme e grelharem por igual.",
      "Tempere com sal, alho amassado, suco de limão, alecrim e lemon pepper e descanse por 15 minutos fora da geladeira.",
      "Aqueça uma frigideira pesada com um fio de óleo até quase fumegar e deite os filés sem amontoar.",
      "Grelhe por 5 a 6 minutos de cada lado sem ficar mexendo, até dourar e o centro não estar mais rosado.",
      "Descanse os filés por 3 minutos antes de fatiar, para o suco voltar à carne e não escorrer todo no prato.",
    ],
  },
  "Coxa de frango assada com batata": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("páprica defumada", "1 colher de chá", "esfregada nas coxas com o alho", false, "colorau dá cor sem o defumado"),
      t("alecrim fresco", "2 ramos", "sobre as batatas, durante o forno", false, "tomilho seco polvilhado também perfuma a assadeira"),
      t("sal e pimenta-do-reino", "a gosto", "nas coxas e nas batatas, antes do forno", true, "tempere as batatas também, senão ficam sem graça"),
    ],
    passos: [
      "Tempere as coxas com sal, pimenta, alho amassado, páprica e um fio de óleo e descanse por 20 minutos, se tiver tempo.",
      "Corte as batatas em gomos grossos com casca, tempere com sal e óleo e espalhe numa assadeira grande.",
      "Acomode as coxas sobre as batatas com a pele para cima, junte a cebola em pétalas e os ramos de alecrim.",
      "Asse a 200 °C por 40 a 45 minutos, até a pele dourar e crocante e o suco sair transparente ao espetar a coxa.",
      "Sirva direto da assadeira, regando as batatas com o molho que se formou no fundo durante o forno.",
    ],
  },
  "Sobrecoxa na panela com molho de tomate": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("colorau", "1 colher de chá", "no refogado, antes de o molho entrar", false, "páprica doce também avermelha o molho"),
      t("louro", "2 folhas", "cozinhando junto com o molho de tomate", false, "retire as folhas antes de servir o prato"),
      t("cheiro-verde picado", "2 colheres de sopa", "por cima, com o fogo desligado", true, "cebolinha picada também finaliza o molho"),
    ],
    passos: [
      "Tempere as sobrecoxas com sal e pimenta e doure numa panela com óleo quente, 5 minutos de cada lado, sem pressa.",
      "Retire o frango, refogue a cebola e o alho na mesma panela aproveitando o fundo dourado, por 4 minutos.",
      "Junte o molho de tomate, o colorau e o louro, volte o frango e complete com meia xícara de água.",
      "Tampe e cozinhe em fogo baixo por 25 minutos, virando as peças uma vez, até a carne soltar fácil do osso.",
      "Destampe nos últimos 5 minutos para o molho encorpar, acerte o sal, jogue o cheiro-verde e sirva com arroz.",
    ],
  },
  "Asinha de frango crocante de forno": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("páprica picante", "1 colher de chá", "misturada à farinha de rosca do empanado", false, "páprica doce mantém a cor sem o ardor"),
      t("alho em pó", "1 colher de chá", "na farinha de rosca, junto com a páprica", false, "alho amassado na marinada também perfuma"),
      t("sal e pimenta-do-reino", "a gosto", "nas asinhas, antes de empanar", true, "farinha de rosca temperada pede menos sal"),
    ],
    passos: [
      "Seque bem as asinhas com papel-toalha: superfície seca é o segredo da crosta crocante no forno.",
      "Tempere com sal, pimenta e suco de limão, passe cada peça no ovo batido e depois na farinha de rosca temperada.",
      "Aperte a farinha com as mãos para grudar bem e acomode as asinhas numa assadeira untada, sem encostar uma na outra.",
      "Asse a 220 °C por 35 a 40 minutos, virando na metade, até a crosta dourar e o frango cozinhar por dentro.",
      "Sirva quente, com gomos de limão ao lado; asinha crocante espera mal e amolece ao esfriar.",
    ],
  },
  "Frango com creme de milho": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("noz-moscada ralada", "1 pitada", "no creme de milho, já encorpado", false, "pode omitir: o milho já perfuma o creme"),
      t("cheiro-verde picado", "2 colheres de sopa", "por cima do prato montado", true, "cebolinha fina também colore o creme amarelo"),
      t("sal e pimenta-do-reino", "a gosto", "no frango e no creme, provando os dois", true, "milho em lata já traz sal; prove antes de reforçar"),
    ],
    passos: [
      "Corte o frango em cubos, tempere com sal e pimenta e doure numa panela com óleo por 8 minutos, até cozinhar por dentro.",
      "Bata no liquidificador metade do milho escorrido com o leite, até virar um creme amarelo e liso.",
      "Despeje o creme sobre o frango, junte o restante do milho em grãos e cozinhe em fogo baixo por 5 minutos.",
      "Dissolva o amido de milho em duas colheres de água fria e misture ao molho, mexendo até encorpar e brilhar.",
      "Acerte o sal, junte a noz-moscada, desligue e sirva sobre arroz branco com o cheiro-verde por cima.",
    ],
  },
  "Estrogonofe rápido de frango": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("páprica defumada", "1 colher de chá", "no refogado do frango com a cebola", false, "colorau dá cor parecida, sem o defumado"),
      t("mostarda", "1 colher de sopa", "no molho, antes do creme de leite", false, "ketchup adoça e colore, no lugar da mostarda"),
      t("cheiro-verde picado", "2 colheres de sopa", "por cima, na hora de servir", false, "cebolinha picada também finaliza o prato"),
    ],
    passos: [
      "Corte o frango em tiras, tempere com sal e pimenta e doure em óleo quente por 6 minutos, sem amontoar na panela.",
      "Junte a cebola picada e a páprica e refogue por 3 minutos; se usar cogumelos, eles entram agora.",
      "Acrescente o molho de tomate e a mostarda e cozinhe por 5 minutos, até o molho encorpar um pouco.",
      "Abaixe o fogo ao mínimo, misture o creme de leite e aqueça sem deixar ferver, para o molho não talhar.",
      "Sirva sobre o arroz branco soltinho, com batata palha ou batata frita ao lado, como manda o costume.",
    ],
  },
  "Arroz com cenoura e ervilha": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("cúrcuma", "1/2 colher de chá", "no refogado da cenoura, antes do arroz", false, "sem cúrcuma o arroz fica branco com pontos coloridos"),
      t("cheiro-verde picado", "2 colheres de sopa", "misturado no arroz pronto, fora do fogo", true, "cebolinha picada também refresca o arroz"),
      t("sal", "1 colher de chá rasa", "na água do cozimento, provando o caldo", true, "ervilha em lata já traz sal; ajuste no fim"),
    ],
    passos: [
      "Refogue a cebola e o alho em óleo por 3 minutos, junte a cenoura em cubinhos pequenos e a cúrcuma.",
      "Acrescente o arroz lavado e escorrido e refogue por 2 minutos, mexendo para cada grão pegar um pouco de óleo.",
      "Despeje duas xícaras de água quente, tempere com sal, tampe e cozinhe em fogo baixo por 12 minutos.",
      "Espalhe as ervilhas sobre o arroz, tampe de novo e deixe mais 5 minutos no vapor, sem mexer.",
      "Desligue, descanse tampado por 5 minutos, solte os grãos com um garfo, misture o cheiro-verde e sirva.",
    ],
  },
  "Arroz com brócolis e alho dourado": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("alho fatiado dourado", "4 dentes", "por cima do arroz pronto, com o óleo da fritura", true, "alho amassado refogado perde o crocante, mas perfuma"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "no arroz, ao soltar os grãos", false, "pimenta calabresa, uma pitada, para um ardor leve"),
      t("sal", "1 colher de chá rasa", "na água do cozimento do arroz", true, "parmesão por cima também salga; prove antes"),
    ],
    passos: [
      "Cozinhe o arroz do seu jeito, com sal, e enquanto isso separe o brócolis em floretes pequenos e uniformes.",
      "Fatie os dentes de alho bem finos e doure em óleo em fogo baixo até ficarem dourados e crocantes; reserve.",
      "Na mesma panela, salteie o brócolis por 4 minutos com uma pitada de sal, até ficar verde vivo e ainda firme.",
      "Misture o brócolis ao arroz quente soltando os grãos com um garfo, sem amassar os floretes.",
      "Finalize com o alho dourado e o óleo perfumado por cima e sirva como acompanhamento ou prato único leve.",
    ],
  },
  "Arroz com linguiça e couve": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("colorau", "1 colher de chá", "na gordura da linguiça, antes do arroz", false, "páprica defumada reforça o sabor defumado"),
      t("alho amassado", "3 dentes", "refogado com a cebola, depois da linguiça", true, "alho em pó, 1/2 colher de chá, em último caso"),
      t("pimenta calabresa", "1 pitada", "no arroz pronto, para quem gosta de ardor", false, "molho de pimenta à mesa resolve para cada um"),
    ],
    passos: [
      "Corte a linguiça em rodelas e frite numa panela larga até dourar e soltar a gordura, cerca de 6 minutos.",
      "Na mesma gordura, refogue a cebola e o alho por 3 minutos, raspando o fundo dourado da panela.",
      "Junte o arroz lavado, o colorau e duas xícaras de água quente; tempere o sal com cuidado, a linguiça já salga.",
      "Tampe e cozinhe em fogo baixo por 15 minutos, até o arroz ficar macio e a água secar.",
      "Misture a couve fatiada bem fina, tampe por 3 minutos para ela murchar no vapor e sirva soltando os grãos.",
    ],
  },
  "Risoto rápido de frango com queijo": {
    panelas: 1, dificuldade: "media",
    temperos: [
      t("noz-moscada ralada", "1 pitada", "no fim, junto com o queijo parmesão", false, "pode omitir: o parmesão já domina o sabor"),
      t("cheiro-verde picado", "2 colheres de sopa", "misturado fora do fogo, antes de servir", true, "cebolinha fina também colore o risoto"),
      t("manteiga gelada", "1 colher de sopa", "no fim, fora do fogo, para dar brilho ao risoto", true, "requeijão também dá cremosidade, com sabor mais lácteo"),
    ],
    passos: [
      "Refogue a cebola picada na manteiga por 4 minutos, sem dourar, e junte o arroz mexendo por 1 minuto.",
      "Acrescente água quente aos poucos, uma concha de cada vez, mexendo e esperando absorver antes da próxima.",
      "Na metade do cozimento, misture o frango desfiado para ele aquecer e pegar o sabor do arroz.",
      "Em cerca de 18 minutos o grão deve estar macio por fora e levemente firme no centro, com o conjunto cremoso.",
      "Desligue, incorpore o parmesão ralado e uma colher de manteiga, tampe por 2 minutos e sirva imediatamente.",
    ],
  },
  "Canja de galinha com arroz e cenoura": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("louro", "2 folhas", "no caldo, desde o começo do cozimento", false, "retire as folhas antes de servir a canja"),
      t("cheiro-verde picado", "3 colheres de sopa", "em cada tigela, na hora de servir", true, "coentro picado também combina com canja"),
      t("sal e pimenta-do-reino", "a gosto", "provando o caldo antes de entrar o arroz", true, "caldo de galinha pronto reduz o sal necessário"),
    ],
    passos: [
      "Cozinhe o frango em pedaços em água com cebola, louro e sal por 25 minutos, até a carne ficar macia.",
      "Retire o frango, desfie grosseiramente descartando pele e ossos e coe o caldo de volta para a panela.",
      "Junte a cenoura e a batata em cubinhos ao caldo fervente e cozinhe por 8 minutos.",
      "Acrescente o arroz lavado e o frango desfiado e cozinhe por mais 12 minutos, até o arroz abrir e engrossar a canja.",
      "Acerte o sal e a pimenta, desligue e sirva bem quente em tigelas fundas, com o cheiro-verde por cima.",
    ],
  },
  "Sopa de frango com macarrão e legumes": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("cúrcuma", "1/2 colher de chá", "no caldo, para amarelar a sopa", false, "colorau dá um tom mais avermelhado ao caldo"),
      t("cebolinha picada", "2 colheres de sopa", "por cima de cada tigela servida", true, "cheiro-verde picado também finaliza a sopa"),
      t("sal e pimenta-do-reino", "a gosto", "provando o caldo antes do macarrão", true, "macarrão absorve sal; prove de novo no fim"),
    ],
    passos: [
      "Refogue a cebola e o alho em óleo, junte o frango em cubos e doure por 6 minutos, mexendo de vez em quando.",
      "Cubra com um litro e meio de água quente, junte a cúrcuma e cozinhe por 15 minutos para formar o caldo.",
      "Acrescente a cenoura e o chuchu em cubinhos e cozinhe por 8 minutos, até começarem a amaciar.",
      "Junte o macarrão e cozinhe pelo tempo da embalagem, mexendo no início para não grudar no fundo.",
      "Acerte o sal e a pimenta, desligue um ponto antes do macarrão amolecer demais e sirva com a cebolinha.",
    ],
  },
  "Carne moída refogada com cenoura e vagem": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("cominho em pó", "1/2 colher de chá", "na carne, assim que ela perder o vermelho", false, "páprica doce também perfuma a carne moída"),
      t("colorau", "1 colher de chá", "no refogado da cebola e do alho", false, "tomate picado dá cor e um pouco de molho"),
      t("cheiro-verde picado", "2 colheres de sopa", "no fim, com o fogo desligado", true, "cebolinha picada também finaliza o refogado"),
    ],
    passos: [
      "Aqueça uma panela larga com óleo e espalhe a carne moída sem mexer por 3 minutos, para dourar em vez de cozinhar no vapor.",
      "Quebre os torrões com a colher, junte a cebola, o alho e o colorau e refogue por mais 4 minutos.",
      "Acrescente a cenoura em cubinhos e um quarto de xícara de água, tampe e cozinhe por 6 minutos.",
      "Junte a vagem picada, tempere com sal, pimenta e cominho e cozinhe destampado por 5 minutos, até secar o líquido.",
      "Desligue, misture o cheiro-verde e sirva com arroz branco e feijão, o trio que nunca falha.",
    ],
  },
  "Almôndegas rápidas ao molho de tomate": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("orégano seco", "1 colher de chá", "metade na massa da carne, metade no molho", false, "manjericão fresco no molho também perfuma bem"),
      t("alho amassado", "2 dentes", "na massa das almôndegas, com a cebola ralada", true, "alho em pó, 1/2 colher de chá, em último caso"),
      t("cheiro-verde picado", "2 colheres de sopa", "na massa e um pouco por cima ao servir", true, "cebolinha fina também colore as almôndegas"),
    ],
    passos: [
      "Misture a carne moída com o ovo, a farinha de rosca, o alho, o orégano, sal e pimenta, sem amassar demais para não endurecer.",
      "Modele bolinhas do tamanho de uma noz com as mãos úmidas e descanse na geladeira por 10 minutos para firmarem.",
      "Doure as almôndegas numa frigideira com óleo, virando com cuidado, por 6 minutos no total; elas terminam no molho.",
      "Na mesma frigideira, despeje o molho de tomate, volte as almôndegas e cozinhe tampado em fogo baixo por 10 minutos.",
      "Confira uma almôndega cortada ao meio, sem parte rosada no centro, e sirva sobre macarrão ou arroz com o molho por cima.",
    ],
  },
  "Hambúrguer caseiro de carne moída": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("pimenta-do-reino moída", "1 colher de chá", "na carne, junto com o sal", true, "páprica defumada dá um fundo de churrasco"),
      t("alho em pó", "1/2 colher de chá", "na carne, para perfumar sem pedaços", false, "alho amassado bem fino também funciona"),
      t("molho de pimenta", "a gosto", "no sanduíche montado, para quem quiser", false, "mostarda e ketchup são os clássicos da montagem"),
    ],
    passos: [
      "Tempere a carne moída com sal, pimenta e alho em pó misturando pouco, só até distribuir o tempero.",
      "Modele dois discos grossos, um pouco maiores que o pão, e faça uma covinha no centro de cada um com o polegar.",
      "Grelhe numa frigideira bem quente com um fio de óleo por 4 minutos de cada lado, sem apertar com a espátula.",
      "Se usar queijo, coloque a fatia sobre a carne no último minuto e tampe para derreter com o vapor.",
      "Monte no pão tostado com alface seca e tomate, descanse o hambúrguer por 2 minutos e sirva quente.",
    ],
  },
  "Bife acebolado com arroz branco": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("alho amassado", "3 dentes", "esfregado nos bifes com o sal", true, "alho em pó polvilhado também tempera o bife"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "sobre os bifes, antes de fritar", false, "pimenta calabresa, uma pitada, para ardor leve"),
      t("cheiro-verde picado", "1 colher de sopa", "sobre a cebola acebolada, ao servir", false, "cebolinha fina também finaliza o prato"),
    ],
    passos: [
      "Tempere os bifes com sal, alho e pimenta e deixe descansar fora da geladeira por 15 minutos para não esfriar a frigideira.",
      "Cozinhe o arroz branco do seu jeito enquanto prepara a carne, para os dois ficarem prontos juntos.",
      "Aqueça uma frigideira pesada com óleo até quase fumegar e frite os bifes por 2 a 3 minutos de cada lado, sem amontoar.",
      "Retire os bifes, abaixe o fogo e doure a cebola em rodelas na mesma frigideira, raspando o fundo, por 5 minutos.",
      "Volte os bifes só para aquecer sob a cebola, monte o prato com o arroz soltinho e o cheiro-verde por cima.",
    ],
  },
  "Carne de panela com batata e cenoura": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("louro", "2 folhas", "no cozimento longo da carne", false, "retire as folhas antes de servir o prato"),
      t("colorau", "1 colher de chá", "no refogado, antes de a carne voltar", false, "páprica doce também avermelha o molho"),
      t("cheiro-verde picado", "3 colheres de sopa", "por cima, com o fogo desligado", true, "cebolinha picada também finaliza a carne de panela"),
    ],
    passos: [
      "Corte o acém em cubos grandes, tempere com sal e pimenta e doure em óleo quente em duas levas, sem amontoar a panela.",
      "Refogue a cebola e o alho no fundo dourado, junte o molho de tomate, o colorau e o louro.",
      "Volte a carne, cubra com água quente e cozinhe tampado em fogo baixo por 35 minutos, até começar a amaciar.",
      "Acrescente a batata e a cenoura em pedaços grandes e cozinhe por mais 15 minutos, até tudo macio e o molho encorpado.",
      "Acerte o sal, jogue o cheiro-verde e sirva com arroz branco para aproveitar o molho até a última colherada.",
    ],
  },
  "Feijão carioca temperado com bacon": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("louro", "2 folhas", "fervendo junto com o feijão e o bacon", false, "retire as folhas antes de servir"),
      t("cominho em pó", "1/2 colher de chá", "no refogado do alho e da cebola", false, "pode omitir se preferir o feijão mais neutro"),
      t("cheiro-verde picado", "2 colheres de sopa", "por cima de cada prato servido", false, "coentro picado muda o sotaque do feijão"),
    ],
    passos: [
      "Frite o bacon em cubinhos numa panela até soltar a gordura e dourar, cerca de 5 minutos.",
      "Na gordura do bacon, refogue a cebola e o alho por 3 minutos, sem deixar o alho queimar e amargar.",
      "Junte o feijão carioca já cozido com o caldo, o louro e o cominho, e ferva em fogo baixo por 10 minutos.",
      "Amasse uma concha de grãos contra a parede da panela e misture de volta: é isso que engrossa o caldo.",
      "Acerte o sal lembrando que o bacon já salga, desligue e sirva com arroz branco e couve refogada.",
    ],
  },
  "Feijão preto com linguiça e couve": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("louro", "2 folhas", "fervendo com o feijão preto e a linguiça", false, "retire as folhas antes de levar à mesa"),
      t("alho fatiado dourado", "3 dentes", "sobre a couve refogada, ao servir", true, "alho amassado refogado junto também perfuma"),
      t("pimenta calabresa", "1 pitada", "no feijão, para um ardor de fundo", false, "molho de pimenta à mesa deixa cada um decidir"),
    ],
    passos: [
      "Doure a linguiça em rodelas numa panela por 6 minutos, até soltar a gordura e criar uma crostinha.",
      "Junte o feijão preto cozido com o caldo, o louro e a pimenta calabresa e ferva em fogo baixo por 12 minutos.",
      "Amasse alguns grãos com a concha para o caldo ficar encorpado e brilhante, como o de feijoada leve.",
      "Enquanto isso, refogue a couve fatiada bem fina em óleo quente por 2 minutos, só até murchar e ficar verde viva.",
      "Sirva o feijão sobre arroz branco, com a couve ao lado e o alho dourado por cima dela.",
    ],
  },
  "Tutu de feijão com farinha de mandioca": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("cheiro-verde picado", "3 colheres de sopa", "misturado ao tutu, fora do fogo", true, "coentro picado também combina com o tutu"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "no feijão batido, provando ao final", false, "pimenta calabresa, uma pitada, para ardor"),
      t("sal", "a gosto", "depois da farinha, que dilui o tempero", true, "bacon já salga; prove antes de reforçar"),
    ],
    passos: [
      "Frite o bacon em cubinhos até dourar, retire e refogue a cebola na gordura que ficou na panela.",
      "Junte o feijão cozido com bastante caldo e amasse bem com um garfo ou bata metade no liquidificador.",
      "Volte tudo à panela em fogo baixo e acrescente a farinha de mandioca aos poucos, mexendo sempre para não empelotar.",
      "Cozinhe por 5 minutos até virar um creme grosso que desgruda levemente do fundo; acerte sal e pimenta.",
      "Sirva com o bacon crocante por cima, ovo frito ao lado e couve refogada, o acompanhamento clássico do tutu.",
    ],
  },
  "Farofa de banana com bacon": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("cheiro-verde picado", "2 colheres de sopa", "misturado à farofa pronta, fora do fogo", true, "cebolinha fina também colore a farofa"),
      t("pimenta calabresa", "1 pitada", "na farinha, enquanto ela torra", false, "pimenta-do-reino moída mantém o ardor mais suave"),
      t("sal", "1 pitada", "provando no fim, porque o bacon já salga", true, "farinha de mandioca temperada dispensa a pitada"),
    ],
    passos: [
      "Frite o bacon em cubinhos numa frigideira larga até dourar e soltar a gordura, cerca de 5 minutos.",
      "Junte a cebola picada e refogue por 3 minutos; acrescente a banana em rodelas grossas e doure dos dois lados.",
      "Retire a banana com cuidado para não desmanchar e, na mesma frigideira, despeje a farinha de mandioca.",
      "Torre a farinha mexendo sempre por 4 minutos, até ficar dourada e crocante, sem deixar queimar o fundo.",
      "Volte a banana e o bacon, misture com delicadeza, acerte o sal, jogue o cheiro-verde e sirva morna.",
    ],
  },
  "Farofa de cenoura com ovo": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("colorau", "1/2 colher de chá", "na farinha, para reforçar a cor da cenoura", false, "cúrcuma deixa a farofa mais amarelada"),
      t("cheiro-verde picado", "2 colheres de sopa", "misturado no fim, fora do fogo", true, "cebolinha picada também finaliza a farofa"),
      t("sal", "a gosto", "provando a farofa já torrada", true, "manteiga com sal reduz o sal necessário"),
    ],
    passos: [
      "Derreta a manteiga ou aqueça o óleo numa frigideira larga e refogue a cebola picada por 3 minutos.",
      "Junte a cenoura ralada grossa e refogue por mais 3 minutos, até murchar e soltar a cor laranja.",
      "Empurre os legumes para o lado, despeje os ovos batidos com sal e mexa até virarem pedaços macios.",
      "Acrescente a farinha de mandioca e o colorau e torre mexendo por 4 minutos, até a farofa ficar soltinha e dourada.",
      "Desligue, misture o cheiro-verde, prove o sal e sirva como acompanhamento de arroz, feijão e qualquer carne.",
    ],
  },
  "Macarrão com carne moída e milho": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("orégano seco", "1 colher de chá", "no molho de carne, enquanto ele apura", false, "manjericão fresco rasgado no fim também perfuma"),
      t("colorau", "1 colher de chá", "no refogado da carne moída", false, "páprica doce também colore o molho"),
      t("queijo parmesão ralado", "3 colheres de sopa", "sobre cada prato, na hora de servir", false, "mussarela ralada derrete e também cobre bem"),
    ],
    passos: [
      "Cozinhe o macarrão em água bem salgada até ficar al dente e reserve uma xícara da água do cozimento.",
      "Enquanto isso, doure a carne moída numa panela larga sem mexer nos primeiros 3 minutos, para pegar cor.",
      "Junte cebola, alho e colorau, refogue por 4 minutos e acrescente o molho de tomate e o orégano.",
      "Cozinhe o molho por 8 minutos, misture o milho escorrido e acerte sal e pimenta.",
      "Escorra o macarrão, misture ao molho com um pouco da água reservada para dar brilho e sirva com parmesão.",
    ],
  },
  "Macarrão com sardinha e tomate": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("pimenta calabresa", "1 pitada", "no refogado do tomate, para ardor leve", false, "molho de pimenta à mesa também resolve"),
      t("cheiro-verde picado", "3 colheres de sopa", "misturado ao macarrão, fora do fogo", true, "coentro picado combina com sardinha e tomate"),
      t("limão espremido", "suco de 1/2 unidade", "sobre o prato pronto, para refrescar", false, "vinagre de maçã, 1 colher de chá, cumpre o papel"),
    ],
    passos: [
      "Cozinhe o macarrão em água salgada até al dente e reserve uma xícara da água do cozimento antes de escorrer.",
      "Refogue a cebola e o alho em óleo por 3 minutos, junte o tomate picado e a pimenta calabresa e cozinhe até virar molho.",
      "Escorra as sardinhas, retire a espinha central se quiser e junte ao molho em pedaços grandes, sem desmanchar tudo.",
      "Aqueça por 3 minutos só para a sardinha pegar o molho; cozinhar demais resseca o peixe.",
      "Misture o macarrão escorrido com um pouco da água reservada, jogue o cheiro-verde e o limão e sirva na hora.",
    ],
  },
  "Macarrão com frango desfiado e requeijão": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("noz-moscada ralada", "1 pitada", "no molho branco de requeijão", false, "pode omitir: o requeijão já tem sabor próprio"),
      t("cheiro-verde picado", "2 colheres de sopa", "misturado ao macarrão pronto", true, "cebolinha fina também colore o molho branco"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "no molho, provando antes de servir", false, "páprica doce polvilhada colore sem apimentar"),
    ],
    passos: [
      "Cozinhe o macarrão em água salgada até al dente e reserve uma xícara da água do cozimento.",
      "Numa panela larga, aqueça o leite com o requeijão em fogo baixo mexendo até virar um molho liso e cremoso.",
      "Junte o frango desfiado e o milho, se usar, e aqueça por 4 minutos para os sabores se encontrarem.",
      "Tempere com sal, pimenta e noz-moscada, lembrando que requeijão e frango de sobra já trazem sal.",
      "Misture o macarrão escorrido ao molho com um pouco da água reservada, jogue o cheiro-verde e sirva cremoso.",
    ],
  },
  "Macarrão com linguiça, couve e alho": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("pimenta calabresa", "1 pitada", "na gordura da linguiça, com o alho", false, "molho de pimenta à mesa deixa cada um decidir"),
      t("queijo parmesão ralado", "3 colheres de sopa", "sobre cada prato servido", false, "mussarela ralada também derrete sobre a massa"),
      t("sal", "a gosto", "na água do macarrão e provando o conjunto", true, "linguiça já salga o molho; ajuste só no fim"),
    ],
    passos: [
      "Cozinhe o macarrão em água bem salgada até al dente e reserve uma xícara da água do cozimento.",
      "Frite a linguiça em rodelas numa frigideira larga até dourar e soltar a gordura, cerca de 6 minutos.",
      "Junte o alho fatiado e a pimenta calabresa à gordura e doure por 1 minuto, sem deixar o alho amargar.",
      "Acrescente a couve fatiada bem fina e salteie por 2 minutos, só até murchar e ficar verde viva.",
      "Misture o macarrão escorrido com um pouco da água reservada, envolva tudo na frigideira e sirva com parmesão.",
    ],
  },
  "Macarrão instantâneo com ovo e legumes": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("shoyu", "1 colher de sopa", "no caldo, no lugar de parte do tempero do pacote", false, "sem shoyu, use só metade do tempero pronto"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "sobre o ovo, ao servir", false, "pimenta calabresa, uma pitada, para ardor"),
      t("cebolinha picada", "2 colheres de sopa", "por cima da tigela, no fim", true, "cheiro-verde picado também finaliza o macarrão"),
    ],
    passos: [
      "Ferva duas xícaras e meia de água numa panela e cozinhe a cenoura em palitos finos por 3 minutos.",
      "Junte o macarrão instantâneo e cozinhe por 2 minutos, soltando os fios com um garfo.",
      "Quebre o ovo diretamente no caldo, tampe e deixe por 2 minutos para a clara firmar e a gema ficar mole.",
      "Tempere com metade do sachê do pacote e o shoyu, provando para não salgar demais o caldo.",
      "Sirva na tigela com a cebolinha por cima, comendo com garfo e colher para aproveitar o caldo temperado.",
    ],
  },
  "Nhoque de batata com molho de tomate": {
    panelas: 3, dificuldade: "media",
    temperos: [
      t("noz-moscada ralada", "1 pitada", "na massa do nhoque, com o sal", false, "pode omitir: a batata já perfuma a massa"),
      t("manjericão fresco", "folhas rasgadas", "sobre o molho, na hora de servir", false, "orégano seco no molho também perfuma bem"),
      t("queijo parmesão ralado", "4 colheres de sopa", "sobre cada prato, generoso", true, "mussarela ralada derrete e também cobre o nhoque"),
    ],
    passos: [
      "Cozinhe as batatas com casca até macias, descasque ainda quentes e amasse bem, sem deixar pedaços.",
      "Misture o ovo, o sal e a noz-moscada e junte a farinha aos poucos, só até a massa desgrudar das mãos.",
      "Enrole cordões sobre a bancada enfarinhada e corte em pedaços de dois centímetros, sem apertar demais.",
      "Cozinhe em água fervente salgada em levas: quando os nhoques subirem à superfície, conte 30 segundos e retire.",
      "Aqueça o molho de tomate, envolva os nhoques com delicadeza e sirva com parmesão e manjericão por cima.",
    ],
  },
  "Batata assada com queijo e bacon": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("pimenta-do-reino moída", "1/2 colher de chá", "no recheio de batata amassada", false, "páprica defumada também perfuma o recheio"),
      t("cebolinha picada", "2 colheres de sopa", "por cima das batatas gratinadas", true, "cheiro-verde picado também colore o prato"),
      t("sal", "a gosto", "no recheio, lembrando que bacon e queijo salgam", true, "prove o recheio antes de voltar à casca"),
    ],
    passos: [
      "Lave bem as batatas, fure a casca com um garfo e asse inteiras a 200 °C por 45 minutos, até cederem ao apertar.",
      "Enquanto isso, frite o bacon em cubinhos até crocante e escorra sobre papel-toalha.",
      "Corte as batatas ao meio, retire a polpa com uma colher preservando a casca e amasse com requeijão, sal e pimenta.",
      "Misture metade do bacon e da mussarela ao purê, recheie as cascas e cubra com o restante do queijo e do bacon.",
      "Volte ao forno por 10 minutos para gratinar, jogue a cebolinha por cima e sirva quente, com a casca crocante.",
    ],
  },
  "Purê de batata cremoso com leite": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("noz-moscada ralada", "1 pitada", "no purê pronto, junto com a manteiga", false, "pode omitir: manteiga e leite já perfumam"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "sobre o purê servido", false, "pimenta branca some no purê e mantém o ardor"),
      t("sal", "a gosto", "na água do cozimento e provando no fim", true, "manteiga com sal pede ajuste menor"),
    ],
    passos: [
      "Descasque as batatas, corte em pedaços do mesmo tamanho e cozinhe em água salgada até desmancharem ao espetar.",
      "Escorra bem e volte as batatas à panela quente por 1 minuto, mexendo, para evaporar o excesso de água.",
      "Amasse ainda quentes com um garfo ou espremedor, sem bater no liquidificador para não virar cola.",
      "Junte a manteiga e o leite quente aos poucos, mexendo até o purê ficar cremoso e brilhante.",
      "Acerte o sal, junte a noz-moscada e sirva imediatamente, com um fio de manteiga derretida por cima.",
    ],
  },
  "Batata-doce assada com canela": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("canela em pó", "1 colher de chá", "polvilhada sobre as metades antes do forno", true, "canela em pau ralada perfuma ainda mais"),
      t("mel", "1 colher de sopa", "em fio sobre a polpa, antes do forno", false, "açúcar mascavo também carameliza a superfície"),
      t("pitada de sal", "1 pitada", "sobre a polpa, para realçar o doce", false, "manteiga com sal já cumpre esse papel"),
    ],
    passos: [
      "Lave bem as batatas-doces, corte ao meio no sentido do comprimento e faça cortes cruzados rasos na polpa.",
      "Espalhe a manteiga sobre a polpa, polvilhe a canela e a pitada de sal e regue com o mel em fio.",
      "Acomode numa assadeira com a polpa para cima e um dedo de água no fundo para não ressecar.",
      "Asse a 200 °C por 35 a 40 minutos, até a polpa ficar macia e as bordas caramelizadas.",
      "Sirva quente, comendo de colher direto da casca, no café da manhã ou como acompanhamento agridoce.",
    ],
  },
  "Abóbora refogada com cheiro-verde": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("colorau", "1/2 colher de chá", "no refogado da cebola e do alho", false, "cúrcuma reforça o amarelo da abóbora"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "sobre a abóbora pronta", false, "pimenta calabresa, uma pitada, para ardor leve"),
      t("cheiro-verde picado", "3 colheres de sopa", "misturado no fim, fora do fogo", true, "coentro picado também combina com abóbora"),
    ],
    passos: [
      "Descasque a abóbora e corte em cubos médios, do mesmo tamanho para cozinharem por igual.",
      "Refogue a cebola e o alho em óleo por 3 minutos, junte o colorau e os cubos de abóbora.",
      "Tempere com sal, pingue um quarto de xícara de água, tampe e cozinhe em fogo baixo por 12 minutos.",
      "Destampe e deixe a água secar mexendo com cuidado, para os cubos dourarem levemente sem desmanchar.",
      "Desligue, misture o cheiro-verde e a pimenta e sirva com arroz e feijão, o acompanhamento que abraça o prato.",
    ],
  },
  "Chuchu refogado com ovo": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("cúrcuma", "1/2 colher de chá", "no refogado da cebola e do tomate", false, "colorau também colore o chuchu clarinho"),
      t("coentro picado", "2 colheres de sopa", "por cima, com o fogo desligado", true, "cheiro-verde sem coentro também finaliza o refogado"),
      t("sal e pimenta-do-reino", "a gosto", "no chuchu e nos ovos, provando o conjunto", true, "chuchu pede sal generoso para não ficar sem graça"),
    ],
    passos: [
      "Descasque os chuchus, retire o miolo branco e corte em cubinhos pequenos para cozinharem rápido.",
      "Refogue a cebola em óleo por 3 minutos, junte o tomate picado e a cúrcuma e cozinhe até virar molhinho.",
      "Acrescente o chuchu, tempere com sal e pimenta, tampe e cozinhe por 10 minutos, até ficar macio e translúcido.",
      "Bata os ovos com uma pitada de sal, despeje sobre o chuchu e mexa devagar até os ovos firmarem em pedaços macios.",
      "Desligue ainda úmido, jogue o coentro e sirva com arroz branco, simples e completo.",
    ],
  },
  "Abobrinha grelhada com queijo e tomate": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("orégano seco", "1 colher de chá", "sobre o queijo, antes de tampar", false, "manjericão fresco rasgado também combina"),
      t("alho amassado", "2 dentes", "esfregado nas rodelas com o sal", true, "alho em pó polvilhado também tempera"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "sobre as rodelas prontas", false, "pimenta calabresa, uma pitada, para ardor"),
    ],
    passos: [
      "Corte as abobrinhas em rodelas grossas, de um centímetro, salgue e descanse por 10 minutos para soltar a água.",
      "Seque as rodelas com papel-toalha e grelhe em frigideira bem quente com um fio de óleo, 3 minutos de cada lado.",
      "Vire as rodelas, cubra cada uma com tomate picado e mussarela ralada e polvilhe o orégano.",
      "Tampe a frigideira por 2 minutos, só até o queijo derreter sem a abobrinha amolecer demais.",
      "Sirva imediatamente como acompanhamento ou entrada, com a pimenta-do-reino por cima.",
    ],
  },
  "Berinjela refogada com tomate e pimentão": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("orégano seco", "1 colher de chá", "no refogado, junto com o tomate", false, "manjericão fresco no fim também perfuma"),
      t("cominho em pó", "1/2 colher de chá", "na berinjela, enquanto ela murcha", false, "páprica doce também combina com berinjela"),
      t("cheiro-verde picado", "2 colheres de sopa", "por cima, com o fogo desligado", true, "cebolinha picada também finaliza o refogado"),
    ],
    passos: [
      "Corte a berinjela em cubos, salgue e descanse por 15 minutos; enxágue e seque para tirar o amargor e o excesso de água.",
      "Refogue a cebola e o pimentão em tiras em óleo por 5 minutos, até murcharem e perfumarem a panela.",
      "Junte a berinjela e cozinhe mexendo por 8 minutos, pingando água aos poucos se começar a grudar.",
      "Acrescente o tomate picado, o orégano e o cominho e cozinhe por mais 6 minutos, até virar um refogado úmido e macio.",
      "Acerte o sal, desligue, jogue o cheiro-verde e sirva com arroz branco ou sobre torradas.",
    ],
  },
  "Salada de batata com ovo e cenoura": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("mostarda", "1 colher de sopa", "misturada ao iogurte do molho", true, "limão espremido dá acidez mais leve ao molho"),
      t("cebolinha picada", "2 colheres de sopa", "misturada à salada e um pouco por cima", true, "cheiro-verde picado também colore a salada"),
      t("sal e pimenta-do-reino", "a gosto", "na água da batata e provando o molho", true, "molho de iogurte pede sal um pouco mais generoso"),
    ],
    passos: [
      "Cozinhe as batatas em cubos em água salgada até macias mas firmes, escorra e deixe amornar sem esfriar de todo.",
      "Cozinhe os ovos por 9 minutos, resfrie, descasque e corte em pedaços grandes, reservando um para decorar.",
      "Cozinhe a cenoura em cubinhos e as ervilhas por 4 minutos, escorra e junte às batatas ainda mornas.",
      "Misture o iogurte com a mostarda, sal e pimenta e envolva os legumes com o molho, com delicadeza.",
      "Junte os ovos picados e a cebolinha, leve à geladeira por 30 minutos e sirva gelada, decorada com o ovo reservado.",
    ],
  },
  "Salada de macarrão com atum e milho": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("limão espremido", "suco de 1 unidade", "no molho de iogurte da salada", true, "vinagre de maçã, 1 colher de sopa, também acidifica"),
      t("cheiro-verde picado", "3 colheres de sopa", "misturado à salada pronta", true, "cebolinha fina também refresca a salada"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "no molho, provando antes de misturar", false, "páprica doce colore o molho sem apimentar"),
    ],
    passos: [
      "Cozinhe o macarrão em água salgada até al dente, escorra e passe em água fria para parar o cozimento e esfriar.",
      "Escorra bem o atum e o milho, porque líquido em excesso deixa a salada aguada e sem tempero.",
      "Misture o iogurte com o limão, sal e pimenta até virar um molho cremoso e ácido na medida.",
      "Junte o macarrão frio, o atum desfeito, o milho, a cenoura ralada e as ervilhas, envolvendo com o molho.",
      "Leve à geladeira por 30 minutos para os sabores se encontrarem, misture o cheiro-verde e sirva gelada.",
    ],
  },
  "Salada de feijão fradinho com tomate e cebola": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("limão espremido", "suco de 1 unidade", "sobre o feijão ainda morno, para absorver", true, "vinagre de maçã também tempera a salada"),
      t("coentro picado", "4 colheres de sopa", "misturado à salada, generoso", true, "cheiro-verde sem coentro também refresca a salada"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "provando a salada já montada", false, "pimenta dedo-de-moça picadinha, para quem gosta"),
    ],
    passos: [
      "Escorra o feijão fradinho cozido, mas reserve um pouco do caldo: os grãos devem estar macios e inteiros.",
      "Pique o tomate e a cebola em cubinhos pequenos; se a cebola estiver forte, deixe de molho em água fria por 10 minutos.",
      "Misture o feijão ainda morno com o limão, sal, pimenta e um fio de azeite, para o tempero entrar nos grãos.",
      "Junte o tomate, a cebola escorrida, o pimentão picado se usar e o coentro, misturando com delicadeza.",
      "Descanse por 15 minutos antes de servir para os sabores se encontrarem; acompanha churrasco, peixe e arroz branco.",
    ],
  },
  "Tilápia grelhada com legumes": {
    panelas: 1, dificuldade: "media",
    temperos: [
      t("lemon pepper", "1 colher de chá", "sobre os filés, antes de grelhar", false, "raspas de limão com pimenta-do-reino fazem o mesmo"),
      t("alho amassado", "2 dentes", "na marinada curta com o limão", true, "alho em pó polvilhado também tempera o peixe"),
      t("cheiro-verde picado", "2 colheres de sopa", "sobre o peixe pronto, ao servir", false, "coentro picado também combina com tilápia"),
    ],
    passos: [
      "Tempere os filés de tilápia com sal, alho, suco de limão e lemon pepper e descanse por 10 minutos, não mais, para o limão não cozinhar o peixe.",
      "Salteie a abobrinha e a cenoura em rodelas em óleo quente por 5 minutos, até dourarem levemente e ficarem firmes; reserve.",
      "Seque os filés com papel-toalha e grelhe em frigideira bem quente com um fio de óleo, 3 minutos de cada lado sem mexer.",
      "O peixe está pronto quando lasca fácil e está opaco por dentro; passar do ponto resseca a tilápia rapidamente.",
      "Monte o prato com os legumes ao lado, o peixe por cima, cheiro-verde e gomos de limão para espremer na hora.",
    ],
  },
  "Peixe empanado crocante de frigideira": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("limão espremido", "suco de 1 unidade", "na marinada curta dos filés", true, "vinagre branco, 1 colher de sopa, também tempera"),
      t("páprica doce", "1 colher de chá", "misturada à farinha de rosca", false, "cúrcuma também colore a crosta do empanado"),
      t("sal e pimenta-do-reino", "a gosto", "nos filés, antes de empanar", true, "farinha de rosca temperada pede menos sal"),
    ],
    passos: [
      "Tempere os filés com sal, pimenta e limão e descanse por 10 minutos; seque bem antes de empanar.",
      "Passe cada filé no ovo batido e depois na farinha de rosca com páprica, apertando para a crosta grudar.",
      "Aqueça óleo numa frigideira larga em fogo médio-alto, o suficiente para cobrir o fundo com folga.",
      "Frite os filés por 3 a 4 minutos de cada lado, sem amontoar, até a crosta dourar e ficar crocante.",
      "Escorra sobre papel-toalha, sirva imediatamente com gomos de limão e arroz branco ou salada ao lado.",
    ],
  },
  "Sardinha refogada com tomate e pimentão": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("colorau", "1 colher de chá", "no refogado da cebola e do pimentão", false, "páprica defumada também colore o molho"),
      t("cheiro-verde picado", "3 colheres de sopa", "por cima, com o fogo desligado", true, "coentro picado combina muito com sardinha"),
      t("limão espremido", "suco de 1/2 unidade", "sobre o prato pronto, para refrescar", false, "vinagre de maçã, 1 colher de chá, cumpre o papel"),
    ],
    passos: [
      "Refogue a cebola e o pimentão em tiras em óleo por 5 minutos, até murcharem e perfumarem a panela.",
      "Junte o tomate picado e o colorau e cozinhe por 6 minutos, até virar um molho ralo e avermelhado.",
      "Escorra as sardinhas da lata e acomode sobre o molho em pedaços grandes, sem mexer muito para não desmanchar.",
      "Tampe e aqueça em fogo baixo por 4 minutos, só para a sardinha absorver o molho sem ressecar.",
      "Desligue, jogue o cheiro-verde e o limão e sirva com arroz branco, aproveitando todo o molho da panela.",
    ],
  },
  "Sopa de abóbora com frango desfiado": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("gengibre ralado", "1 colher de chá", "no refogado, junto com o alho", false, "cúrcuma também aquece e colore a sopa"),
      t("cheiro-verde picado", "2 colheres de sopa", "por cima de cada tigela servida", true, "cebolinha fina também finaliza a sopa"),
      t("sal e pimenta-do-reino", "a gosto", "provando o creme antes do frango entrar", true, "frango desfiado temperado pede ajuste menor"),
    ],
    passos: [
      "Refogue a cebola e o alho em óleo por 3 minutos, junte a abóbora em cubos e o gengibre ralado.",
      "Cubra com um litro de água quente, tempere com sal e cozinhe por 18 minutos, até a abóbora desmanchar.",
      "Bata a sopa no liquidificador ou amasse bem na panela até virar um creme liso e laranja.",
      "Volte o creme ao fogo baixo, junte o frango desfiado e aqueça por 5 minutos sem deixar ferver forte.",
      "Acerte o sal e a pimenta, sirva em tigelas fundas com um fio de creme de leite e o cheiro-verde por cima.",
    ],
  },
  "Caldo verde rápido com linguiça": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("azeite de oliva", "1 colher de sopa", "em fio sobre cada tigela, ao servir", true, "óleo comum não perfuma igual; use azeite se tiver"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "no caldo, provando ao final", false, "pimenta calabresa, uma pitada, para ardor leve"),
      t("sal", "a gosto", "depois da linguiça, que já salga o caldo", true, "prove antes de reforçar: linguiça varia de sal"),
    ],
    passos: [
      "Refogue a cebola e o alho em óleo, junte as batatas em pedaços e cubra com um litro e meio de água quente.",
      "Cozinhe por 20 minutos, até a batata desmanchar, e amasse tudo na panela até virar um caldo grosso.",
      "Enquanto isso, doure a linguiça em rodelas numa frigideira e junte ao caldo com a gordura que soltou.",
      "Acrescente a couve fatiada bem fina e cozinhe por 3 minutos, só até murchar e tingir o caldo de verde.",
      "Acerte o sal e a pimenta e sirva bem quente em tigelas, com o fio de azeite por cima de cada uma.",
    ],
  },
  "Sopa de feijão com macarrão": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("louro", "2 folhas", "fervendo com o feijão e os legumes", false, "retire as folhas antes de servir a sopa"),
      t("cheiro-verde picado", "3 colheres de sopa", "por cima de cada tigela", true, "cebolinha fina também finaliza a sopa"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "provando o caldo antes do macarrão", false, "pimenta calabresa, uma pitada, para ardor"),
    ],
    passos: [
      "Refogue a cebola e o alho em óleo por 3 minutos e junte a cenoura em cubinhos pequenos.",
      "Acrescente o feijão cozido com todo o caldo, o louro e um litro de água quente; ferva em fogo baixo por 10 minutos.",
      "Amasse uma concha de grãos e misture de volta para o caldo da sopa ficar encorpado.",
      "Junte o macarrão e cozinhe pelo tempo da embalagem, mexendo no início para não grudar no fundo.",
      "Acerte o sal e a pimenta, desligue com o macarrão ainda firme e sirva com o cheiro-verde por cima.",
    ],
  },
};
