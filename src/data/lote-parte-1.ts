/**
 * Lote parte 1 da expansão do catálogo: café da manhã, lanches e
 * sanduíches do dia a dia, mais sardinha de lata e peixe simples de
 * frigideira, com redação própria.
 *
 * Mesmo padrão dos outros lotes: a definição curta guarda título,
 * refeições, tempo e ingredientes (só ids de ingredients.ts); passos,
 * temperos, panelas e dificuldade próprios de cada prato moram em
 * DETALHES_PARTE_1, indexados pelo título exato. Os opcionais são
 * enfeite coerente do prato, nunca guarnição sem a qual ele não se
 * sustenta, e não quebram a dieta óbvia de cada receita. Básicos de
 * despensa (sal, azeite ou óleo, alho, cebola) entram como opcionais,
 * salvo nos bolos, onde o óleo é essencial para a massa não ressecar.
 * Os dois bolos levam principal + 4 essenciais, exceção justificada:
 * bolo sem farinha/fubá, ovo, açúcar e fermento (ou o cremoso de milho,
 * que dispensa fermento) simplesmente não é bolo.
 */
import type { Meal, Seasoning } from "../types.js";
import type { DetalheReceita } from "./detalhes-receitas.js";

/** Culinária padrão deste lote, salvo indicação contrária. */
const DIA_A_DIA = "brasileira do dia a dia";

