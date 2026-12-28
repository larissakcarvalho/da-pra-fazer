/**
 * Lote parte 2 da expansão do catálogo: embutidos e porco do dia a dia
 * (salsicha, bisteca, lombo, costelinha, pernil, linguiça, bacon,
 * presunto e mortadela) e receitas de sobra que reaproveitam arroz,
 * feijão, frango desfiado e carne moída já prontos, com redação própria.
 *
 * Mesmo padrão dos demais lotes: a definição curta guarda título,
 * refeições, tempo e ingredientes pelos ids de ingredients.ts, e o
 * detalhe de cada prato traz panelas, dificuldade, temperos e os cinco
 * passos do preparo, com tempo, ponto e o cuidado que evita o erro mais
 * comum. Guarnição (arroz, pão, couve de acompanhamento) entra sempre
 * como opcional, nunca como essencial: o prato se sustenta sem ela.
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

/** Definição curta de uma receita do lote, antes de virar receita completa. */
export interface DefinicaoParte2 {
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

const DIA_A_DIA = "brasileira do dia a dia";

/** As 22 receitas do lote parte 2: 12 de embutidos e porco, 10 de sobras. */
export const DEFINICOES_PARTE_2: DefinicaoParte2[] = [
  // Embutidos e porco.
  { titulo: "Arroz com salsicha e molho de tomate", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 25, principalId: "salsicha", essenciais: ["arroz", "molho-tomate"], opcionais: ["ervilha", "cheiro-verde"], adaptada: false },
  { titulo: "Cachorro-quente caseiro simples", culinaria: DIA_A_DIA, refeicoes: ["lanche", "janta"], minutos: 20, principalId: "salsicha", essenciais: ["pao", "molho-tomate", "milho-lata"], opcionais: ["ketchup", "mostarda"], adaptada: false },
  { titulo: "Macarrão com salsicha e molho", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 22, principalId: "salsicha", essenciais: ["macarrao", "molho-tomate"], opcionais: ["queijo-parmesao", "ervilha"], adaptada: false },
  { titulo: "Bisteca suína acebolada", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 25, principalId: "bisteca-suina", essenciais: ["cebola", "limao"], opcionais: ["arroz"], adaptada: false },
  { titulo: "Lombo suíno de frigideira com laranja", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 30, principalId: "lombo-suino", essenciais: ["laranja", "alho"], opcionais: ["arroz", "couve"], adaptada: false },
  { titulo: "Costelinha suína com mandioca", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 45, principalId: "costelinha-suina", essenciais: ["mandioca", "limao"], opcionais: ["couve", "cheiro-verde"], adaptada: false },
  { titulo: "Pernil desfiado de panela com cebola", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 50, principalId: "pernil", essenciais: ["cebola", "molho-tomate"], opcionais: ["pao"], adaptada: false },
  { titulo: "Feijão tropeiro rápido", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 25, principalId: "feijao", essenciais: ["farinha-mandioca", "bacon", "ovo"], opcionais: ["couve"], adaptada: true },
  { titulo: "Linguiça com batata de forno", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 40, principalId: "linguica", essenciais: ["batata", "cebola"], opcionais: ["pimentao", "cheiro-verde"], adaptada: false },
  { titulo: "Bacon com couve e ovo de frigideira", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta", "lanche"], minutos: 18, principalId: "bacon", essenciais: ["couve", "ovo"], opcionais: ["arroz", "pao"], adaptada: false },
  { titulo: "Arroz de forno de presunto e queijo", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 30, principalId: "presunto", essenciais: ["arroz-cozido", "queijo-mussarela", "tomate"], opcionais: ["ervilha", "cheiro-verde"], adaptada: false },
  { titulo: "Mortadela acebolada com arroz", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 20, principalId: "mortadela", essenciais: ["arroz", "cebola", "tomate"], opcionais: ["cheiro-verde", "ovo"], adaptada: false },
  // Sobras reaproveitadas.
  { titulo: "Arroz de forno com presunto e ervilha", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 30, principalId: "arroz-cozido", essenciais: ["presunto", "ervilha", "queijo-mussarela"], opcionais: ["tomate", "cheiro-verde"], adaptada: false },
  { titulo: "Bolinho de feijão com farinha de mandioca", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta", "lanche"], minutos: 20, principalId: "feijao", essenciais: ["farinha-mandioca", "ovo"], opcionais: ["cheiro-verde", "couve"], adaptada: false },
  { titulo: "Feijão refogado com couve e ovo", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 20, principalId: "feijao", essenciais: ["couve", "ovo"], opcionais: ["arroz", "cheiro-verde"], adaptada: false },
  { titulo: "Escondidinho rápido de frango desfiado", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 35, principalId: "frango-desfiado", essenciais: ["batata", "creme-de-leite", "milho"], opcionais: ["queijo-mussarela", "leite"], adaptada: true },
  { titulo: "Torta de liquidificador de frango desfiado", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta", "lanche"], minutos: 40, principalId: "frango-desfiado", essenciais: ["farinha-trigo", "ovo", "fermento"], opcionais: ["leite", "tomate"], adaptada: false },
  { titulo: "Macarrão com frango desfiado e creme de leite", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 22, principalId: "macarrao", essenciais: ["frango-desfiado", "creme-de-leite", "milho-lata"], opcionais: ["queijo-parmesao", "cheiro-verde"], adaptada: false },
  { titulo: "Arroz com sardinha e cenoura", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 20, principalId: "arroz-cozido", essenciais: ["sardinha", "cenoura"], opcionais: ["ervilha", "cheiro-verde"], adaptada: false },
  { titulo: "Sopa de feijão com couve e batata", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 30, principalId: "feijao", essenciais: ["couve", "batata"], opcionais: ["cenoura", "cheiro-verde"], adaptada: false },
  { titulo: "Panqueca de sobra de carne moída", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 30, principalId: "carne-moida", essenciais: ["farinha-trigo", "ovo", "leite"], opcionais: ["molho-tomate", "queijo-mussarela"], adaptada: false },
  { titulo: "Omelete de arroz cozido com cenoura", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta", "lanche"], minutos: 15, principalId: "arroz-cozido", essenciais: ["ovo", "cenoura"], opcionais: ["queijo-mussarela", "tomate"], adaptada: false },
];

/** Um detalhe por receita do lote, indexado pelo título exato. */
export const DETALHES_PARTE_2: Record<string, DetalheReceita> = {
  "Arroz com salsicha e molho de tomate": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("colorau no molho da salsicha", "1 colher de chá", "no refogado, antes de o arroz entrar", false, "páprica doce também avermelha o arroz"),
      t("cheiro-verde picado", "2 colheres de sopa", "misturado no fim, fora do fogo", false, "cebolinha fina também refresca o prato"),
      t("sal", "1 colher de chá rasa", "na água do cozimento, provando o caldo", true, "salsicha e molho já trazem sal; prove antes de reforçar"),
    ],
    passos: [
      "Corte as salsichas em rodelas grossas e doure numa panela com um fio de óleo por 4 minutos, até as bordas pegarem cor.",
      "Junte o molho de tomate e o colorau e deixe ferver por 3 minutos, raspando o fundo para soltar o dourado da salsicha.",
      "Acrescente o arroz lavado e escorrido, mexa por 1 minuto para cada grão pegar um pouco do molho.",
      "Despeje duas xícaras de água quente, acerte o sal, tampe e cozinhe em fogo baixo por 14 minutos, sem ficar abrindo a tampa.",
      "Desligue, descanse tampado por 5 minutos, solte os grãos com um garfo e misture a ervilha e o cheiro-verde, se usar.",
    ],
  },
  "Cachorro-quente caseiro simples": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("orégano seco no molho do cachorro-quente", "1/2 colher de chá", "no molho, enquanto ele apura", false, "manjericão fresco rasgado no fim também perfuma"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "no molho, provando antes de montar", false, "pimenta calabresa, uma pitada, para ardor leve"),
      t("sal", "1 pitada", "no molho, só depois de provar", true, "salsicha e molho pronto já salgam bastante"),
    ],
    passos: [
      "Ferva as salsichas em água por 5 minutos para tirar o excesso de salmoura, escorra e corte em rodelas ou deixe inteiras.",
      "Na mesma panela, aqueça o molho de tomate com o orégano e a pimenta por 5 minutos, até encorpar um pouco e perder o gosto de lata.",
      "Volte as salsichas ao molho, junte o milho escorrido e cozinhe por mais 4 minutos em fogo baixo, só para tudo se encontrar.",
      "Aqueça os pães por 1 minuto no forno ou na frigideira seca: pão morno não racha ao receber o recheio quente.",
      "Monte cada cachorro-quente com a salsicha e uma colher generosa do molho com milho, finalize com ketchup e mostarda a gosto e sirva na hora.",
    ],
  },
  "Macarrão com salsicha e molho": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("orégano seco", "1 colher de chá", "no molho, enquanto ele ferve", false, "manjericão fresco no prato pronto também combina"),
      t("pimenta calabresa", "1 pitada", "no refogado da salsicha, para ardor de fundo", false, "molho de pimenta à mesa deixa cada um decidir"),
      t("sal", "1 colher de sopa", "na água do macarrão, que deve lembrar água do mar", true, "no molho, prove antes: salsicha já é salgada"),
    ],
    passos: [
      "Cozinhe o macarrão em água bem salgada até ficar al dente, um minuto antes do tempo da embalagem, e reserve uma xícara da água do cozimento.",
      "Enquanto isso, doure as rodelas de salsicha numa frigideira larga com um fio de óleo por 5 minutos, até as bordas crocarem levemente.",
      "Despeje o molho de tomate sobre a salsicha, junte o orégano e a pimenta calabresa e ferva em fogo baixo por 6 minutos.",
      "Escorra o macarrão e misture direto na frigideira do molho com um pouco da água reservada, mexendo por 1 minuto para o molho grudar na massa.",
      "Sirva imediatamente com a ervilha misturada, se usar, e o parmesão ralado por cima de cada prato.",
    ],
  },
  "Bisteca suína acebolada": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("alho amassado", "3 dentes", "esfregado nas bistecas com o sal e o limão", true, "alho em pó polvilhado também tempera a carne"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "sobre as bistecas, antes de fritar", false, "páprica defumada dá um fundo de churrasco"),
      t("sal", "1 colher de chá rasa", "nas bistecas, 15 minutos antes da frigideira", true, "não exagere: o limão realça o sal que já tem"),
    ],
    passos: [
      "Tempere as bistecas com sal, alho, pimenta e o suco de limão e descanse por 15 minutos fora da geladeira, para não esfriarem a frigideira.",
      "Seque a superfície da carne com papel-toalha: bisteca molhada cozinha no vapor em vez de dourar.",
      "Aqueça uma frigideira pesada com óleo até quase fumegar e frite as bistecas por 4 a 5 minutos de cada lado, sem amontoar nem ficar mexendo.",
      "Confira o ponto cortando perto do osso: a carne de porco deve estar opaca por dentro, sem parte rosada.",
      "Retire as bistecas, abaixe o fogo e doure a cebola em rodelas na mesma frigideira por 5 minutos, raspando o fundo; sirva a cebola sobre a carne, com arroz ao lado se quiser.",
    ],
  },
  "Lombo suíno de frigideira com laranja": {
    panelas: 1, dificuldade: "media",
    temperos: [
      t("alecrim picado", "1 colher de chá", "esfregado nos bifes de lombo com o alho", false, "tomilho seco também perfuma o porco com laranja"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "nos bifes, junto com o sal", false, "pimenta calabresa, uma pitada, contrasta com o doce da laranja"),
      t("sal", "1 colher de chá rasa", "nos bifes, 15 minutos antes de grelhar", true, "o molho de laranja reduz e concentra o sal; prove no fim"),
    ],
    passos: [
      "Corte o lombo em bifes de dois dedos de espessura e tempere com sal, alho amassado, pimenta e alecrim; descanse por 15 minutos.",
      "Esprema as laranjas e reserve o suco, coado, para o molho; guarde umas raspas da casca se quiser perfumar mais.",
      "Doure os bifes em frigideira quente com óleo por 4 minutos de cada lado, até formarem crosta e cozinharem por dentro sem ressecar.",
      "Retire a carne, despeje o suco de laranja na frigideira quente e ferva raspando o fundo por 3 minutos, até virar um molho brilhante que cobre a colher.",
      "Volte os bifes só para glacear por 1 minuto de cada lado e sirva com o molho por cima, arroz e couve refogada ao lado se tiver.",
    ],
  },
  "Costelinha suína com mandioca": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("colorau", "1 colher de chá", "no refogado da costelinha, antes da água", false, "páprica defumada reforça o sabor de panela"),
      t("louro", "2 folhas", "no cozimento da costelinha", false, "retire as folhas antes de servir o prato"),
      t("sal e pimenta-do-reino", "a gosto", "na costelinha, antes de dourar, e provando o caldo", true, "a mandioca entra sem sal e dilui o tempero; ajuste no fim"),
    ],
    passos: [
      "Tempere a costelinha cortada entre os ossos com sal, pimenta e o suco de limão e descanse por 20 minutos, se tiver tempo.",
      "Doure os pedaços numa panela larga com óleo quente, em duas levas para não amontoar, cerca de 8 minutos no total.",
      "Junte o colorau e o louro, cubra com água quente e cozinhe tampado em fogo baixo por 25 minutos, até a carne começar a soltar do osso.",
      "Enquanto isso, cozinhe a mandioca descascada e sem o fiapo central em água com sal por 15 minutos, até ficar macia sem desmanchar.",
      "Escorra a mandioca, junte à panela da costelinha com um pouco do caldo e ferva por 5 minutos para ela pegar o sabor; sirva com cheiro-verde e couve ao lado, se usar.",
    ],
  },
  "Pernil desfiado de panela com cebola": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("colorau", "1 colher de chá", "no refogado, antes de a carne voltar à panela", false, "páprica doce também avermelha o molho"),
      t("folha de louro do pernil", "2 folhas", "no cozimento longo do pernil", false, "retire as folhas antes de desfiar a carne"),
      t("sal e pimenta-do-reino", "a gosto", "no pernil, antes de dourar, e no molho final", true, "depois de desfiar, prove de novo: o molho reduz e salga mais"),
    ],
    passos: [
      "Corte o pernil em cubos grandes, tempere com sal e pimenta e doure em óleo quente em duas levas, sem amontoar, por cerca de 8 minutos.",
      "Retire a carne, refogue metade da cebola fatiada no fundo dourado por 4 minutos e junte o molho de tomate, o colorau e o louro.",
      "Volte o pernil, cubra com água quente e cozinhe tampado em fogo baixo por 35 minutos, até desfiar fácil com o garfo.",
      "Retire os pedaços, desfie grosseiramente com dois garfos e reduza o molho da panela em fogo alto por 5 minutos, até encorpar.",
      "Volte a carne desfiada ao molho com o restante da cebola em meias-luas, aqueça por 3 minutos e sirva no prato ou dentro do pão, como sanduíche.",
    ],
  },
  "Feijão tropeiro rápido": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("cheiro-verde picado", "3 colheres de sopa", "misturado no fim, fora do fogo", true, "coentro picado também combina com o tropeiro"),
      t("pimenta calabresa do tropeiro", "1 pitada", "na farinha, enquanto ela torra na gordura", false, "pimenta-do-reino moída mantém o ardor mais suave"),
      t("sal", "a gosto", "provando depois da farinha, que dilui o tempero", true, "bacon e feijão já trazem sal; prove antes de reforçar"),
    ],
    passos: [
      "Escorra o feijão cozido guardando um pouco do caldo: tropeiro pede grão inteiro e soltinho, não feijão encharcado.",
      "Frite o bacon em cubinhos numa frigideira larga até dourar e soltar a gordura, cerca de 5 minutos, e retire com a escumadeira.",
      "Na gordura do bacon, frite os ovos mexendo até virarem pedaços macios e junte o feijão escorrido, aquecendo por 3 minutos.",
      "Polvilhe a farinha de mandioca aos poucos, mexendo sempre, até envolver os grãos e ficar soltinha; se ressecar, pingue uma colher do caldo guardado.",
      "Volte o bacon, acerte o sal, misture o cheiro-verde e a couve fatiada bem fina, se usar, só para murchar no calor; sirva na hora.",
    ],
  },
  "Linguiça com batata de forno": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("alecrim fresco", "2 ramos", "sobre as batatas, durante todo o forno", false, "tomilho seco polvilhado também perfuma a assadeira"),
      t("páprica defumada", "1 colher de chá", "polvilhada nas batatas com o óleo", false, "colorau dá cor sem o fundo defumado"),
      t("sal e pimenta-do-reino", "a gosto", "nas batatas e na cebola, antes do forno", true, "a linguiça já é salgada e tempera o conjunto ao assar"),
    ],
    passos: [
      "Aqueça o forno a 200 °C e corte as batatas em gomos grossos com casca, para dourarem por fora sem desmanchar por dentro.",
      "Tempere as batatas com sal, pimenta, páprica e um fio generoso de óleo e espalhe numa assadeira grande, sem amontoar.",
      "Acomode os gomos de linguiça entre as batatas, junte a cebola em pétalas e o pimentão em tiras, se usar, e os ramos de alecrim por cima.",
      "Asse por 35 a 40 minutos, virando tudo na metade, até a batata macia ao espetar e a linguiça dourada e cozida por dentro.",
      "Sirva direto da assadeira, com o cheiro-verde picado por cima e o óleo perfumado do fundo regando as batatas.",
    ],
  },
  "Bacon com couve e ovo de frigideira": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("alho fatiado dourado", "2 dentes", "na gordura do bacon, antes da couve entrar", true, "alho amassado refogado junto também perfuma"),
      t("pimenta calabresa", "1 pitada", "sobre a couve, enquanto ela murcha", false, "pimenta-do-reino moída mantém o ardor mais leve"),
      t("sal", "1 pitada", "só nos ovos, provando o conjunto antes", true, "bacon já salga a frigideira inteira; cuidado para não passar"),
    ],
    passos: [
      "Frite o bacon em cubinhos numa frigideira larga em fogo médio até dourar e soltar a gordura, cerca de 5 minutos.",
      "Junte o alho fatiado e frite por 1 minuto, só até dourar levemente: alho queimado amarga a couve inteira.",
      "Acrescente a couve fatiada bem fina em duas levas, mexendo, e refogue por 2 a 3 minutos até murchar e ficar verde viva.",
      "Abra quatro covinhas na couve, quebre um ovo em cada uma, tempere os ovos com a pitada de sal e a pimenta e tampe a frigideira.",
      "Cozinhe em fogo baixo por 4 minutos, até a clara firmar e a gema ainda estar mole, e sirva direto da frigideira, com arroz ou pão ao lado se quiser.",
    ],
  },
  "Arroz de forno de presunto e queijo": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("orégano seco sobre o arroz de forno", "1 colher de chá", "polvilhado sobre o queijo, antes do forno", false, "manjericão fresco rasgado no prato pronto também combina"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "misturada ao arroz, antes de montar", false, "páprica doce colore sem apimentar"),
      t("sal", "a gosto", "provando o arroz já misturado ao presunto", true, "presunto e mussarela já salgam; ajuste com cuidado"),
    ],
    passos: [
      "Solte o arroz cozido com um garfo numa tigela grande, desfazendo os blocos da geladeira sem amassar os grãos.",
      "Misture o presunto picado, o tomate em cubinhos sem as sementes, metade da mussarela ralada, a pimenta e a ervilha, se usar.",
      "Prove o sal com o conjunto já montado e transfira para uma assadeira untada, nivelando sem apertar demais.",
      "Cubra com o restante da mussarela e o orégano e leve ao forno a 200 °C por 18 minutos, até o queijo derreter e dourar nas bordas.",
      "Descanse por 5 minutos fora do forno para firmar as porções, jogue o cheiro-verde por cima e sirva em quadrados.",
    ],
  },
  "Mortadela acebolada com arroz": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("cheiro-verde picado", "2 colheres de sopa", "por cima, com o fogo desligado", false, "cebolinha fina também finaliza o prato"),
      t("pimenta-do-reino na mortadela acebolada", "1/2 colher de chá", "sobre a mortadela, enquanto ela doura", false, "pimenta calabresa, uma pitada, para ardor leve"),
      t("sal", "a gosto", "no arroz e provando o conjunto no fim", true, "mortadela já é bem salgada; o arroz pede o sal dele"),
    ],
    passos: [
      "Cozinhe o arroz branco do seu jeito, com sal, enquanto prepara a mortadela, para os dois ficarem prontos juntos.",
      "Corte a mortadela em tiras ou cubos grossos e doure numa frigideira com um fio de óleo por 5 minutos, até as bordas crocarem.",
      "Junte a cebola em rodelas e refogue por 4 minutos, até murchar e pegar o dourado do fundo da frigideira.",
      "Acrescente o tomate picado e cozinhe por 3 minutos, só até ele amolecer e virar um molhinho ralo em volta da mortadela.",
      "Prove o sal, desligue, jogue o cheiro-verde e sirva sobre o arroz soltinho, com um ovo frito por cima se usar.",
    ],
  },
  "Arroz de forno com presunto e ervilha": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("orégano seco do arroz com ervilha", "1/2 colher de chá", "sobre a camada de queijo, antes de gratinar", false, "manjericão fresco no fim também perfuma o arroz"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "misturada ao arroz com a ervilha", false, "páprica doce dá cor sem ardor"),
      t("sal", "a gosto", "provando a mistura antes de ir ao forno", true, "presunto, ervilha de lata e queijo já trazem sal"),
    ],
    passos: [
      "Aqueça o forno a 200 °C e solte o arroz cozido com um garfo, quebrando os blocos frios sem esmagar os grãos.",
      "Misture o presunto em cubinhos, a ervilha escorrida, o tomate picado sem sementes, se usar, e metade da mussarela ralada.",
      "Prove o sal e a pimenta, passe para uma assadeira untada e espalhe em camada uniforme, sem compactar.",
      "Cubra com o restante da mussarela e o orégano e asse por 18 minutos, até borbulhar nas bordas e dourar por cima.",
      "Espere 5 minutos antes de cortar, para as porções saírem inteiras, e finalize com cheiro-verde picado.",
    ],
  },
  "Bolinho de feijão com farinha de mandioca": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("cheiro-verde picado", "3 colheres de sopa", "na massa do bolinho, antes de modelar", true, "coentro picado também combina com feijão"),
      t("cominho em pó", "1/2 colher de chá", "na massa, junto com a farinha", false, "páprica doce perfuma sem o sotaque do cominho"),
      t("sal e pimenta-do-reino", "a gosto", "provando a massa crua com a ponta da colher", true, "feijão de sobra já temperado pede pouco reforço"),
    ],
    passos: [
      "Escorra bem o feijão cozido e amasse com um garfo numa tigela, deixando alguns grãos inteiros para o bolinho ter textura.",
      "Misture o ovo, o cheiro-verde, o cominho, sal e pimenta e vá juntando a farinha de mandioca aos poucos, até a massa modelar sem grudar nas mãos.",
      "Descanse a massa por 5 minutos para a farinha hidratar; se rachar ao modelar, pingue uma colher do caldo do feijão.",
      "Modele bolinhos do tamanho de uma noz com as mãos úmidas e frite em óleo quente, virando, por 4 minutos no total, até dourarem por igual.",
      "Escorra em papel-toalha e sirva quente, como acompanhamento ou petisco, com couve refogada ao lado se tiver.",
    ],
  },
  "Feijão refogado com couve e ovo": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("alho amassado", "3 dentes", "refogado antes de o feijão entrar", true, "alho em pó, 1/2 colher de chá, em último caso"),
      t("pimenta calabresa", "1 pitada", "no feijão, enquanto ele apura", false, "molho de pimenta à mesa também resolve"),
      t("sal", "a gosto", "provando o caldo depois de engrossar", true, "feijão de sobra já vem temperado; ajuste no fim"),
    ],
    passos: [
      "Refogue o alho amassado num fio de óleo por 1 minuto, só até perfumar, sem deixar dourar demais e amargar.",
      "Junte o feijão cozido com o caldo e ferva em fogo baixo por 8 minutos, amassando alguns grãos com a concha para o caldo encorpar.",
      "Misture a couve fatiada bem fina e cozinhe por 2 minutos, até murchar e ficar verde viva dentro do feijão.",
      "Abra covinhas na superfície, quebre os ovos nelas, tampe a panela e cozinhe em fogo baixo por 4 minutos, até a clara firmar.",
      "Acerte o sal, jogue o cheiro-verde por cima, se usar, e sirva em tigelas fundas ou sobre arroz branco.",
    ],
  },
  "Escondidinho rápido de frango desfiado": {
    panelas: 3, dificuldade: "media",
    temperos: [
      t("noz-moscada ralada no purê do escondidinho", "1 pitada", "no purê de batata, já pronto", false, "pode omitir sem prejuízo: o purê cremoso já sustenta o prato"),
      t("cheiro-verde picado", "2 colheres de sopa", "no frango desfiado, antes de montar", true, "cebolinha fina também colore o recheio"),
      t("sal e pimenta-do-reino", "a gosto", "no purê e no frango, provando os dois", true, "frango de sobra temperado pede ajuste menor"),
    ],
    passos: [
      "Cozinhe as batatas descascadas em água com sal por 15 minutos, até desmancharem ao espetar, e escorra guardando um pouco da água.",
      "Amasse as batatas ainda quentes e misture o creme de leite aos poucos, até virar um purê macio que cai da colher em blocos; tempere com sal, pimenta e noz-moscada.",
      "Aqueça o frango desfiado numa frigideira com um fio de óleo por 4 minutos, só para tirar o gosto de geladeira, e misture o milho escorrido e o cheiro-verde.",
      "Monte numa assadeira untada: metade do purê, todo o frango e o restante do purê por cima, alisando com as costas da colher.",
      "Se usar mussarela, cubra com ela ralada; leve ao forno a 200 °C por 15 minutos, até borbulhar nas bordas e dourar a superfície, e descanse 5 minutos antes de servir.",
    ],
  },
  "Torta de liquidificador de frango desfiado": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("orégano seco na massa da torta", "1 colher de chá", "polvilhado sobre a massa, antes do forno", false, "queijo parmesão ralado por cima também doura bem"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "na massa batida, junto com o sal", false, "páprica doce colore a massa sem apimentar"),
      t("sal", "1 colher de chá rasa", "na massa, lembrando que o recheio já tem sal", true, "frango de sobra bem temperado pede a colher rasa mesmo"),
    ],
    passos: [
      "Aqueça o forno a 190 °C e unte uma assadeira média; torta de liquidificador não espera a forma depois de batida.",
      "Bata no liquidificador os ovos, o leite, se usar, ou a mesma medida de água, um fio de óleo, o sal e a pimenta por 1 minuto.",
      "Junte a farinha de trigo aos poucos, batendo só até sumir a farinha seca, e incorpore o fermento por último, com duas pulsadas rápidas.",
      "Despeje metade da massa na assadeira, espalhe o frango desfiado e o tomate picado sem sementes, se usar, e cubra com o restante da massa.",
      "Polvilhe o orégano e asse por 30 a 35 minutos, até dourar e o palito sair limpo do centro; descanse 10 minutos antes de cortar em quadrados.",
    ],
  },
  "Macarrão com frango desfiado e creme de leite": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("noz-moscada ralada no creme do macarrão", "1 pitada", "no molho cremoso, já encorpado", false, "pode omitir: o creme de leite já tem sabor próprio"),
      t("cheiro-verde picado", "2 colheres de sopa", "misturado ao macarrão, fora do fogo", false, "cebolinha fina também colore o molho claro"),
      t("sal e pimenta-do-reino", "a gosto", "na água da massa e provando o molho", true, "frango de sobra e milho de lata já trazem sal"),
    ],
    passos: [
      "Cozinhe o macarrão em água bem salgada até al dente e reserve uma xícara da água do cozimento antes de escorrer.",
      "Enquanto isso, aqueça o frango desfiado numa panela larga com um fio de óleo por 3 minutos, mexendo para não ressecar.",
      "Junte o milho escorrido e o creme de leite, abaixe o fogo ao mínimo e aqueça por 3 minutos sem deixar ferver, para o molho não talhar.",
      "Misture o macarrão escorrido direto na panela do molho, com um pouco da água reservada, mexendo por 1 minuto até cada fio ficar brilhante.",
      "Acerte sal e pimenta, junte a noz-moscada e o cheiro-verde e sirva na hora, com parmesão ralado por cima se tiver.",
    ],
  },
  "Arroz com sardinha e cenoura": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("limão espremido", "suco de 1/2 unidade", "sobre o arroz pronto, para refrescar a sardinha", true, "vinagre de maçã, 1 colher de chá, cumpre o papel ácido"),
      t("cheiro-verde picado", "2 colheres de sopa", "misturado no fim, fora do fogo", true, "coentro picado combina com sardinha e cenoura"),
      t("sal e pimenta-do-reino", "a gosto", "provando o conjunto antes de servir", true, "arroz e sardinha de lata já são salgados; ajuste pouco"),
    ],
    passos: [
      "Refogue a cenoura ralada grossa ou em cubinhos miúdos num fio de óleo por 4 minutos, até murchar e soltar a cor.",
      "Solte o arroz cozido com um garfo e junte à panela, mexendo para aquecer por igual sem empapar os grãos.",
      "Pingue duas colheres de água, tampe e deixe em fogo baixo por 4 minutos, só para o arroz voltar a ficar macio.",
      "Escorra as sardinhas, retire a espinha central se quiser e misture em pedaços grandes, com delicadeza para não virar pasta.",
      "Desligue, regue com o limão, misture a ervilha e o cheiro-verde, se usar, prove o sal e sirva como prato único.",
    ],
  },
  "Sopa de feijão com couve e batata": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("louro", "2 folhas", "fervendo junto com o feijão e a batata", false, "retire as folhas antes de servir a sopa"),
      t("alho amassado", "3 dentes", "refogado no começo, antes do feijão", true, "alho em pó, 1/2 colher de chá, em último caso"),
      t("sal e pimenta-do-reino", "a gosto", "provando o caldo depois que a batata cozinhar", true, "a batata entra sem sal e dilui o tempero do feijão"),
    ],
    passos: [
      "Refogue o alho amassado num fio de óleo por 1 minuto e junte o feijão cozido com todo o caldo e as folhas de louro.",
      "Acrescente a batata em cubos médios e a cenoura em rodelas, se usar, e complete com água até cobrir dois dedos acima.",
      "Ferva em fogo baixo por 15 minutos, até a batata ficar macia e começar a engrossar o caldo ao desmanchar nas bordas.",
      "Amasse uma concha de grãos e batata contra a parede da panela e misture de volta, para a sopa ficar encorpada sem bater no liquidificador.",
      "Junte a couve fatiada bem fina, cozinhe por 2 minutos até murchar, acerte sal e pimenta e sirva bem quente, com cheiro-verde por cima.",
    ],
  },
  "Panqueca de sobra de carne moída": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("noz-moscada ralada", "1 pitada", "na massa da panqueca, junto com a farinha", false, "pode omitir: a massa neutra realça o recheio"),
      t("cheiro-verde picado", "2 colheres de sopa", "na carne moída aquecida, antes de rechear", true, "cebolinha fina também refresca a sobra de carne"),
      t("sal", "1/2 colher de chá", "na massa, lembrando que o recheio já tem sal", true, "massa sem sal nenhum fica sem graça mesmo com recheio bom"),
    ],
    passos: [
      "Bata no liquidificador o leite, os ovos, a farinha, o sal e a noz-moscada até virar uma massa líquida e lisa; descanse por 10 minutos para não rasgar na frigideira.",
      "Enquanto isso, aqueça a carne moída de sobra numa panela com um fio de óleo por 4 minutos, soltando os torrões e misturando o cheiro-verde no fim.",
      "Aqueça uma frigideira antiaderente untada em fogo médio, despeje uma concha de massa e gire para formar um disco fino.",
      "Quando as bordas soltarem e a superfície firmar, em cerca de 1 minuto, vire com a espátula e doure o outro lado por 30 segundos; repita até acabar a massa.",
      "Recheie cada disco com a carne, enrole como um charuto e acomode numa assadeira; cubra com molho de tomate e mussarela, se usar, e leve ao forno por 10 minutos para gratinar.",
    ],
  },
  "Omelete de arroz cozido com cenoura": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("cheiro-verde picado", "2 colheres de sopa", "nos ovos batidos, antes de ir à frigideira", false, "cebolinha fina também colore a omelete"),
      t("orégano seco", "1/2 colher de chá", "sobre a omelete, antes de dobrar", false, "manjericão fresco rasgado também combina com cenoura e ovo"),
      t("sal e pimenta-do-reino", "a gosto", "nos ovos batidos, provando o arroz antes", true, "arroz de sobra já traz sal; prove antes de aumentar"),
    ],
    passos: [
      "Solte o arroz cozido com um garfo e misture a cenoura ralada fina; se usar tomate, tire as sementes para não aguar a omelete.",
      "Bata os ovos com sal, pimenta e cheiro-verde só até a gema e a clara se misturarem, sem espumar demais.",
      "Aqueça uma frigideira antiaderente com um fio de óleo em fogo baixo, espalhe o arroz temperado e despeje os ovos por cima.",
      "Tampe e cozinhe por 4 minutos, até as bordas firmarem e o centro ainda estar úmido e brilhante.",
      "Se usar mussarela, espalhe ralada numa metade com o orégano; dobre a omelete ao meio com a espátula, deixe 1 minuto para firmar e sirva na hora.",
    ],
  },
};