/** Definição curta de uma receita do lote, no formato dos demais lotes. */
export interface DefinicaoParte1 {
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

/** As 22 receitas do lote: 18 de café/lanche/sanduíche e 4 de lata e peixe. */
export const DEFINICOES_PARTE_1: DefinicaoParte1[] = [
  // Café da manhã, lanches e sanduíches.
  { titulo: "Misto quente de frigideira", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche"], minutos: 10, principalId: "presunto", essenciais: ["pao", "queijo-mussarela", "manteiga"], opcionais: ["tomate", "oregano"], adaptada: false },
  { titulo: "Pão com mortadela na chapa", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche"], minutos: 8, principalId: "mortadela", essenciais: ["pao", "queijo-mussarela"], opcionais: ["tomate", "mostarda"], adaptada: false },
  { titulo: "Sanduíche de presunto, queijo e tomate", culinaria: DIA_A_DIA, refeicoes: ["lanche", "janta"], minutos: 10, principalId: "presunto", essenciais: ["pao", "queijo-mussarela", "tomate"], opcionais: ["alface", "mostarda"], adaptada: false },
  { titulo: "Pão na chapa com requeijão", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche"], minutos: 8, principalId: "pao", essenciais: ["requeijao", "manteiga"], opcionais: ["cafe"], adaptada: false },
  { titulo: "Tapioca de presunto e queijo", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche", "janta"], minutos: 10, principalId: "tapioca", essenciais: ["presunto", "queijo-mussarela"], opcionais: ["tomate", "oregano"], adaptada: false },
  { titulo: "Cuscuz doce com leite de coco", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche"], minutos: 15, principalId: "cuscuz", essenciais: ["leite-coco", "coco-ralado", "acucar"], opcionais: ["canela", "manteiga"], adaptada: false },
  { titulo: "Bolo de milho de liquidificador", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche"], minutos: 40, principalId: "milho-lata", essenciais: ["fuba", "leite", "acucar", "ovo", "azeite-oleo"], opcionais: ["coco-ralado", "canela"], adaptada: false },
  { titulo: "Sanduíche de queijo coalho grelhado", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche"], minutos: 10, principalId: "queijo-coalho", essenciais: ["pao", "tomate"], opcionais: ["alface", "manteiga"], adaptada: false },
  { titulo: "Vitamina de morango com leite", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche"], minutos: 8, principalId: "morango", essenciais: ["leite", "banana"], opcionais: ["mel", "aveia"], adaptada: false },
  { titulo: "Vitamina de abacate com leite", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche"], minutos: 8, principalId: "abacate", essenciais: ["leite", "acucar"], opcionais: ["limao", "mel"], adaptada: false },
  { titulo: "Tapioca de coco com leite condensado", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche", "doce"], minutos: 10, principalId: "tapioca", essenciais: ["coco-ralado", "leite-condensado"], opcionais: ["canela"], adaptada: false },
  { titulo: "Crepioca de queijo com tomate", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche", "janta"], minutos: 12, principalId: "ovo", essenciais: ["tapioca", "queijo-mussarela", "tomate"], opcionais: ["oregano", "cheiro-verde"], adaptada: false },
  { titulo: "Pão com banana e canela de frigideira", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche"], minutos: 10, principalId: "pao", essenciais: ["banana", "canela", "manteiga"], opcionais: ["mel"], adaptada: false },
  { titulo: "Sanduíche de ovo cozido com alface", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche"], minutos: 15, principalId: "ovo", essenciais: ["pao", "alface", "mostarda"], opcionais: ["tomate", "cenoura"], adaptada: false },
  { titulo: "Torrada com ricota e tomate", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche"], minutos: 10, principalId: "ricota", essenciais: ["pao", "tomate", "azeite-oleo"], opcionais: ["manjericao", "oregano"], adaptada: false },
  { titulo: "Bolo de laranja simples", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche", "doce"], minutos: 40, principalId: "laranja", essenciais: ["farinha-trigo", "ovo", "acucar", "fermento", "azeite-oleo"], opcionais: ["coco-ralado"], adaptada: false },
  { titulo: "Café com leite e pão de forma torrado", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha"], minutos: 8, principalId: "cafe", essenciais: ["leite", "pao", "manteiga"], opcionais: ["acucar", "geleia"], adaptada: false },
  { titulo: "Pão de forma com ovo e queijo de forno", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche", "janta"], minutos: 18, principalId: "pao", essenciais: ["ovo", "queijo-mussarela"], opcionais: ["tomate", "oregano"], adaptada: false },
  // Lata e peixe simples.
  { titulo: "Sardinha com arroz e tomate", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 18, principalId: "sardinha", essenciais: ["arroz", "tomate"], opcionais: ["cebola", "cheiro-verde"], adaptada: false },
  { titulo: "Patê de sardinha com limão", culinaria: DIA_A_DIA, refeicoes: ["lanche", "janta"], minutos: 10, principalId: "sardinha", essenciais: ["requeijao", "limao", "pao"], opcionais: ["cebolinha", "cenoura"], adaptada: false },
  { titulo: "Tilápia com batata-doce de frigideira", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 25, principalId: "tilapia", essenciais: ["batata-doce", "limao"], opcionais: ["alho", "cheiro-verde"], adaptada: false },
  { titulo: "Peixe de frigideira com arroz e limão", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 25, principalId: "peixe", essenciais: ["arroz", "limao"], opcionais: ["alho", "cheiro-verde"], adaptada: false },
];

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

/** Um detalhe por receita do lote, indexado pelo título exato. */
export const DETALHES_PARTE_1: Record<string, DetalheReceita> = {
  "Misto quente de frigideira": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("manteiga", "1 colher de sopa", "passada por fora das fatias, antes de ir à frigideira", true, "margarina funciona, mas doura menos e perfuma pouco"),
      t("orégano seco", "1 pitada", "sobre o queijo, antes de fechar o sanduíche", false, "sem orégano o misto continua clássico; é só perfume"),
      t("pimenta-do-reino", "1 pitada", "sobre o presunto, se quiser um fundo picante", false, "pimenta calabresa, bem pouca, esquenta mais"),
    ],
    passos: [
      "Monte o sanduíche com o presunto e a mussarela entre as fatias de pão; se usar tomate, seque as rodelas num papel para não encharcar o miolo.",
      "Passe manteiga por fora das duas fatias, camada fina e até as bordas: é ela que doura e deixa a casca crocante.",
      "Aqueça a frigideira em fogo médio-baixo e coloque o misto; fogo alto queima o pão antes de o queijo derreter.",
      "Aperte levemente com uma espátula e deixe cerca de 2 minutos de cada lado, até dourar por igual e o queijo começar a escapar pelas laterais.",
      "Tire da frigideira, espere 1 minuto para o queijo assentar e corte na diagonal; misto cortado na hora escorre e desmonta.",
    ],
  },
  "Pão com mortadela na chapa": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("mostarda", "1 colher de chá", "espalhada no pão, antes de montar", false, "ketchup adoça; a mostarda corta a gordura da mortadela"),
      t("pimenta-do-reino", "1 pitada", "sobre a mortadela já na chapa", false, "molho de pimenta em gotas, se gostar de ardido"),
      t("azeite ou óleo", "1 fio", "na frigideira, só para a mortadela não grudar", true, "a própria gordura da mortadela costuma bastar em frigideira antiaderente"),
    ],
    passos: [
      "Aqueça a frigideira em fogo médio com um fio de óleo e deite as fatias de mortadela lado a lado, sem empilhar.",
      "Deixe cerca de 1 minuto até as bordas enrolarem e dourarem; vire e doure o outro lado por mais 30 segundos.",
      "Empilhe as fatias num canto da frigideira, cubra com a mussarela e tampe por 30 segundos para o queijo derreter sobre a mortadela quente.",
      "Enquanto isso, toste o pão aberto na mesma frigideira, aproveitando a gordura que ficou, até a superfície ficar dourada.",
      "Monte com a mortadela e o queijo, tomate se tiver, e feche apertando de leve; sirva na hora, que mortadela na chapa esfria e endurece rápido.",
    ],
  },
  "Sanduíche de presunto, queijo e tomate": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("mostarda", "1 colher de chá", "numa das fatias de pão, antes de montar", false, "requeijão deixa mais cremoso e menos ácido"),
      t("sal", "1 pitada", "sobre as rodelas de tomate", true, "tomate sem sal fica aguado e sem graça no meio do sanduíche"),
      t("orégano seco", "1 pitada", "sobre o queijo, antes de fechar", false, "manjericão fresco picado refresca mais"),
    ],
    passos: [
      "Corte o tomate em rodelas, salpique o sal e deixe escorrer num prato por 2 minutos; tomate soltando água é o que mais encharca sanduíche frio.",
      "Espalhe a mostarda numa fatia de pão e monte na ordem: queijo, presunto dobrado, tomate escorrido e alface seca, se usar.",
      "O queijo encostado no pão funciona como barreira e segura a umidade do tomate longe do miolo.",
      "Feche com a outra fatia e aperte com a palma da mão, firme mas sem esmagar, para as camadas assentarem.",
      "Se for levar para depois, embrulhe bem apertado e guarde na geladeira por até algumas horas; alface só entra na hora de comer para não murchar.",
    ],
  },
  "Pão na chapa com requeijão": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("manteiga", "1 colher de sopa", "derretida na frigideira, antes de deitar o pão", true, "margarina doura, mas o perfume da manteiga é o ponto do prato"),
      t("sal", "1 pitada", "na manteiga derretida, se ela for sem sal", false, "requeijão já é salgado; prove antes de reforçar"),
    ],
    passos: [
      "Abra o pão ao meio e, se for pão francês, tire um pouco do miolo para o requeijão caber sem escorrer.",
      "Derreta a manteiga na frigideira em fogo médio até espumar, sem deixar escurecer.",
      "Deite o pão com o miolo para baixo e aperte com uma espátula por cerca de 1 minuto, até dourar e ficar crocante nas bordas.",
      "Vire só para aquecer a casca por 20 segundos e retire; pão na chapa bom é dourado por dentro e macio por fora.",
      "Passe o requeijão generoso ainda com o pão quente, para ele amolecer e entrar nos furinhos, e sirva com café passado se tiver.",
    ],
  },
  "Tapioca de presunto e queijo": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("orégano seco", "1 pitada", "sobre o queijo, antes de dobrar", false, "sem orégano fica o clássico presunto e queijo, sem falta"),
      t("sal", "1 pitada", "na goma peneirada", false, "presunto e mussarela já salgam; a pitada é só para a massa não ficar sem graça"),
    ],
    passos: [
      "Peneire a goma de tapioca com a pitada de sal; goma peneirada espalha fina e não forma grumos que racham.",
      "Aqueça a frigideira antiaderente em fogo médio e espalhe a goma com uma colher, formando um disco uniforme até as bordas.",
      "Quando as bordas soltarem, em cerca de 1 minuto, cubra uma metade com o presunto e a mussarela; tomate, se usar, vai em rodelas finas e secas.",
      "Dobre ao meio com a espátula, aperte de leve e deixe mais 30 segundos de cada lado, só até o queijo derreter sem a massa ressecar.",
      "Sirva imediatamente: tapioca que espera esfria, endurece e perde a maciez que é a graça dela.",
    ],
  },
  "Cuscuz doce com leite de coco": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("açúcar", "3 colheres de sopa", "misturado ao flocão, antes de hidratar", true, "açúcar mascavo escurece a massa e dá gosto de rapadura leve"),
      t("sal", "1 pitada", "junto com o açúcar, para realçar o doce", true, "sem a pitada o cuscuz doce fica enjoativo"),
      t("canela em pó", "1/2 colher de chá", "polvilhada sobre o cuscuz desenformado", false, "cravo moído, bem pouco, perfuma de outro jeito"),
    ],
    passos: [
      "Misture o flocão com o açúcar, o sal e metade do coco ralado, e hidrate com meia xícara de água mexendo com os dedos até virar farofa úmida que aperta e solta.",
      "Descanse a massa por 10 minutos; flocão que não descansa cozinha duro por dentro e mole por fora.",
      "Coloque na cuscuzeira sem apertar, só nivelando, e cozinhe no vapor por 10 minutos depois que a água ferver.",
      "Enquanto isso, aqueça o leite de coco numa panelinha até quase ferver, sem deixar ferver de verdade para não talhar nem perder o perfume.",
      "Desenforme o cuscuz num prato fundo, regue com o leite de coco morno aos poucos para absorver sem virar papa, e finalize com o resto do coco ralado e a canela.",
    ],
  },
  "Bolo de milho de liquidificador": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1 pitada", "na massa, junto com o fubá", true, "não substitua: sem sal o bolo de milho fica sem graça"),
      t("canela em pó", "1/2 colher de chá", "polvilhada sobre o bolo morno, ao servir", false, "queijo minas ralado na massa faz a versão salgada-doce"),
      t("coco ralado", "3 colheres de sopa", "misturado à massa, antes de assar", false, "sem coco o bolo fica mais cremoso e liso"),
    ],
    passos: [
      "Escorra bem o milho da lata e bata no liquidificador com o leite, os ovos, o açúcar e o óleo por 2 minutos, até virar um creme liso.",
      "Junte o fubá e a pitada de sal e bata só até misturar; a massa fica líquida mesmo, é bolo cremoso e não leva fermento.",
      "Despeje em forma untada e enfarinhada com fubá, que solta o bolo e ainda forma uma casquinha dourada.",
      "Asse a 180 °C por 35 a 40 minutos, até a superfície dourar e firmar nas bordas; o centro ainda balança um pouco, e é assim mesmo.",
      "Espere amornar pelo menos 15 minutos antes de cortar: quente, ele desmancha; morno, firma e continua cremoso por dentro.",
    ],
  },
  "Sanduíche de queijo coalho grelhado": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("orégano seco", "1 pitada", "sobre o coalho ainda na frigideira", false, "pimenta calabresa, uma pitada, acorda o queijo grelhado"),
      t("azeite ou óleo", "1 fio", "na frigideira, antes do queijo", true, "frigideira antiaderente boa dispensa, mas o fio ajuda a dourar"),
      t("sal", "1 pitada", "sobre o tomate do sanduíche", false, "coalho já é salgado; o sal é só para o tomate não ficar aguado"),
    ],
    passos: [
      "Corte o queijo coalho em fatias grossas, de cerca de 1 centímetro: fatia fina derrete e some, grossa grelha por fora e amolece por dentro.",
      "Aqueça a frigideira em fogo médio-alto com um fio de óleo e deite as fatias sem encostar uma na outra.",
      "Deixe cerca de 2 minutos até formar crosta dourada; coalho solta pouca gordura e não derrete como mussarela, então a crosta é o ponto.",
      "Vire, doure o outro lado por mais 1 a 2 minutos e polvilhe o orégano com o queijo ainda quente.",
      "Monte no pão tostado com rodelas de tomate temperadas e alface se tiver, e coma na hora: coalho esfriando volta a ficar borrachudo.",
    ],
  },
  "Vitamina de morango com leite": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("mel", "1 colher de sopa", "no liquidificador, junto com a fruta", false, "açúcar adoça igual; a banana madura muitas vezes dispensa os dois"),
      t("baunilha", "1/2 colher de chá", "no liquidificador, antes de bater", false, "raspas de limão deixam a vitamina mais fresca"),
    ],
    passos: [
      "Lave os morangos, tire as folhinhas e corte os maiores ao meio; morango com folha amarga a vitamina.",
      "Coloque no liquidificador o leite bem gelado, a banana em rodelas e os morangos, nessa ordem para a lâmina pegar fácil.",
      "Bata por cerca de 1 minuto, até sumir qualquer pedaço e a vitamina ficar rosada e espumosa.",
      "Prove antes de adoçar: banana madura já adoça bastante, e mel ou açúcar entram só se o morango estiver azedo.",
      "Sirva na hora, de preferência em copo gelado; vitamina esperando separa e perde a espuma.",
    ],
  },
  "Vitamina de abacate com leite": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("açúcar", "2 colheres de sopa", "no liquidificador, junto com o abacate", true, "mel adoça com perfume; leite condensado, um fio, deixa mais cremosa"),
      t("limão", "1/2 unidade, só o suco", "no liquidificador, para não escurecer", false, "sem limão, beba na hora: abacate batido escurece rápido"),
    ],
    passos: [
      "Corte o abacate ao meio, tire o caroço e coloque a polpa no liquidificador com uma colher, raspando bem perto da casca.",
      "Junte o leite gelado, o açúcar e o suco de limão se usar; abacate muito maduro pede menos açúcar, prove depois.",
      "Bata por cerca de 1 minuto até virar um creme liso e espesso; se ficar grosso demais, complete com um pouco mais de leite.",
      "Prove e ajuste o açúcar: vitamina de abacate boa é doce na medida, sem esconder o gosto da fruta.",
      "Sirva imediatamente, porque mesmo com limão ela vai escurecendo e perdendo o verde bonito com o tempo.",
    ],
  },
  "Tapioca de coco com leite condensado": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("canela em pó", "1/2 colher de chá", "sobre o coco, antes de dobrar", false, "sem canela fica só coco e leite condensado, o clássico de feira"),
      t("sal", "1 pitada", "na goma peneirada, para equilibrar o doce", false, "pode omitir, mas a pitada corta o enjoativo do leite condensado"),
    ],
    passos: [
      "Peneire a goma com a pitada de sal e aqueça a frigideira antiaderente em fogo médio.",
      "Espalhe a goma formando um disco fino e uniforme; disco grosso fica borrachudo e esconde o recheio.",
      "Quando as bordas soltarem, em cerca de 1 minuto, espalhe o coco ralado numa metade e regue com fios de leite condensado, sem exagerar para não vazar.",
      "Dobre ao meio, aperte de leve com a espátula e deixe 30 segundos para o coco aquecer e o leite condensado amolecer.",
      "Sirva na hora, com mais um fio fino de leite condensado por cima se quiser; tapioca doce esperando endurece igual à salgada.",
    ],
  },
  "Crepioca de queijo com tomate": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1/2 colher de chá", "nos ovos batidos, antes da goma", true, "queijo já salga; não passe disso sem provar"),
      t("orégano seco", "1/2 colher de chá", "sobre o queijo, antes de dobrar", false, "cheiro-verde picado entra no lugar com frescor"),
      t("pimenta-do-reino", "1 pitada", "nos ovos batidos", false, "pimenta calabresa esquenta mais com a mesma pitada"),
    ],
    passos: [
      "Bata os ovos com um garfo junto com a goma de tapioca, o sal e a pimenta, até não restar grumo de goma seca.",
      "Aqueça a frigideira antiaderente em fogo médio-baixo e despeje a massa, girando para cobrir o fundo como uma panqueca.",
      "Tampe e cozinhe por cerca de 2 minutos, até a superfície firmar; fogo alto queima embaixo e deixa cru por cima.",
      "Espalhe a mussarela e o tomate em cubinhos secos numa metade, polvilhe o orégano e dobre ao meio.",
      "Deixe mais 1 minuto tampado para o queijo derreter e sirva quente, cortada ao meio para o recheio aparecer.",
    ],
  },
  "Pão com banana e canela de frigideira": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("canela em pó", "1 colher de chá", "sobre a banana já na frigideira", true, "canela em pau ralada na hora perfuma mais que a de pacotinho velho"),
      t("açúcar", "1 colher de chá", "sobre a banana, para caramelizar", false, "mel em fio no final adoça sem precisar caramelizar"),
      t("sal", "1 pitada", "na manteiga derretida", false, "a pitada realça o doce da banana caramelizada"),
    ],
    passos: [
      "Corte a banana em rodelas grossas ou ao meio no comprimento; banana muito madura desmancha, então prefira a firme e amarela.",
      "Derreta a manteiga na frigideira em fogo médio e deite as rodelas de banana lado a lado.",
      "Polvilhe a canela e o açúcar sobre a banana e deixe cerca de 2 minutos, até dourar e formar uma caldinha nas bordas.",
      "Vire as rodelas com cuidado e doure o outro lado por mais 1 minuto; mexer demais transforma em purê.",
      "Coloque a banana caramelizada sobre o pão tostado na mesma frigideira, aproveitando a manteiga com canela que sobrou, e sirva quente.",
    ],
  },
  "Sanduíche de ovo cozido com alface": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("mostarda", "1 colher de sopa", "amassada junto com os ovos cozidos", true, "requeijão deixa o recheio cremoso e mais suave"),
      t("sal e pimenta-do-reino", "a gosto", "no ovo amassado, provando antes de montar", true, "páprica doce por cima dá cor sem ardido"),
      t("cheiro-verde picado", "1 colher de sopa", "misturado ao ovo já temperado", false, "cebolinha fina também refresca o recheio"),
    ],
    passos: [
      "Cozinhe os ovos em água fervente por 10 minutos, escorra e deixe em água fria por 2 minutos para descascar sem rasgar a clara.",
      "Amasse os ovos com um garfo numa tigela, deixando pedaços pequenos; purê liso demais vira pasta sem graça.",
      "Misture a mostarda, o sal, a pimenta e o cheiro-verde, e prove: ovo cozido pede tempero decidido, senão o sanduíche fica insosso.",
      "Monte no pão com a pasta de ovo generosa e folhas de alface bem secas por cima, que dão crocância e seguram o recheio.",
      "Feche, aperte de leve e corte ao meio; se for guardar, monte a alface só na hora de comer para não murchar.",
    ],
  },
  "Torrada com ricota e tomate": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("azeite ou óleo", "1 colher de sopa", "em fio sobre a ricota montada", true, "azeite de verdade aqui faz diferença; óleo comum só unta"),
      t("sal e pimenta-do-reino", "a gosto", "sobre a ricota e o tomate", true, "ricota sem sal é o erro clássico: ela é neutra e pede tempero"),
      t("orégano seco", "1 pitada", "sobre o tomate, ao montar", false, "manjericão fresco rasgado por cima é a versão mais perfumada"),
    ],
    passos: [
      "Amasse a ricota com um garfo numa tigela, temperando com sal, pimenta e um fio do azeite, até virar uma pasta rústica.",
      "Toste as fatias de pão na frigideira seca ou na torradeira até ficarem crocantes por fora e ainda macias no centro.",
      "Corte o tomate em rodelas ou cubinhos, tempere com sal e deixe escorrer 1 minuto para não molhar a torrada.",
      "Espalhe a ricota temperada sobre o pão quente, cubra com o tomate e finalize com o resto do azeite em fio.",
      "Polvilhe o orégano ou o manjericão e sirva na hora: torrada montada esperando amolece e perde o contraste.",
    ],
  },
  "Bolo de laranja simples": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1 pitada", "na farinha, antes de misturar", true, "sem sal o bolo fica doce e sem graça"),
      t("raspas de laranja", "de 1 laranja", "na massa, junto com o suco", false, "só a parte laranja da casca; a parte branca amarga o bolo"),
      t("açúcar de confeiteiro", "1 colher de sopa", "polvilhado sobre o bolo frio", false, "calda fina de suco de laranja com açúcar também cobre bem"),
    ],
    passos: [
      "Esprema as laranjas até juntar cerca de 1 xícara de suco e rale a casca de uma delas, só a parte laranja.",
      "Bata no liquidificador o suco, os ovos, o açúcar e o óleo por 1 minuto, até misturar bem.",
      "Despeje numa tigela e incorpore a farinha peneirada com o fermento, o sal e as raspas, mexendo só até sumir a farinha seca; bater demais deixa o bolo pesado.",
      "Asse em forma untada e enfarinhada a 180 °C por 35 a 40 minutos, até dourar e o palito sair limpo do centro.",
      "Espere amornar 10 minutos para desenformar e, se quiser, polvilhe açúcar de confeiteiro ou regue com calda de laranja ainda morno.",
    ],
  },
  "Café com leite e pão de forma torrado": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("açúcar", "a gosto", "no café ainda quente, antes do leite", false, "sem açúcar o leite já adoça um pouco; prove antes"),
      t("canela em pó", "1 pitada", "sobre o café com leite, ao servir", false, "cacau em pó polvilhado muda o perfume sem adoçar"),
    ],
    passos: [
      "Passe o café do seu jeito, coado ou de cafeteira, bem quente; café morno com leite frio vira bebida sem graça.",
      "Aqueça o leite numa panelinha até começar a espumar nas bordas, sem deixar ferver e criar nata grossa.",
      "Misture o café com o leite quente na proporção que você gosta, adoce provando e polvilhe a canela se usar.",
      "Enquanto isso, toste as fatias de pão de forma na frigideira seca ou torradeira, cerca de 1 minuto de cada lado, até dourarem nas bordas.",
      "Passe manteiga no pão ainda quente, para derreter e entrar nos furinhos, e sirva junto com o café com leite fumegante.",
    ],
  },
  "Pão de forma com ovo e queijo de forno": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal e pimenta-do-reino", "a gosto", "sobre o ovo, antes de ir ao forno", true, "queijo já salga; tempere o ovo com moderação"),
      t("orégano seco", "1 pitada", "sobre o queijo, antes de assar", false, "cheiro-verde picado entra depois de sair do forno"),
    ],
    passos: [
      "Aqueça o forno a 200 °C e acomode as fatias de pão de forma numa assadeira, apertando o centro de cada uma com as costas de uma colher para formar uma cavidade.",
      "Cubra as bordas do pão com a mussarela, deixando a cavidade livre; o queijo segura o ovo no lugar e doura junto.",
      "Quebre um ovo em cada cavidade com cuidado para a gema não estourar, e tempere com sal, pimenta e orégano.",
      "Distribua cubinhos de tomate seco ao redor do ovo e leve ao forno por 12 a 15 minutos, até a clara firmar e a gema ainda estar macia.",
      "Tire do forno e sirva na hora, direto da assadeira para o prato: gema de forno continua cozinhando com o calor do pão.",
    ],
  },
  "Sardinha com arroz e tomate": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1/2 colher de chá", "no arroz, durante o cozimento", true, "a sardinha de lata já vem salgada; salgue só o arroz e prove o conjunto"),
      t("colorau", "1/2 colher de chá", "no refogado do tomate", false, "páprica doce dá cor parecida, com perfume diferente"),
      t("cheiro-verde picado", "2 colheres de sopa", "sobre o prato montado, ao servir", false, "cebolinha fina também refresca o peixe de lata"),
    ],
    passos: [
      "Cozinhe o arroz do seu jeito, soltinho, e mantenha tampado fora do fogo enquanto prepara a sardinha.",
      "Numa frigideira, refogue a cebola picada, se usar, num fio do óleo da própria lata por 2 minutos, até murchar.",
      "Junte o tomate em cubos com o colorau e cozinhe por 3 minutos, até virar um molhinho rústico sem secar de vez.",
      "Acomode as sardinhas inteiras sobre o molho, tampe e aqueça por 2 minutos em fogo baixo; mexer demais desmancha o peixe, que já vem cozido da lata.",
      "Sirva o arroz com a sardinha e o molho por cima, cheiro-verde picado e umas gotas de limão se tiver, que cortam o gosto forte da lata.",
    ],
  },
  "Patê de sardinha com limão": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("limão", "1/2 unidade, só o suco", "amassado junto com a sardinha", true, "vinagre, uma colher de chá, acidifica sem o perfume do limão"),
      t("pimenta-do-reino", "1 pitada", "no patê, provando antes de servir", false, "molho de pimenta em gotas esquenta sem mudar a textura"),
      t("sal", "a gosto", "só depois de provar, porque a lata já salga", false, "requeijão e sardinha juntos costumam dispensar sal extra"),
    ],
    passos: [
      "Escorra bem a sardinha e tire a espinha central se ela incomodar; o óleo da lata em excesso deixa o patê gorduroso.",
      "Amasse a sardinha com um garfo numa tigela, deixando pedaços pequenos para o patê ter textura.",
      "Misture o requeijão aos poucos até dar liga cremosa, junte o suco de limão e a pimenta, e prove antes de salgar.",
      "Se usar cenoura ralada ou cebolinha, incorpore agora; elas dão crocância e tiram o peso do peixe de lata.",
      "Leve à geladeira por 15 minutos para firmar e apurar, e sirva sobre pão torrado ou como recheio de sanduíche.",
    ],
  },
  "Tilápia com batata-doce de frigideira": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("sal e pimenta-do-reino", "a gosto", "nos filés, 10 minutos antes de grelhar", true, "lemon pepper tempera e perfuma de limão ao mesmo tempo"),
      t("limão", "1/2 unidade, só o suco", "sobre o peixe já pronto, ao servir", true, "na marinada longa o limão cozinha a superfície e resseca; melhor no final"),
      t("alho", "2 dentes fatiados", "dourado no óleo, antes do peixe", false, "alho em pó no tempero do filé cumpre papel parecido"),
    ],
    passos: [
      "Descasque a batata-doce, corte em rodelas de 1 centímetro e cozinhe em água com sal por 8 a 10 minutos, até espetar fácil sem desmanchar; escorra bem.",
      "Seque os filés de tilápia com papel-toalha e tempere com sal e pimenta; peixe molhado não doura, só cozinha no vapor.",
      "Doure as rodelas de batata-doce numa frigideira com um fio de óleo, 2 minutos de cada lado, e reserve num prato.",
      "Na mesma frigideira bem quente, deite os filés e deixe 3 minutos sem mexer, até a borda ficar opaca e dourada; vire com espátula larga e grelhe mais 2 minutos.",
      "Volte a batata-doce para a frigideira só para aquecer junto, esprema o limão sobre o peixe e sirva na hora, que tilápia passada resseca em minutos.",
    ],
  },
  "Peixe de frigideira com arroz e limão": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("sal e pimenta-do-reino", "a gosto", "nos filés, 10 minutos antes de grelhar", true, "tempero baiano, uma pitada, dá cor e calor ao peixe branco"),
      t("limão para o peixe de frigideira", "1 unidade, metade em suco e metade em fatias", "o suco sobre o peixe pronto; as fatias ao servir", true, "vinagre não substitui bem aqui; o limão é o ponto do prato"),
      t("alho", "2 dentes amassados", "esfregado nos filés junto com o sal", false, "alho dourado em lâminas por cima do peixe pronto também funciona"),
    ],
    passos: [
      "Cozinhe o arroz soltinho e mantenha tampado; peixe de frigideira é rápido e não espera acompanhamento atrasado.",
      "Seque bem os filés com papel-toalha e tempere com sal, pimenta e o alho amassado, deixando descansar 10 minutos fora da geladeira.",
      "Aqueça a frigideira em fogo médio-alto com um fio de óleo até quase fumar e deite os filés sem encostar um no outro.",
      "Deixe 3 a 4 minutos sem mexer, até a parte de baixo dourar e o peixe soltar sozinho da frigideira; vire uma vez só e grelhe mais 2 minutos, até lascar fácil.",
      "Sirva sobre o arroz com o suco de limão espremido na hora e as fatias ao lado, cheiro-verde por cima se tiver.",
    ],
  },
};
