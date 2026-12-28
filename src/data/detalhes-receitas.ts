/**
 * Detalhes próprios de cada receita: passos, temperos, panelas e dificuldade.
 *
 * A definição curta em recipes.ts guarda só título, ingredientes e tempo;
 * o preparo de verdade mora aqui, receita por receita, com redação própria.
 * Assim nenhum prato herda passo genérico nem tempero igual ao do vizinho
 * de culinária: moqueca baiana leva dendê e coentro, carbonara leva
 * pimenta-do-reino, brigadeiro não leva sal de refogado.
 *
 * `panelas` é dado real do preparo, não conta de minutos: conta quantas
 * panelas/frigideiras/tigelas de preparo o prato suja de fato (massa numa
 * panela e molho noutra = 2; salada montada numa tigela = 1, porque o tipo
 * pede número e a tigela é o recipiente de preparo). `dificuldade` segue a
 * técnica (virar tortilla, emulsionar carbonara, ponto do peixe cru), não
 * só o relógio: há prato demorado e fácil e prato rápido e médio.
 */
import type { Seasoning } from "../types.js";

/** Detalhe completo de uma receita, indexado pelo título exato. */
export interface DetalheReceita {
  /** Passos na ordem real do preparo, com tempos e pontos seguros. */
  passos: string[];
  /** Temperos do prato, com quantidade, momento e substituição. */
  temperos: Seasoning[];
  /** Recipientes de preparo usados de fato: 1, 2 ou 3. */
  panelas: 1 | 2 | 3;
  /** Fácil ou média pela técnica exigida, não só pelos minutos. */
  dificuldade: "facil" | "media";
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

/** Um detalhe por receita, na mesma ordem das definições em recipes.ts. */
export const DETALHES_RECEITAS: Record<string, DetalheReceita> = {
  "Tacacá rápido": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("sal", "1 colher de chá rasa", "no tucupi, provando antes do camarão", true, "o camarão seco já é salgado; reduza se usar"),
      t("pimenta-de-cheiro ou malagueta", "1 unidade picada", "no fim, na cuia de quem gosta", false, "pimenta calabresa, uma pitada"),
      t("alho amassado", "2 dentes", "fervendo junto com o tucupi", true, "alho em pó, 1/2 colher de chá"),
    ],
    passos: [
      "Ferva o tucupi com o alho por uns 10 minutos em fogo baixo; tucupi cru não se consome, ele precisa ferver bem antes de ir à cuia.",
      "Enquanto isso, escalde o jambu em água fervente por 2 minutos só para murchar as folhas e escorra.",
      "Se o camarão for fresco, cozinhe no próprio tucupi por 3 a 4 minutos, até ficar rosado e firme; se for seco, só aqueça por 1 minuto para não salgar demais o caldo.",
      "Prove o sal do tucupi já com o camarão dentro, porque ele muda o ponto de sal do conjunto.",
      "Monte na cuia ou tigela funda: tucupi quente, jambu por cima e os camarões; sirva fumegante, com a pimenta à parte.",
    ],
  },
  "Sururu no leite de coco": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá rasa", "depois que o sururu soltar o líquido", true, "prove antes: sururu de mangue já vem salobro"),
      t("colorau", "1 colher de chá", "no refogado da cebola e do pimentão", false, "páprica defumada muda o perfume, mas funciona"),
      t("coentro picado", "2 colheres de sopa", "desligado o fogo, por cima", false, "cheiro-verde comum, sem o talo grosso"),
    ],
    passos: [
      "Lave o sururu em água corrente e descarte qualquer concha aberta que não feche ao toque ou com cheiro forte demais.",
      "Refogue cebola e pimentão picados num fio de óleo por 4 minutos, junte o tomate e o colorau e deixe virar um molho ralo.",
      "Acrescente o sururu, tampe e cozinhe por 5 a 7 minutos, sacudindo a panela uma vez, até as conchas abrirem.",
      "Despeje o leite de coco, abaixe o fogo e ferva de leve por mais 3 minutos, sem deixar ferver forte para não talhar.",
      "Acerte o sal só no fim, desligue, jogue o coentro e sirva com arroz branco ou pirão feito do próprio caldo.",
    ],
  },
  "Camarão no bafo": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal grosso ou fino", "1 colher de chá", "sobre os camarões ainda na panela tampada", true, "flor de sal no prato, se tiver"),
      t("limão", "suco de 1 unidade", "metade antes de tampar, metade ao servir", true, "vinagre de maçã, 1 colher de sopa"),
      t("alho fatiado", "3 dentes", "no fundo da panela, sob os camarões", false, "alho amassado queima mais fácil; prefira fatiado"),
    ],
    passos: [
      "Lave os camarões com casca, retire a tripinha das costas com uma tesoura ou palito e escorra bem.",
      "Forre o fundo de uma panela larga com as fatias de alho e um fio de azeite, e acomode os camarões numa camada só, sem empilhar.",
      "Regue com metade do limão, salpique o sal, tampe e leve ao fogo médio: o vapor da própria água do camarão é o 'bafo'.",
      "Em 4 a 6 minutos eles ficam rosados e curvados em C; se enrolarem em O fechado, passaram do ponto e endurecem.",
      "Desligue, esprema o resto do limão, jogue cheiro-verde se tiver e sirva na própria panela, para descascar com a mão.",
    ],
  },
  "Tambaqui assado com vinagrete": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("sal", "1 colher de sopa rasa", "esfregado no peixe 15 minutos antes", true, "tempero pronto para peixe, reduzindo o sal"),
      t("limão", "suco de 1 unidade", "na marinada curta e no vinagrete", true, "vinagre branco no vinagrete, metade da quantidade"),
      t("pimenta-do-reino", "1/2 colher de chá", "na marinada, por dentro e por fora", false, "pimenta calabresa, uma pitada"),
    ],
    passos: [
      "Faça cortes rasos dos dois lados do tambaqui, esfregue sal, pimenta e limão e deixe descansar 15 minutos fora da geladeira.",
      "Enquanto isso, pique tomate e cebola em cubinhos, tempere com sal e limão e reserve o vinagrete numa tigela.",
      "Aqueça uma frigideira grande ou chapa com um fio de óleo até quase fumegar e deite o peixe com a pele para baixo.",
      "Asse por 8 a 10 minutos de cada lado, sem ficar mexendo, até a carne soltar lascas e não restar parte translúcida junto à espinha.",
      "Sirva inteiro numa travessa com o vinagrete por cima e farinha de mandioca ao lado, se quiser.",
    ],
  },
  "Moqueca baiana de peixe": {
    panelas: 1, dificuldade: "media",
    temperos: [
      t("azeite de dendê", "2 colheres de sopa", "metade no refogado, metade no fim", true, "sem dendê vira moqueca capixaba; não é a mesma, mas fica boa"),
      t("coentro picado", "3 colheres de sopa", "no fim, com o fogo desligado", true, "cheiro-verde sem coentro perde a assinatura baiana"),
      t("sal", "1 colher de chá", "no peixe, 10 minutos antes de ir à panela", true, "prove o molho antes de salgar de novo"),
      t("pimenta-de-cheiro", "1 unidade picada", "junto com o pimentão", false, "malagueta, com muito cuidado"),
    ],
    passos: [
      "Tempere as postas de peixe com sal e deixe descansar 10 minutos; peixe de moqueca não se mexe depois que entra na panela.",
      "Numa panela larga, aqueça metade do dendê e faça camadas de cebola, tomate e pimentão fatiados, como uma cama para o peixe.",
      "Acomode as postas sobre os legumes, cubra com o restante dos legumes fatiados e regue com o leite de coco.",
      "Tampe e cozinhe em fogo baixo por 15 a 18 minutos, sacudindo a panela pelas alças de vez em quando em vez de usar colher.",
      "Confira se o peixe lasca fácil e está opaco por dentro; finalize com o resto do dendê e o coentro e sirva com arroz branco.",
    ],
  },
  "Baião de dois rápido": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá", "na água do feijão e ajuste no fim", true, "o queijo coalho já salga; prove antes de reforçar"),
      t("colorau", "1 colher de chá", "no refogado do alho e da cebola", false, "cúrcuma deixa amarelo, sabor diferente"),
      t("coentro ou cheiro-verde", "2 colheres de sopa", "desligado o fogo", false, "cebolinha picada"),
    ],
    passos: [
      "Cozinhe o feijão fradinho em água com sal por uns 15 minutos, até ficar macio mas ainda inteiro, e reserve com o caldo.",
      "Numa panela larga, refogue cebola e alho no óleo com o colorau, junte o arroz lavado e frite os grãos por 2 minutos.",
      "Despeje o feijão com parte do caldo (o líquido deve cobrir o arroz por um dedo), tampe e cozinhe em fogo baixo por 12 a 15 minutos.",
      "Quando o arroz estiver quase seco, espalhe os cubos de queijo coalho por cima, tampe de novo e espere 3 minutos para derreter sem desmanchar.",
      "Solte com um garfo, jogue o cheiro-verde e sirva direto da panela.",
    ],
  },
  "Galinhada brasiliense": {
    panelas: 1, dificuldade: "media",
    temperos: [
      t("sal", "1 colher de chá e meia", "no frango, antes de dourar", true, "caldo em tablete salga muito; reduza o sal se usar"),
      t("cúrcuma ou açafrão-da-terra", "1 colher de chá", "no refogado, para dar a cor dourada", true, "colorau deixa avermelhado, também funciona"),
      t("pimenta-do-reino", "1/2 colher de chá", "no frango junto com o sal", false, "pimenta calabresa, uma pitada"),
      t("cheiro-verde", "2 colheres de sopa", "no fim, por cima do arroz", false, "coentro, se a casa gostar"),
    ],
    passos: [
      "Tempere os pedaços de frango com sal e pimenta e doure bem numa panela larga com óleo, uns 5 minutos de cada lado; essa crosta é o sabor da galinhada.",
      "Retire o frango, refogue cebola e alho na mesma panela raspando o fundo, junte o tomate e a cúrcuma até virar um molho espesso.",
      "Volte o frango, cubra com água quente e cozinhe tampado por 15 minutos, até a carne estar cozida junto ao osso, sem rosado.",
      "Junte o arroz lavado, mexa uma vez, tampe e cozinhe em fogo baixo por 12 a 15 minutos, sem abrir toda hora.",
      "Desligue, deixe descansar 5 minutos tampado, solte os grãos com garfo e finalize com cheiro-verde.",
    ],
  },
  "Moqueca capixaba": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("sal", "1 colher de chá", "no peixe, 10 minutos antes", true, "prove o molho antes de reforçar"),
      t("colorau", "1 colher de chá", "dissolvido no azeite quente do refogado", true, "páprica doce, mesma quantidade"),
      t("coentro e cebolinha", "3 colheres de sopa picados", "metade no molho, metade no fim", true, "só cebolinha, se coentro não for bem-vindo"),
    ],
    passos: [
      "Tempere as postas com sal e reserve; na capixaba não entra leite de coco nem dendê, o molho é de tomate e azeite.",
      "Aqueça o azeite numa panela de barro ou larga, dissolva o colorau sem queimar e refogue a cebola fatiada.",
      "Faça camadas de tomate, cebola e cheiro-verde, acomode o peixe no meio e cubra com o restante dos legumes.",
      "Tampe e cozinhe em fogo baixo por 15 minutos, sacudindo a panela pelas alças; o peixe cozinha no vapor do tomate.",
      "Se for servir com arroz, cozinhe o arroz numa segunda panela enquanto a moqueca descansa tampada por 3 minutos; finalize com o resto do cheiro-verde.",
    ],
  },
  "Galinhada com pequi": {
    panelas: 1, dificuldade: "media",
    temperos: [
      t("sal", "1 colher de chá e meia", "no frango, antes de dourar", true, "prove o caldo do pequi antes de reforçar"),
      t("cúrcuma", "1/2 colher de chá", "no refogado da cebola", false, "o pequi já colore; pode omitir"),
      t("pimenta-de-cheiro", "1 unidade", "inteira no cozimento, para perfumar sem arder", false, "pimenta-do-reino moída"),
      t("cheiro-verde", "2 colheres de sopa", "no fim", false, "coentro picado"),
    ],
    passos: [
      "Avise a mesa antes de começar: pequi se come raspando a polpa com os dentes, nunca mordendo, porque dentro há espinhos finos.",
      "Doure o frango temperado com sal numa panela larga, retire e refogue cebola e alho na gordura que ficou.",
      "Volte o frango, junte os pequis inteiros, cubra com água quente e cozinhe tampado por 15 minutos, até o frango cozinhar por completo.",
      "Acrescente o arroz lavado, ajuste o sal do caldo, tampe e cozinhe em fogo baixo por 12 a 15 minutos.",
      "Descanse 5 minutos tampado, solte com garfo sem esmagar os pequis e sirva com cheiro-verde por cima.",
    ],
  },
  "Arroz de cuxá com camarão": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("sal", "1 colher de chá", "no arroz e ajuste no cuxá", true, "camarão seco salga o conjunto; prove antes"),
      t("alho amassado", "3 dentes", "no refogado do cuxá e do camarão", true, "alho em pó, 1 colher de chá"),
      t("pimenta-de-cheiro", "1 unidade picada", "no molho de cuxá", false, "malagueta, uma só e sem sementes"),
    ],
    passos: [
      "Cozinhe o arroz branco soltinho numa panela, do seu jeito, e mantenha tampado.",
      "Na outra panela, refogue alho e cebola, junte as folhas de vinagreira (cuxá) picadas e cozinhe com um pouco de água por 8 a 10 minutos, até desmancharem num molho verde e azedinho.",
      "Acrescente os camarões ao cuxá e cozinhe só 3 a 4 minutos, até ficarem rosados; camarão passado vira borracha.",
      "Prove o sal e a acidez do molho; se estiver azedo demais, uma pitada de açúcar equilibra sem adoçar.",
      "Misture o cuxá com camarão ao arroz quente ou sirva o molho por cima de cada prato, como preferir.",
    ],
  },
  "Pacu assado na brasa de frigideira": {
    panelas: 1, dificuldade: "media",
    temperos: [
      t("sal", "1 colher de sopa rasa", "esfregado no peixe 15 minutos antes", true, "tempero pronto de peixe, reduzindo o sal"),
      t("limão", "suco de 1 unidade", "na marinada curta", true, "vinagre branco, 1 colher de sopa"),
      t("alho amassado", "2 dentes", "na marinada, por dentro do peixe", false, "alho em pó, 1/2 colher de chá"),
    ],
    passos: [
      "Abra o pacu pelas costas ou faça cortes fundos dos dois lados, tempere com sal, alho e limão e deixe 15 minutos pegando gosto.",
      "Seque bem a pele com papel-toalha; peixe molhado cozinha no vapor e não forma a casquinha de brasa.",
      "Aqueça uma frigideira pesada com um fio de óleo até quase fumegar e deite o peixe com a pele para baixo, apertando leve com a espátula.",
      "Deixe 7 a 9 minutos sem mexer, vire uma única vez e asse o outro lado até a carne lascar e ficar opaca junto à espinha.",
      "Sirva com farinha de mandioca e rodelas de limão; pacu é gorduroso, a acidez equilibra.",
    ],
  },
  "Sobá de Campo Grande": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("shoyu", "4 colheres de sopa", "no caldo, provando antes de salgar", true, "shoyu light pede um pouco mais de sal"),
      t("gengibre ralado", "1 colher de chá", "no caldo fervente", false, "gengibre em pó, 1/2 colher de chá"),
      t("sal", "a gosto, pouco", "só se o shoyu não der conta", false, "caldo de carne em tablete, reduzindo o shoyu"),
      t("cebolinha picada", "2 colheres de sopa", "na tigela, ao servir", false, "cheiro-verde completo"),
    ],
    passos: [
      "Ferva bastante água numa panela e cozinhe o macarrão até ficar macio, um ponto além do al dente italiano; escorra e reserve.",
      "Na mesma água ou em outra panela, ferva 1 litro de água com shoyu, gengibre e a cebola fatiada por 5 minutos para virar o caldo do sobá.",
      "Junte as tiras de carne ao caldo fervente e cozinhe por 4 a 5 minutos, até não restar parte rosada; retire a espuma se subir.",
      "Cozinhe os ovos por 7 minutos em água fervente, resfrie, descasque e corte ao meio.",
      "Monte as tigelas: macarrão, caldo quente com a carne por cima, ovo cozido e cebolinha; sobá se come com o caldo, como sopa de macarrão.",
    ],
  },
  "Frango com quiabo": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("sal", "1 colher de chá e meia", "no frango, antes de dourar", true, "prove o molho antes de reforçar"),
      t("colorau", "1 colher de chá", "no refogado da cebola e do alho", false, "páprica defumada"),
      t("limão ou vinagre", "1 colher de sopa", "na água de escaldar o quiabo", false, "só água fervente já ajuda contra a baba"),
      t("cheiro-verde", "2 colheres de sopa", "no fim", false, "coentro, para quem gosta"),
    ],
    passos: [
      "Lave e seque bem os quiabos antes de cortar, corte em rodelas grossas e frite numa frigideira seca e quente por 4 minutos; isso corta boa parte da baba.",
      "Tempere o frango com sal, doure numa panela larga e retire; refogue cebola, alho e tomate na mesma panela até virar molho.",
      "Volte o frango com um copo de água quente e cozinhe tampado por 15 minutos, até cozinhar junto ao osso, sem rosado.",
      "Junte o quiabo já selado e cozinhe mais 6 a 8 minutos, destampado, até ficar macio mas ainda verde.",
      "Se for acompanhar com arroz, cozinhe o arroz na segunda panela enquanto o frango apura; finalize com cheiro-verde.",
    ],
  },
  "Pato no tucupi adaptado com frango": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("sal", "1 colher de chá", "no frango e ajuste no tucupi", true, "prove o tucupi fervido antes de salgar mais"),
      t("alho amassado", "3 dentes", "no frango e fervendo no tucupi", true, "alho em pó, 1 colher de chá"),
      t("pimenta-de-cheiro", "1 unidade", "inteira no tucupi, para perfumar", false, "malagueta à parte, na mesa"),
      t("cheiro-verde picado", "2 colheres de sopa", "por cima ao servir, com o jambu", false, "coentro picado"),
    ],
    passos: [
      "Ferva o tucupi com alho por pelo menos 10 minutos em fogo baixo; ele nunca vai ao prato cru.",
      "Enquanto isso, tempere o frango com sal e alho e doure bem numa frigideira ou panela larga, dos dois lados.",
      "Passe o frango para o tucupi fervendo e cozinhe tampado por 18 a 20 minutos, até a carne ficar macia e totalmente cozida.",
      "Escalde o jambu por 2 minutos em água fervente, escorra e junte ao tucupi só nos últimos 3 minutos, para não perder a dormência característica.",
      "Sirva o frango banhado no tucupi com jambu por cima e arroz branco ao lado, se tiver.",
    ],
  },
  "Rubacão paraibano": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá", "no feijão e ajuste no fim", true, "o queijo coalho salga; prove antes de reforçar"),
      t("colorau", "1 colher de chá", "no refogado da cebola", false, "páprica doce"),
      t("manteiga de garrafa ou comum", "1 colher de sopa", "no fim, para dar brilho", false, "azeite, sabor diferente mas funciona"),
    ],
    passos: [
      "Cozinhe o feijão fradinho em água e sal até ficar macio, uns 15 minutos, e reserve com o caldo.",
      "Numa panela larga, refogue a cebola no óleo com colorau, junte o arroz lavado e frite por 2 minutos.",
      "Despeje o feijão com o caldo e o leite, mexa e cozinhe tampado em fogo baixo por 12 a 15 minutos; o rubacão é mais molhadinho que o baião.",
      "Quando o arroz estiver macio e ainda úmido, espalhe o queijo coalho em cubos, tampe e espere 3 minutos para derreter.",
      "Misture com cuidado para o queijo puxar fio, acerte o sal e sirva de colher, bem cremoso.",
    ],
  },
  "Barreado rápido de panela": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("sal", "1 colher de chá e meia", "na carne, antes de selar", true, "prove o caldo no fim, ele concentra"),
      t("cominho", "1/2 colher de chá", "no refogado da cebola e do alho", false, "pimenta-do-reino moída"),
      t("louro", "2 folhas", "no cozimento longo da carne", false, "sem louro fica mais simples, mas funciona"),
      t("pimenta-do-reino", "1/2 colher de chá", "na carne junto com o sal", false, "pimenta calabresa, uma pitada"),
    ],
    passos: [
      "Corte a carne em cubos grandes, tempere com sal e pimenta e sele numa panela de pressão ou larga bem quente, sem lotar o fundo.",
      "Junte cebola, alho, tomate, cominho e louro, cubra com água quente e cozinhe até a carne desmanchar: uns 30 minutos na pressão ou bem mais na panela comum.",
      "Desfie a carne grosseiramente dentro do próprio caldo com dois garfos; o barreado tradicional é cozido por horas, esta é a versão rápida.",
      "Numa tigela, coloque farinha de mandioca e vá despejando o caldo quente aos poucos, mexendo, até virar um pirão firme que sustenta a colher.",
      "Sirva a carne desfiada sobre o pirão, com banana fatiada ao lado para equilibrar o salgado, se quiser.",
    ],
  },
  "Macaxeira com carne de sol": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "pouco, a gosto", "só na água da macaxeira", true, "a carne de sol já é salgada; não salgue a carne"),
      t("manteiga", "2 colheres de sopa", "na frigideira da carne e por cima da macaxeira", true, "manteiga de garrafa, se tiver, é a clássica"),
      t("cebola em rodelas", "1 unidade", "dourando junto com a carne no fim", false, "cebola roxa, mais adocicada"),
    ],
    passos: [
      "Se a carne de sol estiver muito salgada, deixe de molho em água por 1 hora trocando a água uma vez; escorra e seque bem.",
      "Cozinhe a macaxeira descascada em água com um pouco de sal por 20 a 25 minutos, até o garfo entrar fácil e ela começar a rachar; retire o fio central.",
      "Numa frigideira larga, frite a carne de sol em tiras na manteiga por 6 a 8 minutos, até dourar as bordas.",
      "Junte a cebola em rodelas à frigideira e deixe murchar e dourar na gordura da carne por 3 minutos.",
      "Sirva a macaxeira quente com a carne e a cebola por cima e um fio da manteiga da frigideira.",
    ],
  },
  "Maria Isabel piauiense": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "pouco, a gosto", "só depois de provar a carne dessalgada", true, "carne de sol manda no sal do prato"),
      t("colorau", "1 colher de chá", "no refogado da cebola e do pimentão", false, "cúrcuma, para um tom mais amarelo"),
      t("cheiro-verde", "2 colheres de sopa", "no fim, por cima do arroz", false, "coentro picado"),
      t("pimenta-de-cheiro", "1 unidade picada", "no refogado", false, "pimenta-do-reino moída"),
    ],
    passos: [
      "Dessalgue a carne de sol de molho se precisar, corte em cubinhos pequenos e frite numa panela larga até dourar e soltar gordura.",
      "Na mesma panela, refogue cebola, alho e pimentão picados com o colorau, raspando o fundo para aproveitar o sabor da carne.",
      "Junte o arroz lavado, frite os grãos por 2 minutos misturando com a carne e os temperos.",
      "Cubra com água quente (um dedo acima do arroz), prove o sal do caldo, tampe e cozinhe em fogo baixo por 12 a 15 minutos.",
      "Descanse tampado por 5 minutos, solte com garfo e finalize com cheiro-verde; a Maria Isabel é arroz e carne na mesma panela, sem feijão.",
    ],
  },
  "Feijoada rápida de frigideira": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("alho amassado", "4 dentes", "frito no óleo antes de voltar o feijão", true, "alho em pó, 1 colher de chá"),
      t("louro", "2 folhas", "no feijão enquanto apura", false, "sem louro, reforce o alho"),
      t("sal", "pouco, a gosto", "só no fim, provando", true, "a linguiça já salga o caldo"),
      t("laranja ou limão", "fatias ou suco de 1/2", "ao servir, para cortar a gordura", false, "vinagrete de cebola e tomate"),
    ],
    passos: [
      "Esta é uma feijoada de atalho: use feijão já cozido (da geladeira ou de lata escorrido) e reserve um pouco do caldo.",
      "Frite a linguiça em rodelas numa frigideira larga até dourar e soltar gordura, uns 6 minutos.",
      "Empurre a linguiça para o canto, frite o alho na gordura dela sem queimar e junte o feijão com parte do caldo e o louro.",
      "Amasse uma concha de feijão contra a lateral para engrossar o caldo e apure em fogo baixo por 10 minutos, provando o sal no fim.",
      "Na segunda frigideira ou na mesma depois de retirar a feijoada, refogue a couve fatiada fina com alho por 2 minutos e sirva tudo com farinha e limão.",
    ],
  },
  "Ginga com tapioca": {
    panelas: 1, dificuldade: "media",
    temperos: [
      t("sal", "1 colher de chá", "nos peixinhos, 10 minutos antes de fritar", true, "tempero pronto de peixe, reduzindo o sal"),
      t("limão", "suco de 1 unidade", "na marinada curta do peixe", true, "vinagre branco, 1 colher de sopa"),
      t("alho amassado", "2 dentes", "na marinada", false, "alho em pó, 1/2 colher de chá"),
      t("coentro picado", "1 colher de sopa", "sobre os peixinhos fritos, antes de fechar a tapioca", false, "cheiro-verde sem coentro"),
    ],
    passos: [
      "Tempere os peixinhos (ginga ou outro peixe pequeno) com sal, alho e limão e deixe 10 minutos; seque bem antes de fritar para não espirrar.",
      "Aqueça uma frigideira com óleo suficiente para cobrir metade dos peixes e frite por 3 a 4 minutos de cada lado, até a pele ficar crocante e a carne opaca.",
      "Escorra em papel-toalha e mantenha quente; peixe pequeno frito esfria rápido.",
      "Na mesma frigideira limpa e seca, espalhe a goma de tapioca peneirada em camada fina e espere 1 minuto, até as bordas soltarem.",
      "Deite os peixinhos fritos sobre a tapioca, dobre ao meio como um sanduíche e sirva na hora, comendo com a mão.",
    ],
  },
  "Arroz de carreteiro": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "pouco, a gosto", "provando o caldo antes de tampar", true, "o charque manda no sal; dessalgue se preciso"),
      t("pimenta-do-reino", "1/2 colher de chá", "no refogado da carne", false, "pimenta calabresa, uma pitada"),
      t("cheiro-verde", "2 colheres de sopa", "no fim", false, "cebolinha picada"),
      t("louro", "1 folha", "no cozimento do arroz", false, "pode omitir sem perder o prato"),
    ],
    passos: [
      "Se o charque ou carne de sol estiver muito salgado, dessalgue de molho e troque a água; corte em cubinhos.",
      "Frite a carne numa panela larga até dourar bem e soltar gordura, uns 8 minutos, sem pressa: carreteiro bom tem fundo de panela.",
      "Junte cebola, alho e tomate picados e refogue até o tomate desmanchar, raspando o fundo.",
      "Acrescente o arroz lavado, frite 2 minutos, cubra com água quente, prove o sal e cozinhe tampado em fogo baixo por 12 a 15 minutos.",
      "Descanse 5 minutos, solte com garfo e finalize com cheiro-verde; o ponto é úmido, não soltinho como arroz branco.",
    ],
  },
  "Caldeirada de tambaqui": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("sal", "1 colher de chá", "no peixe, 10 minutos antes", true, "prove o caldo antes de reforçar"),
      t("colorau", "1 colher de chá", "no refogado dos legumes", false, "páprica doce"),
      t("coentro e cebolinha", "3 colheres de sopa", "metade no caldo, metade no fim", true, "só cebolinha, se coentro dividir a mesa"),
      t("pimenta-de-cheiro", "1 unidade", "inteira no caldo", false, "malagueta à parte"),
    ],
    passos: [
      "Tempere as postas de tambaqui com sal e reserve; tambaqui tem espinha em Y, avise quem for comer.",
      "Numa panela larga, refogue cebola, tomate e pimentão fatiados com colorau até murcharem e soltarem caldo.",
      "Acomode o peixe sobre os legumes, cubra com água quente até quase cobrir as postas e cozinhe tampado em fogo baixo por 15 minutos, sem mexer com colher.",
      "Enquanto isso, cozinhe o arroz branco na segunda panela, se for acompanhar.",
      "Confira se o peixe lasca e está opaco junto à espinha, finalize com cheiro-verde e sirva o caldo junto, como sopa grossa.",
    ],
  },
  "Paçoca de carne seca com banana": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "quase nada, a gosto", "só se a carne dessalgou demais", true, "prove a farinha misturada antes de salgar"),
      t("cebola picada", "1 unidade", "frita na gordura da carne", true, "cebola roxa, mais adocicada"),
      t("pimenta-do-reino", "1/2 colher de chá", "na carne desfiada", false, "pimenta calabresa, uma pitada"),
    ],
    passos: [
      "Dessalgue a carne seca de molho, cozinhe até ficar macia (na pressão, uns 25 minutos) e desfie em fios finos com dois garfos.",
      "Numa frigideira larga e seca, frite a carne desfiada até secar e começar a dourar nas pontas, mexendo sempre.",
      "Junte a cebola picada e frite junto até murchar; a paçoca de verdade é socada no pilão, aqui a frigideira faz o papel rápido.",
      "Desligue o fogo e misture a farinha de mandioca aos poucos, até envolver a carne sem virar uma massa seca demais.",
      "Sirva com banana fatiada ao lado ou misturada em rodelas grossas: o doce da banana equilibra o sal da carne.",
    ],
  },
  "Pirão de peixe catarinense": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá", "no caldo do peixe, provando", true, "prove de novo depois da farinha, ela puxa o sal"),
      t("colorau", "1/2 colher de chá", "no refogado da cebola", false, "páprica doce"),
      t("cheiro-verde", "2 colheres de sopa", "no fim, por cima do pirão", false, "coentro picado"),
      t("limão", "suco de 1/2 unidade", "no peixe antes de cozinhar", false, "vinagre branco, 1 colher de chá"),
    ],
    passos: [
      "Cozinhe as postas de peixe em água com cebola, tomate e sal por 12 a 15 minutos, até lascarem; retire o peixe e reserve o caldo coado.",
      "Desfie o peixe retirando pele e espinhas com calma, e volte os pedaços para o caldo quente.",
      "Com o caldo fervendo em fogo baixo, despeje a farinha de mandioca em fio, mexendo sem parar com colher de pau para não empelotar.",
      "Cozinhe por 3 a 4 minutos mexendo, até o pirão ficar cremoso e soltar do fundo da panela; se engrossar demais, alivie com água quente.",
      "Prove o sal, finalize com cheiro-verde e sirva de colher, bem quente.",
    ],
  },
  "Virado paulista rápido": {
    panelas: 3, dificuldade: "media",
    temperos: [
      t("alho amassado", "3 dentes", "no feijão e na couve", true, "alho em pó, 1 colher de chá no total"),
      t("sal", "a gosto, pouco", "provando cada parte", true, "linguiça e feijão pronto já trazem sal"),
      t("louro", "1 folha", "no feijão enquanto apura", false, "pode omitir na versão rápida"),
      t("pimenta-do-reino", "1/2 colher de chá", "no ovo frito", false, "pimenta calabresa, uma pitada"),
    ],
    passos: [
      "Aqueça o feijão já cozido numa panela com alho frito e louro, amasse uma parte para engrossar e misture farinha de mandioca até virar um tutu firme.",
      "Numa frigideira, frite a linguiça em rodelas até dourar e reserve; na gordura dela, refogue a couve fatiada fina com alho por 2 minutos.",
      "Na terceira frigideira (ou na mesma, depois da couve), frite os ovos com a gema ainda mole, temperando com sal e pimenta.",
      "Se quiser a banana do virado completo, doure rodelas de banana na frigideira quente por 1 minuto de cada lado.",
      "Monte o prato com tutu de feijão, linguiça, couve, ovo frito por cima e banana ao lado; são três panelas porque cada parte tem seu ponto.",
    ],
  },
  "Moqueca sergipana de camarão": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("sal", "1 colher de chá", "nos camarões, 10 minutos antes", true, "prove o molho antes de reforçar"),
      t("colorau", "1 colher de chá", "no refogado dos legumes", false, "páprica defumada"),
      t("coentro picado", "2 colheres de sopa", "no fim, fogo desligado", true, "cheiro-verde sem coentro muda a assinatura"),
      t("limão", "suco de 1/2 unidade", "nos camarões junto com o sal", false, "vinagre branco, 1 colher de chá"),
    ],
    passos: [
      "Limpe os camarões tirando a tripinha, tempere com sal e limão e reserve por 10 minutos.",
      "Numa panela larga, refogue cebola, tomate e pimentão fatiados com colorau até virarem um molho ralo e perfumado.",
      "Despeje o leite de coco, deixe ferver de leve por 3 minutos para apurar o molho antes do camarão entrar.",
      "Junte os camarões e cozinhe só 3 a 4 minutos, até ficarem rosados e curvados em C; passou disso, endurecem.",
      "Desligue, jogue o coentro e sirva com o arroz cozido na segunda panela, se for acompanhar.",
    ],
  },
  "Chambari rápido": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("sal", "1 colher de chá e meia", "na carne, antes de selar", true, "o caldo concentra; prove no fim"),
      t("colorau", "1 colher de chá", "no refogado da cebola e do alho", false, "páprica defumada"),
      t("pimenta-do-reino", "1/2 colher de chá", "na carne junto com o sal", false, "pimenta calabresa, uma pitada"),
      t("cheiro-verde", "2 colheres de sopa", "no fim, por cima do caldo", false, "coentro picado"),
    ],
    passos: [
      "O chambari é o ossobuco do Tocantins: sele os pedaços de carne com osso numa panela de pressão bem quente, dos dois lados.",
      "Junte cebola, alho, tomate e colorau, cubra com água quente e cozinhe na pressão por uns 30 minutos, até a carne soltar do osso; na panela comum leva bem mais.",
      "Abra com cuidado depois de sair a pressão, prove o sal e apure o caldo destampado por 5 minutos se estiver ralo.",
      "Enquanto apura, cozinhe o arroz branco na segunda panela para acompanhar o caldo.",
      "Sirva a carne com o tutano do osso e bastante caldo sobre o arroz, com cheiro-verde por cima.",
    ],
  },
  "Espaguete alho e óleo": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de sopa", "na água da massa, que deve lembrar água do mar", true, "prove a massa antes de salgar o molho"),
      t("pimenta calabresa", "1/2 colher de chá", "no azeite quente, junto com o alho", false, "pimenta-do-reino moída na hora"),
      t("alho fatiado", "4 dentes", "no azeite morno, sem dourar demais", true, "alho amassado queima rápido; fatie fino"),
    ],
    passos: [
      "Ferva uma panela grande de água com sal e cozinhe o espaguete até ficar al dente, 1 minuto antes do tempo da embalagem; guarde uma xícara da água do cozimento.",
      "Enquanto a massa cozinha, aqueça o azeite numa frigideira larga em fogo baixo com o alho fatiado e a pimenta, até o alho ficar dourado claro e perfumar, sem escurecer.",
      "Passe o espaguete direto para a frigideira com uma pinça, levando junto um pouco da água da panela.",
      "Salteie por 1 a 2 minutos juntando a água reservada aos poucos, até o azeite virar um molho brilhante que gruda nos fios.",
      "Prove o sal, desligue e sirva na hora com parmesão ralado, se tiver; alho e óleo espera ninguém.",
    ],
  },
  "Macarrão ao molho de tomate e manjericão": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de sopa na água e a gosto no molho", "desde o começo", true, "o parmesão salga no fim; ajuste depois dele"),
      t("manjericão fresco", "10 folhas rasgadas", "no fim, com o fogo desligado", true, "orégano seco, 1 colher de chá, muda o perfume"),
      t("alho fatiado", "2 dentes", "no azeite, antes do molho", false, "alho em pó, 1/2 colher de chá"),
      t("açúcar", "uma pitada", "no molho, se o tomate estiver ácido", false, "uma cenoura ralada no refogado adoça naturalmente"),
    ],
    passos: [
      "Aqueça o azeite numa frigideira larga, doure o alho fatiado de leve e despeje o molho de tomate; cozinhe em fogo baixo por 10 minutos para perder a acidez crua.",
      "Enquanto o molho apura, ferva a água com sal na outra panela e cozinhe a massa até al dente, guardando uma xícara da água.",
      "Prove o molho: sal, uma pitada de açúcar se estiver ácido, e um fio de azeite cru para arredondar.",
      "Passe a massa para a frigideira do molho com um pouco da água reservada e salteie 1 minuto, até cada fio ficar coberto.",
      "Desligue, rasgue o manjericão por cima e sirva com parmesão, se quiser.",
    ],
  },
  "Penne com frango e tomate": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de sopa na água e 1/2 colher de chá no frango", "desde o começo", true, "prove o molho antes de reforçar"),
      t("páprica defumada", "1 colher de chá", "no frango, antes de dourar", false, "colorau, mesma quantidade"),
      t("orégano seco", "1 colher de chá", "no molho de tomate", false, "manjericão fresco no fim"),
      t("pimenta-do-reino", "1/2 colher de chá", "no frango junto com o sal", false, "pimenta calabresa, uma pitada"),
    ],
    passos: [
      "Corte o frango em cubos, tempere com sal, pimenta e páprica e doure numa frigideira larga com óleo por 6 a 8 minutos, até cozinhar por dentro sem rosado; reserve.",
      "Na mesma frigideira, refogue cebola e alho raspando o fundo, junte o tomate picado e o orégano e cozinhe 8 minutos até virar molho.",
      "Enquanto isso, cozinhe o penne em água com sal na outra panela até al dente e guarde uma xícara da água.",
      "Volte o frango ao molho, junte o penne escorrido e um pouco da água reservada e misture por 1 minuto em fogo baixo.",
      "Prove o sal e sirva com parmesão ralado por cima, se tiver.",
    ],
  },
  "Carbonara adaptada sem creme": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("pimenta-do-reino moída grossa", "1 colher de chá cheia", "metade nos ovos, metade no prato", true, "pimenta calabresa muda o prato; a do reino é a assinatura"),
      t("sal", "1 colher de sopa rasa na água", "só na água da massa", true, "bacon e parmesão já salgam o molho; não salgue os ovos"),
      t("queijo parmesão ralado fino", "1/2 xícara", "batido com as gemas antes da massa", true, "pecorino é o clássico; mussarela não emulsiona igual"),
    ],
    passos: [
      "Bata os ovos (ou só as gemas, para mais cremosidade) com o parmesão e a pimenta-do-reino numa tigela, até virar uma pasta espessa; nada de creme de leite.",
      "Frite o bacon em cubinhos numa frigideira larga, sem óleo, até dourar e soltar a gordura; desligue o fogo e deixe a frigideira amornar.",
      "Cozinhe a massa em água com pouco sal até al dente e guarde uma xícara bem cheia da água quente do cozimento.",
      "Passe a massa para a frigideira do bacon ainda quente, mas fora do fogo, e misture para envolver na gordura.",
      "Despeje a pasta de ovos mexendo sem parar e junte a água da massa aos poucos: o calor residual cozinha o ovo e forma o molho cremoso, sem virar omelete. Se a frigideira estiver quente demais, o ovo talha.",
      "Sirva na hora com mais pimenta-do-reino e parmesão por cima.",
    ],
  },
  "Macarrão com atum e limão": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de sopa na água", "na água da massa", true, "o atum de lata já é salgado; prove antes de mais"),
      t("limão", "raspas e suco de 1 unidade", "raspas no azeite, suco no fim", true, "vinagre branco, 1 colher de sopa, sem as raspas"),
      t("pimenta-do-reino", "1/2 colher de chá", "no fim, sobre a massa", false, "pimenta calabresa, uma pitada"),
      t("alho fatiado", "2 dentes", "no azeite morno", false, "alho em pó, 1/2 colher de chá"),
    ],
    passos: [
      "Cozinhe a massa em água com sal até al dente e guarde uma xícara da água do cozimento.",
      "Enquanto isso, aqueça o azeite numa frigideira larga em fogo baixo com o alho fatiado e as raspas de limão, só para perfumar.",
      "Junte o atum escorrido em lascas grandes e aqueça por 1 minuto, sem desmanchar demais nem fritar.",
      "Passe a massa para a frigideira com um pouco da água reservada e salteie 1 minuto, até o azeite envolver os fios.",
      "Desligue, esprema o suco de limão, jogue cheiro-verde e pimenta e prove o sal antes de servir.",
    ],
  },
  "Puttanesca de sardinha": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("pimenta calabresa", "1/2 colher de chá", "no azeite quente, com o alho", false, "pimenta-do-reino moída"),
      t("sal", "1 colher de sopa rasa na água", "na água da massa", true, "sardinha e molho já trazem sal; prove o molho"),
      t("orégano seco", "1 colher de chá", "no molho de tomate", false, "manjericão fresco no fim"),
      t("alho fatiado", "3 dentes", "no azeite, antes do molho", true, "alho amassado, cuidando para não queimar"),
    ],
    passos: [
      "Aqueça o azeite numa frigideira larga, doure o alho fatiado com a pimenta calabresa por 1 minuto, sem escurecer.",
      "Despeje o molho de tomate com o orégano e cozinhe em fogo baixo por 8 minutos, até apurar e perder o gosto cru.",
      "Enquanto o molho apura, cozinhe a massa em água com sal na outra panela até al dente, guardando uma xícara da água.",
      "Junte a sardinha escorrida ao molho em pedaços grandes e aqueça por 2 minutos; mexer demais desmancha o peixe.",
      "Passe a massa para a frigideira com um pouco da água reservada, salteie 1 minuto, prove o sal e sirva sem queijo, como manda o molho picante.",
    ],
  },
  "Macarrão cremoso de cogumelos": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de sopa na água e a gosto no molho", "desde o começo", true, "o parmesão salga no fim; ajuste depois"),
      t("pimenta-do-reino", "1/2 colher de chá", "nos cogumelos dourando", false, "noz-moscada ralada, uma pitada, combina com creme"),
      t("alho picado", "2 dentes", "depois que os cogumelos dourarem", true, "alho em pó, 1/2 colher de chá"),
      t("cheiro-verde ou salsinha", "2 colheres de sopa", "no fim", false, "cebolinha picada"),
    ],
    passos: [
      "Fatie os cogumelos e doure numa frigideira larga com manteiga bem quente, sem lotar e sem mexer nos primeiros 3 minutos; cogumelo amontoado solta água e cozinha em vez de dourar.",
      "Junte o alho picado, sal e pimenta e refogue mais 1 minuto, até perfumar.",
      "Enquanto isso, cozinhe a massa em água com sal na outra panela até al dente e guarde uma xícara da água.",
      "Despeje o creme de leite sobre os cogumelos, ferva de leve por 2 minutos e alivie com um pouco da água da massa se engrossar demais.",
      "Misture a massa ao molho na frigideira, prove o sal e finalize com parmesão e cheiro-verde.",
    ],
  },
  "Macarrão com abobrinha e limão": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de sopa na água e a gosto no legume", "desde o começo", true, "o parmesão ajuda no sal final"),
      t("limão", "raspas e suco de 1 unidade", "raspas no azeite, suco no fim", true, "vinagre de maçã, 1 colher de sopa"),
      t("pimenta-do-reino", "1/2 colher de chá", "no fim", false, "pimenta calabresa, uma pitada"),
      t("alho fatiado", "2 dentes", "no azeite morno", false, "alho em pó, 1/2 colher de chá"),
      t("manjericão ou cheiro-verde", "2 colheres de sopa picados", "no fim, fora do fogo", false, "orégano seco, 1/2 colher de chá"),
    ],
    passos: [
      "Corte a abobrinha (ou a abóbora que tiver, em cubinhos pequenos) e doure numa frigideira larga com azeite quente por 5 a 6 minutos, até as bordas caramelizarem.",
      "Junte o alho fatiado e as raspas de limão no último minuto, só para perfumar sem queimar.",
      "Enquanto o legume doura, cozinhe a massa em água com sal na outra panela até al dente, guardando uma xícara da água.",
      "Passe a massa para a frigideira com um pouco da água reservada e salteie 1 minuto, até formar um molhinho leve de azeite.",
      "Desligue, esprema o limão, tempere com pimenta, prove o sal e sirva com parmesão, se quiser.",
    ],
  },
  "Macarrão à bolonhesa rápida": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de sopa na água e 1 colher de chá no molho", "desde o começo", true, "prove o molho apurado antes de reforçar"),
      t("louro", "1 folha", "no molho enquanto apura", false, "orégano seco, 1 colher de chá"),
      t("pimenta-do-reino", "1/2 colher de chá", "na carne dourando", false, "pimenta calabresa, uma pitada"),
      t("açúcar", "uma pitada", "no molho, se o tomate estiver ácido", false, "a cenoura do refogado já adoça"),
    ],
    passos: [
      "Doure a carne moída numa panela larga bem quente, sem mexer nos primeiros minutos, até perder a água e pegar cor; carne cinzenta e fervida não tem o mesmo sabor.",
      "Junte cebola, cenoura ralada e alho picados e refogue 4 minutos na gordura da carne.",
      "Despeje o molho de tomate, junte o louro, sal e pimenta e apure em fogo baixo por 12 a 15 minutos, mexendo de vez em quando.",
      "Enquanto o molho apura, cozinhe a massa em água com sal na outra panela até al dente e guarde uma xícara da água.",
      "Misture a massa ao molho com um pouco da água reservada, prove o sal e sirva com parmesão por cima.",
    ],
  },
  "Yakisoba de frango": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("shoyu", "4 colheres de sopa", "no fim, sobre o macarrão e os legumes", true, "shoyu light pede um fio a mais"),
      t("gengibre ralado", "1 colher de chá", "no óleo quente, antes do frango", false, "gengibre em pó, 1/2 colher de chá"),
      t("óleo de gergelim", "1 colher de chá", "desligado o fogo, para perfumar", false, "pode omitir; o shoyu já dá o tom"),
      t("sal", "pouco, a gosto", "só se o shoyu não der conta", false, "prove o macarrão já temperado antes"),
    ],
    passos: [
      "Cozinhe o macarrão em água fervente até ficar macio mas ainda firme, escorra e misture um fio de óleo para não grudar.",
      "Numa frigideira larga ou wok bem quente, sele as tiras de frango com gengibre por 5 a 6 minutos, até cozinharem por dentro; reserve.",
      "Na mesma frigideira, salteie a cenoura em tiras e a couve fatiada por 3 minutos, mantendo os legumes crocantes.",
      "Volte o frango e o macarrão à frigideira, despeje o shoyu pelas bordas quentes e misture com pinça por 2 minutos, até tudo ficar brilhante e tingido.",
      "Desligue, pingue óleo de gergelim se tiver, prove o sal e sirva na hora; yakisoba parado vira uma massa só.",
    ],
  },
  "Missoshiro adaptado de legumes": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("shoyu", "2 colheres de sopa", "no caldo, provando", true, "se tiver missô em casa, 1 colher de sopa dissolvida no fim é o original"),
      t("gengibre ralado", "1 colher de chá", "na água fervente do caldo", false, "gengibre em pó, 1/2 colher de chá"),
      t("cebolinha picada", "2 colheres de sopa", "na tigela, ao servir", true, "cheiro-verde completo"),
      t("sal", "pouco, a gosto", "só depois do shoyu", false, "o shoyu costuma dar conta"),
    ],
    passos: [
      "Sem missô, esta é uma sopinha adaptada no espírito do missoshiro: ferva 800 ml de água com gengibre e a cebola fatiada por 5 minutos.",
      "Junte a cenoura em rodelas finas e cozinhe por 5 minutos, até ficar macia.",
      "Acrescente os cogumelos fatiados e cozinhe mais 3 minutos, sem ferver forte demais.",
      "Desligue o fogo, tempere com shoyu provando aos poucos e acerte o sal só se precisar.",
      "Sirva em tigelas com cebolinha por cima, bem quente, como entrada ou acompanhamento leve.",
    ],
  },
  "Arroz frito japonês com ovo": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("shoyu", "3 colheres de sopa", "pelas bordas da frigideira quente, no fim", true, "shoyu light, um fio a mais"),
      t("óleo de gergelim", "1 colher de chá", "desligado o fogo", false, "pode omitir sem perder o prato"),
      t("sal", "pouco, a gosto", "nos ovos batidos", false, "o shoyu finaliza o sal do arroz"),
      t("cebolinha picada", "2 colheres de sopa", "no fim", false, "cheiro-verde completo"),
    ],
    passos: [
      "Use arroz cozido frio, de preferência do dia anterior: arroz quente e úmido empapa na frigideira em vez de fritar.",
      "Aqueça uma frigideira larga com óleo, despeje os ovos batidos com uma pitada de sal e mexa rápido até formarem pedaços macios; reserve no canto ou num prato.",
      "Na mesma frigideira quente, frite a cenoura em cubinhos e a ervilha por 3 minutos.",
      "Junte o arroz frio soltando os grãos com a espátula e frite por 4 minutos, sem mexer o tempo todo, para alguns grãos tostarem.",
      "Volte os ovos, despeje o shoyu pelas bordas quentes da frigideira, misture, desligue e finalize com cebolinha.",
    ],
  },
  "Salmão de frigideira com shoyu e limão": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("shoyu", "3 colheres de sopa", "na marinada curta e no molho da frigideira", true, "shoyu light, um fio a mais"),
      t("limão", "suco de 1/2 unidade", "no molho, fora do fogo", true, "vinagre de arroz, 1 colher de sopa"),
      t("alho picado", "1 dente", "no molho de shoyu", false, "alho em pó, 1/4 de colher de chá"),
      t("mel ou açúcar", "1 colher de chá", "no molho, para equilibrar o sal", false, "pode omitir para um molho mais seco"),
    ],
    passos: [
      "Seque bem os filés de peixe com papel-toalha e tempere com um fio de shoyu; pele seca é o que fica crocante.",
      "Cozinhe o arroz branco na panela enquanto prepara o peixe, para servir junto.",
      "Aqueça uma frigideira com um fio de óleo até quase fumegar e deite o peixe com a pele para baixo, apertando leve por 10 segundos para não encolher.",
      "Deixe 5 a 6 minutos sem mexer, até a pele soltar sozinha e a carne ficar opaca até quase o topo; vire e sele o outro lado por só 1 minuto. Peixe passado seca rápido.",
      "Retire o peixe, despeje na frigideira o shoyu com alho, mel e limão, ferva 30 segundos raspando o fundo e regue os filés sobre o arroz.",
    ],
  },
  "Tacos rápidos de carne moída": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("cominho", "1 colher de chá", "na carne dourando", true, "páprica defumada muda o sotaque, mas funciona"),
      t("páprica defumada", "1 colher de chá", "junto com o cominho", false, "colorau, mesma quantidade"),
      t("sal", "1 colher de chá rasa", "na carne, provando no fim", true, "o queijo ajuda no sal da montagem"),
      t("pimenta calabresa", "1/2 colher de chá", "na carne, para quem gosta", false, "molho de pimenta na mesa, cada um põe o seu"),
    ],
    passos: [
      "Doure a carne moída numa frigideira larga bem quente, quebrando os pedaços, até perder a água e pegar cor nas bordas.",
      "Tempere com cominho, páprica, sal e pimenta e frite mais 2 minutos para os temperos acordarem na gordura.",
      "Enquanto a carne termina, pique tomate e alface e rale o queijo; taco se monta com tudo à mão.",
      "Aqueça as tapiocas (ou tortilhas) uma a uma na frigideira seca e quente, 30 segundos de cada lado, até ficarem flexíveis sem rachar.",
      "Monte cada taco com carne quente, queijo por cima para derreter, tomate e alface; dobre e coma com a mão, na hora.",
    ],
  },
  "Quesadilla de frango": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("cominho", "1/2 colher de chá", "no frango desfiado ou em tiras", false, "páprica defumada, mesma quantidade"),
      t("sal", "1/2 colher de chá", "no frango, provando", true, "o queijo mussarela já salga a montagem"),
      t("pimenta calabresa", "uma pitada", "no recheio", false, "molho de pimenta ao servir"),
      t("orégano seco", "1/2 colher de chá", "no refogado do pimentão e da cebola", false, "cheiro-verde picado no fim"),
    ],
    passos: [
      "Cozinhe ou grelhe o frango até não restar rosado, desfie ou corte em tiras e tempere com sal, cominho e pimenta.",
      "Na mesma frigideira, refogue pimentão e cebola fatiados com orégano por 4 minutos, até murcharem, e misture ao frango.",
      "Limpe a frigideira, aqueça em fogo médio e deite uma tapioca ou tortilha; espalhe queijo ralado numa metade, o recheio de frango por cima e mais um pouco de queijo.",
      "Dobre ao meio e doure por 2 minutos de cada lado, apertando leve, até o queijo derreter e a massa ficar crocante nas bordas.",
      "Corte em triângulos e sirva na hora, enquanto o queijo ainda puxa.",
    ],
  },
  "Guacamole com torradas": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1/2 colher de chá", "amassando junto com o abacate", true, "prove no fim: tomate solta água e dilui o sal"),
      t("limão", "suco de 1 unidade", "logo ao amassar, para não escurecer", true, "vinagre branco, 1 colher de sopa, sabor mais áspero"),
      t("coentro picado", "2 colheres de sopa", "misturado no fim", false, "cheiro-verde sem coentro, para quem não gosta"),
      t("pimenta dedo-de-moça", "1/2 unidade sem sementes", "picada bem fina, no fim", false, "pimenta calabresa, uma pitada"),
    ],
    passos: [
      "Escolha abacates maduros que cedam leve ao apertar; abacate duro não vira guacamole, vira salada triste.",
      "Numa tigela (o recipiente de preparo desta receita), amasse a polpa com um garfo deixando pedaços, sem virar purê liso.",
      "Misture na hora o suco de limão e o sal, que temperam e seguram a cor verde.",
      "Junte tomate e cebola picados bem miúdos, escorrendo o excesso de água do tomate, e o coentro e a pimenta se for usar.",
      "Prove, ajuste sal e limão e sirva com torradas de pão douradas na frigideira ou torradeira; guacamole escurece com o tempo, faça perto de comer.",
    ],
  },
  "Chili rápido de feijão e carne": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("cominho", "1 colher de chá cheia", "na carne dourando", true, "páprica defumada sozinha fica mais doce"),
      t("páprica defumada", "1 colher de chá", "junto com o cominho", false, "colorau, mesma quantidade"),
      t("pimenta calabresa", "1/2 colher de chá", "no molho, ajustando ao gosto", false, "molho de pimenta na mesa"),
      t("sal", "1 colher de chá rasa", "provando depois de apurar", true, "o feijão pronto já traz sal; cuidado"),
    ],
    passos: [
      "Doure a carne moída numa panela larga bem quente, quebrando os pedaços, até pegar cor e perder a água.",
      "Junte cebola e pimentão picados, cominho, páprica e pimenta e refogue 4 minutos na gordura da carne.",
      "Despeje o molho de tomate e o feijão cozido com um pouco do caldo, mexa e apure em fogo baixo por 12 a 15 minutos, até engrossar.",
      "Amasse uma parte do feijão contra a lateral da panela se quiser o chili mais encorpado.",
      "Prove o sal e a pimenta só no fim, porque o molho concentra; sirva de colher, com arroz ou pão para acompanhar.",
    ],
  },
  "Esfiha aberta rápida de carne": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("sal", "1 colher de chá na massa e a gosto no recheio", "desde o começo", true, "prove o recheio cru temperado antes de montar"),
      t("limão", "suco de 1 unidade", "no recheio cru, para dar o azedinho", true, "vinagre branco, 1 colher de sopa"),
      t("cominho", "1/2 colher de chá", "no recheio", false, "pimenta síria, se tiver, é a clássica"),
      t("hortelã ou cheiro-verde", "2 colheres de sopa picados", "no recheio", false, "salsinha picada"),
    ],
    passos: [
      "Misture farinha, sal, um fio de óleo e água morna aos poucos numa tigela, sove por 5 minutos até a massa ficar lisa e deixe descansar tampada por 20 minutos.",
      "Enquanto a massa descansa, misture a carne moída crua com tomate e cebola picados bem miúdos, limão, cominho, sal e hortelã; o recheio da esfiha vai cru ao forno.",
      "Divida a massa em bolinhas, abra cada uma em disco fino com as mãos ou rolo, deixando a borda um pouco mais grossa.",
      "Espalhe o recheio cru em camada fina sobre cada disco, sem chegar à borda, e acomode numa assadeira untada.",
      "Asse em forno bem quente (240 °C) por 12 a 15 minutos, até a borda dourar e a carne cozinhar por completo, sem rosado; sirva com limão para espremer.",
    ],
  },
  "Homus de grão-de-bico": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("limão", "suco de 1 unidade", "batendo junto com o grão-de-bico", true, "vinagre branco, 1 colher de sopa, mais áspero"),
      t("alho", "1 dente pequeno", "cru, batido na pasta", true, "alho assado fica mais suave; alho em pó, 1/4 de colher de chá"),
      t("sal", "1/2 colher de chá", "provando a pasta pronta", true, "o grão-de-bico de lata já vem salgado"),
      t("páprica defumada", "1/2 colher de chá", "polvilhada por cima ao servir", false, "cominho moído, uma pitada"),
    ],
    passos: [
      "Escorra o grão-de-bico cozido guardando um copo do líquido do cozimento ou da lata; ele é o segredo da cremosidade.",
      "Bata o grão-de-bico no liquidificador ou processador com limão, alho, sal e um fio generoso de azeite, parando para raspar as laterais.",
      "Junte o líquido reservado aos poucos, batendo, até a pasta ficar lisa e cair da colher em fita; homus duro pede mais líquido, não mais azeite.",
      "Prove sal e limão: homus bom é azedinho e bem temperado, porque o pão que acompanha é neutro.",
      "Espalhe num prato fundo fazendo um sulco com a colher, regue com azeite, polvilhe páprica e sirva com pão torrado ou sírio.",
    ],
  },
  "Tabule de cuscuz": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("limão", "suco de 1 unidade", "no molho que hidrata e tempera", true, "vinagre branco, 2 colheres de sopa"),
      t("azeite", "3 colheres de sopa", "misturado ao cuscuz já soltinho", true, "óleo neutro perde o perfume; prefira azeite"),
      t("sal", "1/2 colher de chá", "provando depois de gelar um pouco", true, "o tomate solta água e pede ajuste no fim"),
      t("hortelã ou cheiro-verde", "3 colheres de sopa picados", "misturado no fim", true, "salsinha é a erva clássica do tabule"),
    ],
    passos: [
      "Hidrate o flocão de cuscuz com água quente e uma pitada de sal por 5 minutos, tampado, e solte com garfo; aqui ele substitui o trigo do tabule.",
      "Pique tomate e pepino em cubinhos pequenos, tirando as sementes do tomate para a salada não aguarem.",
      "Numa tigela grande, misture o cuscuz soltinho com os legumes picados e bastante cheiro-verde ou hortelã.",
      "Tempere com limão, azeite e sal, misture e deixe descansar 10 minutos para os sabores se encontrarem.",
      "Prove de novo antes de servir: tabule pede acidez viva e erva em quantidade, não só enfeite.",
    ],
  },
  "Frango com arroz de lentilha": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá e meia", "no frango e no arroz de lentilha", true, "prove o caldo antes de tampar"),
      t("cominho", "1/2 colher de chá", "no refogado da cebola", false, "páprica defumada"),
      t("canela em pó", "uma pitada", "no arroz de lentilha, toque árabe", false, "pode omitir sem perder o prato"),
      t("cebola dourada", "1 unidade em fatias", "frita à parte e jogada por cima", false, "cebola crua picada perde o adocicado"),
    ],
    passos: [
      "Tempere o frango com sal e doure numa panela larga; cubra com água quente e cozinhe tampado por 18 minutos, até cozinhar junto ao osso. Reserve o caldo.",
      "Na segunda panela, refogue cebola e alho com cominho, junte a lentilha lavada e o arroz e frite por 2 minutos.",
      "Despeje o caldo quente do frango (umas 3 xícaras), prove o sal, tampe e cozinhe em fogo baixo por 15 minutos, até arroz e lentilha ficarem macios.",
      "Enquanto isso, doure fatias de cebola numa frigideira com óleo até ficarem bem douradas e adocicadas, quase caramelizadas.",
      "Sirva o arroz de lentilha soltinho com o frango por cima e a cebola dourada espalhada; é o espírito do mujadara com frango.",
    ],
  },
  "Frango ao curry rápido": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("curry em pó", "1 colher de sopa", "frito no óleo com a cebola, antes do leite de coco", true, "cúrcuma com cominho e coentro em pó imita parte do caminho"),
      t("sal", "1 colher de chá", "no frango, provando o molho no fim", true, "o leite de coco adoça; o sal equilibra"),
      t("gengibre ralado", "1 colher de chá", "no refogado", false, "gengibre em pó, 1/2 colher de chá"),
      t("coentro picado", "2 colheres de sopa", "no fim", false, "cheiro-verde sem coentro"),
    ],
    passos: [
      "Corte o frango em cubos, tempere com sal e doure numa panela larga com óleo por 6 minutos; reserve.",
      "Na mesma panela, refogue a cebola até murchar, junte gengibre e o curry em pó e frite por 1 minuto, até o perfume subir; curry cru no molho fica áspero.",
      "Junte o tomate picado e cozinhe até desmanchar, depois despeje o leite de coco e deixe ferver de leve.",
      "Volte o frango ao molho e cozinhe em fogo baixo por 10 minutos, até cozinhar por dentro e o molho encorpar.",
      "Enquanto apura, cozinhe o arroz branco na segunda panela; sirva o curry sobre o arroz com coentro por cima.",
    ],
  },
  "Lentilha temperada com arroz": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("curry em pó", "1 colher de chá cheia", "frito com a cebola e o alho", true, "cúrcuma e cominho, 1/2 colher de chá de cada"),
      t("sal", "1 colher de chá", "na lentilha, provando no fim", true, "prove depois de apurar, o caldo concentra"),
      t("cominho", "1/2 colher de chá", "junto com o curry", false, "páprica defumada"),
      t("limão", "suco de 1/2 unidade", "no fim, para acordar o prato", false, "vinagre branco, 1 colher de chá"),
    ],
    passos: [
      "Refogue cebola e alho picados no óleo, junte curry e cominho e frite por 1 minuto até perfumar.",
      "Acrescente a lentilha lavada, o tomate picado e água quente até cobrir por dois dedos; cozinhe em fogo baixo por 18 a 20 minutos, até a lentilha desmanchar nas bordas.",
      "Enquanto a lentilha cozinha, prepare o arroz branco na segunda panela.",
      "Amasse uma parte da lentilha contra a lateral para o caldo ficar cremoso, prove o sal e pingue limão.",
      "Sirva a lentilha bem temperada sobre o arroz soltinho, como um dal simples do dia a dia.",
    ],
  },
  "Grão-de-bico ao curry": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("curry em pó", "1 colher de sopa rasa", "frito com a cebola antes do molho", true, "cúrcuma, cominho e coentro em pó misturados"),
      t("sal", "1 colher de chá rasa", "provando o molho apurado", true, "grão-de-bico de lata já vem salgado"),
      t("gengibre ralado", "1 colher de chá", "no refogado", false, "gengibre em pó, 1/2 colher de chá"),
      t("coentro picado", "2 colheres de sopa", "no fim", false, "cheiro-verde sem coentro"),
      t("cominho moído", "1/2 colher de chá", "junto com o curry no refogado", false, "páprica defumada"),
    ],
    passos: [
      "Refogue a cebola picada no óleo até dourar nas bordas, junte gengibre e curry e frite por 1 minuto.",
      "Despeje o molho de tomate e cozinhe por 5 minutos, até perder o gosto cru e escurecer um pouco.",
      "Junte o grão-de-bico cozido escorrido e o leite de coco, misture e apure em fogo baixo por 8 a 10 minutos.",
      "Amasse alguns grãos contra a lateral da panela para o molho ficar cremoso sem farinha.",
      "Enquanto apura, cozinhe o arroz na segunda panela; prove o sal, finalize com coentro e sirva sobre o arroz.",
    ],
  },
  "Ovos ao curry com tomate": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("curry em pó", "1 colher de chá cheia", "frito com a cebola antes do molho", true, "cúrcuma e cominho, 1/2 colher de chá de cada"),
      t("sal", "1/2 colher de chá", "no molho, provando antes dos ovos", true, "os ovos pegam o sal do molho"),
      t("pimenta calabresa", "uma pitada", "no molho", false, "pimenta-do-reino moída"),
      t("cheiro-verde ou coentro", "2 colheres de sopa", "no fim, por cima dos ovos", false, "cebolinha picada"),
    ],
    passos: [
      "Cozinhe os ovos por 8 minutos em água fervente, resfrie em água fria, descasque e reserve inteiros ou cortados ao meio.",
      "Numa frigideira larga, refogue a cebola no óleo, junte o curry e frite por 1 minuto até perfumar.",
      "Despeje o molho de tomate, tempere com sal e pimenta e apure por 6 a 8 minutos, até encorpar.",
      "Acomode os ovos cozidos no molho, tampe e aqueça em fogo baixo por 3 minutos, regando os ovos com o molho para pegarem cor e gosto.",
      "Enquanto isso, cozinhe o arroz na segunda panela; sirva os ovos com bastante molho sobre o arroz e cheiro-verde por cima.",
    ],
  },
  "Pad thai adaptado de frango": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("shoyu", "3 colheres de sopa", "no molho que envolve o macarrão", true, "molho de peixe é o clássico; shoyu é a adaptação"),
      t("açúcar mascavo ou comum", "1 colher de sopa", "no molho, para o agridoce", true, "mel, 2 colheres de chá"),
      t("limão", "suco de 1 unidade", "metade no molho, metade ao servir", true, "vinagre de arroz, 1 colher de sopa"),
      t("pimenta calabresa", "1/2 colher de chá", "no molho ou na mesa", false, "molho de pimenta ao servir"),
    ],
    passos: [
      "Misture shoyu, açúcar e metade do limão numa tigelinha e reserve; pad thai se faz rápido, o molho precisa estar pronto.",
      "Cozinhe o macarrão em água fervente até ficar macio mas ainda firme, escorra e reserve com um fio de óleo.",
      "Numa frigideira larga bem quente, sele as tiras de frango por 5 a 6 minutos, até cozinharem por dentro; empurre para o canto e mexa os ovos batidos até formarem pedaços macios.",
      "Junte o macarrão e o molho reservado e salteie por 2 minutos com pinça, até os fios absorverem o molho e ficarem brilhantes.",
      "Desligue, misture o amendoim torrado picado, esprema o resto do limão e sirva na hora com mais amendoim por cima.",
    ],
  },
  "Curry verde rápido de camarão": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("curry em pó ou pasta de curry verde", "1 colher de sopa", "frito no óleo antes do leite de coco", true, "curry comum com coentro picado chega perto da cor"),
      t("sal", "1/2 colher de chá", "provando o molho antes do camarão", true, "shoyu, 1 colher de sopa, também salga e perfuma"),
      t("limão", "suco de 1/2 unidade", "no fim, fora do fogo", true, "vinagre de arroz, 1 colher de chá"),
      t("coentro picado", "2 colheres de sopa", "no fim", false, "manjericão fresco, se tiver, é o clássico tailandês"),
    ],
    passos: [
      "Limpe os camarões tirando a tripinha e reserve na geladeira enquanto faz o molho; camarão entra por último.",
      "Aqueça óleo numa panela, frite o curry por 1 minuto até perfumar e despeje o leite de coco, mexendo para dissolver.",
      "Junte o pimentão em tiras e cozinhe no molho por 4 minutos, até ficar macio mas ainda verde.",
      "Acrescente os camarões e cozinhe só 3 a 4 minutos, até ficarem rosados e curvados em C; desligue antes de endurecerem.",
      "Enquanto isso, cozinhe o arroz na segunda panela; finalize o curry com limão e coentro e sirva sobre o arroz.",
    ],
  },
  "Arroz frito tailandês com abacaxi": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("shoyu", "3 colheres de sopa", "pelas bordas da frigideira quente", true, "shoyu light, um fio a mais"),
      t("curry em pó", "1 colher de chá", "no óleo, antes do arroz", false, "cúrcuma dá a cor dourada sem o perfume do curry"),
      t("sal", "pouco, a gosto", "nos ovos batidos", false, "o shoyu finaliza o sal"),
      t("cebolinha picada", "2 colheres de sopa", "no fim", false, "coentro picado"),
    ],
    passos: [
      "Use arroz cozido frio; se tiver abacaxi, corte em cubinhos e escorra bem para não aguar a frigideira (a castanha da lista entra no lugar do crocante).",
      "Numa frigideira larga bem quente com óleo, mexa os ovos batidos até formarem pedaços macios e reserve no canto.",
      "Frite a cenoura em cubinhos por 3 minutos, junte o curry no óleo e misture até perfumar.",
      "Acrescente o arroz frio soltando os grãos e frite por 4 minutos, deixando alguns grãos tostarem sem mexer o tempo todo.",
      "Despeje o shoyu pelas bordas quentes, misture os ovos e a castanha picada, prove o sal e finalize com cebolinha.",
    ],
  },
  "Salada de pepino e amendoim": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("limão", "suco de 1 unidade", "no molho da salada", true, "vinagre de arroz, 2 colheres de sopa"),
      t("açúcar", "1 colher de chá", "dissolvido no molho, para equilibrar", false, "mel, 1 colher de chá"),
      t("sal", "1/2 colher de chá", "no molho, provando", true, "shoyu, 1 colher de chá, muda a cor mas tempera"),
      t("pimenta calabresa", "uma pitada", "no molho", false, "pimenta fresca picada sem sementes"),
    ],
    passos: [
      "Fatie o pepino em rodelas finas ou meia-lua, salpique uma pitada de sal e deixe descansar 10 minutos numa peneira; isso tira água e mantém a crocância.",
      "Enquanto isso, rale a cenoura e pique o cheiro-verde ou coentro.",
      "Numa tigela, dissolva açúcar e sal no suco de limão até não sentir grãos, e junte a pimenta.",
      "Aperte o pepino com as mãos para escorrer, misture com cenoura e ervas e regue com o molho.",
      "Espalhe o amendoim torrado picado por cima só ao servir, para continuar crocante, e coma gelada ou em temperatura ambiente.",
    ],
  },
  "Frango xadrez rápido": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("shoyu", "4 colheres de sopa", "no molho que envolve o frango e os legumes", true, "shoyu light, um fio a mais"),
      t("gengibre ralado", "1 colher de chá", "no óleo quente, antes do frango", false, "gengibre em pó, 1/2 colher de chá"),
      t("amido de milho", "1 colher de chá dissolvida em água fria", "no fim, para dar brilho ao molho", false, "sem amido o molho fica ralo, mas funciona"),
      t("sal", "pouco, a gosto", "só depois do shoyu", false, "prove o molho pronto antes"),
    ],
    passos: [
      "Corte o frango em cubos, tempere com um fio de shoyu e sele numa frigideira larga bem quente por 6 a 8 minutos, até cozinhar por dentro; reserve.",
      "Na mesma frigideira, salteie pimentão e cebola em cubos grandes por 3 minutos, mantendo a crocância e a cor.",
      "Volte o frango, despeje o shoyu misturado com um pouco de água e o amido dissolvido e mexa por 1 a 2 minutos, até o molho engrossar e ficar brilhante.",
      "Misture o amendoim torrado no fim, só para aquecer sem perder a crocância.",
      "Enquanto isso, cozinhe o arroz branco na segunda panela e sirva o frango xadrez por cima, com bastante molho.",
    ],
  },
  "Arroz chop suey de legumes": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("shoyu", "3 colheres de sopa", "pelas bordas da frigideira quente", true, "shoyu light, um fio a mais"),
      t("óleo de gergelim", "1 colher de chá", "desligado o fogo", false, "pode omitir sem perder o prato"),
      t("sal", "pouco, a gosto", "nos ovos batidos", false, "o shoyu finaliza o sal do arroz"),
      t("cebolinha picada", "2 colheres de sopa", "no fim", false, "cheiro-verde completo"),
    ],
    passos: [
      "Use arroz cozido frio, soltando os grãos com um garfo antes de ir à frigideira.",
      "Numa frigideira larga bem quente com óleo, mexa os ovos batidos até formarem pedaços macios e empurre para o canto.",
      "Frite cenoura em cubinhos e ervilha por 3 minutos, até a cenoura ficar macia mas ainda firme.",
      "Junte o arroz frio e frite por 4 minutos, espalhando na frigideira e mexendo de vez em quando para tostar alguns grãos.",
      "Despeje o shoyu pelas bordas quentes, misture os ovos, desligue, pingue óleo de gergelim e finalize com cebolinha.",
    ],
  },
  "Macarrão chinês de carne e couve": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("shoyu", "4 colheres de sopa", "no fim, sobre o macarrão e a carne", true, "shoyu light, um fio a mais"),
      t("gengibre ralado", "1 colher de chá", "no óleo quente, antes da carne", false, "gengibre em pó, 1/2 colher de chá"),
      t("alho picado", "2 dentes", "junto com a couve", false, "alho em pó, 1/2 colher de chá"),
      t("sal", "pouco, a gosto", "só depois do shoyu", false, "prove o macarrão temperado antes"),
    ],
    passos: [
      "Cozinhe o macarrão em água fervente até ficar macio mas firme, escorra e misture um fio de óleo.",
      "Numa frigideira larga bem quente, sele as tiras de carne com gengibre por 4 a 5 minutos, sem lotar a frigideira, até dourarem e cozinharem por dentro.",
      "Junte a cenoura em tiras e a couve fatiada com o alho e salteie por 3 minutos, até a couve murchar mantendo o verde.",
      "Acrescente o macarrão e o shoyu pelas bordas quentes e misture com pinça por 2 minutos, até tudo ficar tingido e brilhante.",
      "Prove o sal, desligue e sirva na hora, com pimenta calabresa à parte para quem quiser.",
    ],
  },
  "Omelete chinês de cebolinha": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("shoyu", "1 colher de sopa", "batido nos ovos e um fio por cima ao servir", true, "sal, 1/4 de colher de chá, perde o perfume"),
      t("cebolinha picada", "3 colheres de sopa", "batida nos ovos", true, "cheiro-verde completo picado"),
      t("óleo de gergelim", "1/2 colher de chá", "nos ovos batidos", false, "pode omitir sem perder o prato"),
      t("sal", "uma pitada", "nos ovos, se o shoyu não der conta", false, "prove um pedaço antes de reforçar"),
    ],
    passos: [
      "Bata os ovos com shoyu, óleo de gergelim e bastante cebolinha picada, só até misturar as claras e gemas sem espumar demais.",
      "Aqueça uma frigideira antiaderente com um fio de óleo em fogo médio e despeje os ovos.",
      "Mexa devagar com espátula trazendo as bordas para o centro, até a omelete ficar quase firme mas ainda úmida por cima; ovo passado fica borrachudo.",
      "Dobre ou enrole a omelete e deslize para o prato sobre o arroz cozido aquecido na segunda panela ou no micro-ondas.",
      "Pingue um fio de shoyu por cima e sirva na hora, com mais cebolinha.",
    ],
  },
  "Bibimbap rápido de carne moída": {
    panelas: 3, dificuldade: "media",
    temperos: [
      t("shoyu", "3 colheres de sopa", "na carne moída dourando", true, "shoyu light, um fio a mais"),
      t("óleo de gergelim", "1 colher de chá", "no arroz pronto e nos legumes", false, "pode omitir; perde o perfume coreano"),
      t("alho picado", "2 dentes", "na carne e no espinafre", true, "alho em pó, 1/2 colher de chá"),
      t("pimenta calabresa ou molho picante", "a gosto", "na tigela, ao montar", false, "pimenta-do-reino moída"),
      t("sal", "pouco, a gosto", "nos legumes salteados", false, "o shoyu da carne tempera o conjunto"),
    ],
    passos: [
      "Cozinhe o arroz branco numa panela e mantenha quente; bibimbap se monta com arroz fumegante na tigela.",
      "Numa frigideira larga, doure a carne moída com alho até pegar cor, tempere com shoyu e reserve quente.",
      "Na mesma frigideira, salteie a cenoura em tiras por 3 minutos e depois o espinafre com alho por 1 minuto, só até murchar; tempere cada um com uma pitada de sal e óleo de gergelim.",
      "Na terceira frigideira (ou na mesma, por último), frite os ovos com a gema ainda mole.",
      "Monte as tigelas: arroz no fundo, carne e legumes em montinhos separados por cima, ovo frito no centro; misture tudo na hora de comer, com o molho picante.",
    ],
  },
  "Frango coreano apimentado": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("shoyu", "3 colheres de sopa", "no molho que envolve o frango", true, "shoyu light, um fio a mais"),
      t("pimenta calabresa", "1 colher de chá", "no molho, ajustando ao gosto", true, "molho de pimenta, 1 colher de sopa, é a adaptação fácil"),
      t("açúcar ou mel", "1 colher de sopa", "no molho, para o agridoce picante", true, "açúcar mascavo dá cor mais bonita"),
      t("alho picado", "3 dentes", "no molho e no frango", true, "alho em pó, 1 colher de chá"),
      t("cebolinha picada", "2 colheres de sopa", "no fim", false, "cheiro-verde completo"),
    ],
    passos: [
      "Corte o frango em cubos, tempere com um fio de shoyu e alho e sele numa frigideira larga bem quente por 6 a 8 minutos, até dourar e cozinhar por dentro.",
      "Enquanto o frango doura, misture numa tigelinha o shoyu restante, açúcar ou mel, pimenta calabresa e um pouco de água.",
      "Despeje o molho sobre o frango na frigideira quente e mexa por 2 a 3 minutos, até reduzir e virar um glacê brilhante que gruda nos pedaços.",
      "Enquanto isso, cozinhe o arroz branco na segunda panela para acompanhar o molho picante.",
      "Sirva o frango glaceado sobre o arroz com cebolinha por cima; o equilíbrio é doce, salgado e picante ao mesmo tempo.",
    ],
  },
  "Panqueca coreana de legumes": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1/2 colher de chá", "na massa", true, "o molho de shoyu completa o sal ao comer"),
      t("shoyu", "2 colheres de sopa", "no molhinho de acompanhar, com um fio de vinagre", true, "shoyu light, sem ajuste"),
      t("cebolinha picada", "2 colheres de sopa", "na massa e no molho", false, "cheiro-verde completo"),
      t("pimenta calabresa", "uma pitada", "no molho de acompanhar", false, "pimenta-do-reino moída"),
    ],
    passos: [
      "Numa tigela, misture farinha, sal, o ovo e água gelada aos poucos até virar uma massa de panqueca rala, que escorre da colher.",
      "Junte a cenoura ralada e a couve fatiada bem fina à massa; legume demais para pouca massa é o espírito da panqueca coreana.",
      "Aqueça uma frigideira antiaderente com óleo em fogo médio-alto e despeje a massa espalhando fina, apertando leve com a espátula.",
      "Doure por 3 a 4 minutos de cada lado, até as bordas ficarem crocantes e o centro cozido; vire com cuidado, usando um prato se precisar.",
      "Corte em quadrados e sirva com o molhinho de shoyu, vinagre e cebolinha para mergulhar cada pedaço.",
    ],
  },
  "Arroz coreano com atum e ovo": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("shoyu", "2 colheres de sopa", "sobre o arroz quente, ao montar", true, "shoyu light, um fio a mais"),
      t("óleo de gergelim", "1 colher de chá", "sobre o arroz, para perfumar", false, "pode omitir sem perder o prato"),
      t("cebolinha picada", "2 colheres de sopa", "por cima, ao servir", false, "cheiro-verde completo"),
      t("pimenta calabresa", "uma pitada", "no atum, para quem gosta", false, "pimenta-do-reino moída"),
    ],
    passos: [
      "Aqueça bem o arroz cozido, soltando os grãos; este prato é de montagem rápida, o arroz precisa estar fumegante.",
      "Numa frigideira antiaderente com um fio de óleo, frite os ovos com a gema ainda mole, temperando com uma pitada de sal.",
      "Escorra o atum e desfaça em lascas grandes com um garfo, sem virar pasta.",
      "Monte as tigelas: arroz quente temperado com shoyu e óleo de gergelim, atum em lascas por cima e o ovo frito no centro.",
      "Finalize com cebolinha e pimenta, rompa a gema sobre o arroz e misture na hora de comer.",
    ],
  },
  "Omelete francesa de ervas": {
    panelas: 1, dificuldade: "media",
    temperos: [
      t("sal", "1/4 de colher de chá", "nos ovos batidos", true, "flor de sal por cima ao servir"),
      t("cheiro-verde ou salsinha picada", "2 colheres de sopa", "metade nos ovos, metade por cima", true, "cebolinha picada é a erva clássica"),
      t("pimenta-do-reino branca ou preta", "uma pitada", "nos ovos batidos", false, "pode omitir para um sabor mais limpo"),
      t("manteiga", "1 colher de sopa", "na frigideira, sem deixar escurecer", true, "azeite muda o perfume; a francesa pede manteiga"),
    ],
    passos: [
      "Bata os ovos com sal e pimenta só até misturar claras e gemas, sem espumar; omelete francesa não é suflê.",
      "Derreta a manteiga numa frigideira antiaderente em fogo médio-baixo até espumar, sem dourar.",
      "Despeje os ovos e mexa sem parar com espátula de silicone, raspando o fundo, até formarem coalhos bem macios e cremosos.",
      "Quando estiver quase firme mas ainda brilhante e úmida por cima, alise a superfície, jogue as ervas e enrole a omelete para a borda da frigideira.",
      "Deslize para o prato com a emenda para baixo, passe um pouquinho de manteiga por cima para brilhar e sirva com pão torrado; por dentro ela deve estar cremosa, não seca.",
    ],
  },
  "Frango ao molho de mostarda adaptado": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("mostarda", "2 colheres de sopa", "no creme, fora do fogo forte", true, "mostarda Dijon é mais picante; a comum, mais suave"),
      t("sal", "1 colher de chá rasa", "no frango, provando o molho no fim", true, "a mostarda já traz sal e acidez"),
      t("pimenta-do-reino", "1/2 colher de chá", "no frango junto com o sal", false, "pimenta calabresa, uma pitada"),
      t("alho picado", "2 dentes", "no refogado da cebola", false, "alho em pó, 1/2 colher de chá"),
    ],
    passos: [
      "Tempere o frango com sal e pimenta e doure numa frigideira larga com óleo por 6 a 8 minutos, até cozinhar por dentro; reserve com os sucos.",
      "Na mesma frigideira, refogue a cebola picada e o alho raspando o fundo, até a cebola ficar macia e dourada nas bordas.",
      "Abaixe o fogo, despeje o creme de leite e a mostarda e mexa até virar um molho liso, sem ferver forte para não talhar.",
      "Volte o frango com os sucos ao molho e aqueça por 3 minutos em fogo baixo, regando os pedaços.",
      "Enquanto isso, cozinhe o arroz branco na segunda panela; prove o sal do molho e sirva o frango bem coberto.",
    ],
  },
  "Ratatouille rápido de frigideira": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá rasa", "em camadas, provando no fim", true, "prove depois que os legumes soltarem água"),
      t("orégano ou tomilho seco", "1 colher de chá", "no molho de tomate", false, "manjericão fresco no fim"),
      t("alho fatiado", "3 dentes", "no azeite, antes dos legumes", true, "alho em pó, 1/2 colher de chá"),
      t("pimenta-do-reino", "1/2 colher de chá", "no fim", false, "pimenta calabresa, uma pitada"),
    ],
    passos: [
      "Corte abobrinha ou abóbora, pimentão e cebola em pedaços de tamanho parecido, para cozinharem no mesmo ritmo.",
      "Numa frigideira larga com azeite quente, doure os legumes mais firmes primeiro por 6 minutos, sem lotar a frigideira, para caramelizarem em vez de cozinharem no vapor.",
      "Junte a cebola e o alho fatiado e refogue mais 3 minutos, até perfumar.",
      "Acrescente o tomate picado com orégano e sal, tampe e cozinhe em fogo baixo por 10 minutos, até virar um ensopado de legumes com molho.",
      "Destampe e apure 3 minutos se estiver aguado, prove o sal e finalize com um fio de azeite cru e pimenta.",
    ],
  },
  "Sopa cremosa de batata e alho": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá", "na água das batatas, provando no fim", true, "prove depois do leite, ele suaviza o sal"),
      t("alho", "4 dentes", "refogado com a cebola na manteiga", true, "alho assado fica adocicado e suave"),
      t("noz-moscada ralada", "uma pitada", "no fim, com o leite", false, "pimenta-do-reino moída"),
      t("cebolinha picada", "2 colheres de sopa", "por cima ao servir", false, "cheiro-verde completo"),
    ],
    passos: [
      "Refogue a cebola picada na manteiga em fogo baixo por 5 minutos, sem dourar, junte o alho e refogue mais 1 minuto.",
      "Acrescente as batatas em cubos, cubra com água quente e sal e cozinhe por 15 a 18 minutos, até desmancharem ao apertar com a colher.",
      "Bata a sopa no liquidificador ou amasse na própria panela com um amassador, deixando alguns pedaços se gostar de textura.",
      "Volte ao fogo baixo, junte o leite aos poucos até a cremosidade desejada e aqueça sem ferver forte.",
      "Prove o sal, rale noz-moscada por cima e sirva com cebolinha e um fio de manteiga derretida.",
    ],
  },
  "Tortilla espanhola de batata": {
    panelas: 1, dificuldade: "media",
    temperos: [
      t("sal", "1 colher de chá", "nas batatas e nos ovos, dividido", true, "prove um pedaço da batata antes de misturar"),
      t("azeite", "1/2 xícara", "para confitar as batatas em fogo baixo", true, "óleo neutro funciona; o azeite dá o sabor espanhol"),
      t("pimenta-do-reino", "uma pitada", "nos ovos batidos", false, "pode omitir, a clássica é só sal"),
    ],
    passos: [
      "Fatie as batatas finas e a cebola em meias-luas; aqueça o azeite numa frigideira antiaderente em fogo baixo e confite batata e cebola por 15 minutos, mexendo de vez em quando, até ficarem macias sem dourar.",
      "Escorra o excesso de azeite (guarde para outro uso), tempere as batatas com sal e misture aos ovos batidos com uma pitada de sal; deixe descansar 5 minutos para a batata absorver o ovo.",
      "Aqueça a mesma frigideira com um fio do azeite reservado em fogo médio-baixo, despeje a mistura e alise a superfície.",
      "Cozinhe por 4 a 5 minutos até as bordas firmarem; cubra com um prato grande, vire a tortilla sobre ele de uma vez e deslize de volta para a frigideira.",
      "Doure o outro lado por 3 a 4 minutos: o centro deve ficar úmido e cremoso, não seco. Descanse 5 minutos e corte em fatias, morna ou em temperatura ambiente.",
    ],
  },
  "Paella rápida de frango": {
    panelas: 1, dificuldade: "media",
    temperos: [
      t("sal", "1 colher de chá e meia", "no frango e no caldo do arroz", true, "prove o caldo antes de parar de mexer"),
      t("cúrcuma ou açafrão", "1 colher de chá", "no refogado, para a cor dourada", true, "açafrão de verdade, uma pitada de fios, é o clássico caro"),
      t("páprica defumada", "1 colher de chá", "no refogado do tomate", false, "colorau, mesma quantidade"),
      t("limão", "fatias para servir", "ao lado do prato", false, "vinagre não substitui aqui; sirva sem"),
    ],
    passos: [
      "Tempere o frango com sal e doure bem numa frigideira larga ou paellera com azeite, uns 6 minutos; reserve.",
      "Na mesma frigideira, refogue pimentão em tiras e tomate picado com páprica e cúrcuma até virar um molho espesso, raspando o fundo.",
      "Volte o frango, espalhe o arroz em camada fina e uniforme e despeje água quente (o dobro do volume do arroz); prove o sal do caldo agora, porque depois não se mexe mais.",
      "Cozinhe em fogo médio sem mexer por 12 a 15 minutos, girando a frigideira de vez em quando; espalhe a ervilha por cima nos últimos 5 minutos.",
      "Quando a água secar e ouvir um leve estalo no fundo, desligue, tampe com pano limpo e descanse 5 minutos; o fundo tostadinho, o socarrat, é o prêmio. Sirva com limão.",
    ],
  },
  "Camarão ao alho espanhol": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("alho fatiado", "4 dentes", "no azeite morno, dourando de leve", true, "alho amassado queima rápido; fatie fino"),
      t("pimenta calabresa", "1/2 colher de chá", "no azeite quente, com o alho", false, "pimenta-do-reino moída"),
      t("sal", "1/2 colher de chá", "sobre os camarões na frigideira", true, "flor de sal ao servir"),
      t("salsinha ou cheiro-verde", "2 colheres de sopa", "no fim, fora do fogo", false, "coentro muda o sotaque espanhol"),
    ],
    passos: [
      "Limpe os camarões tirando a tripinha e seque bem com papel-toalha; camarão molhado cozinha no vapor em vez de fritar no azeite.",
      "Aqueça uma frigideira com bastante azeite em fogo médio, junte o alho fatiado e a pimenta e deixe dourar de leve, sem escurecer.",
      "Suba o fogo, junte os camarões numa camada só e frite por 1 a 2 minutos de cada lado, até ficarem rosados e curvados em C.",
      "Tempere com sal, desligue, jogue a salsinha e um fio de limão se quiser.",
      "Torre fatias de pão na segunda frigideira ou torradeira e sirva os camarões borbulhando no azeite de alho, para molhar o pão no molho.",
    ],
  },
  "Arroz espanhol de legumes": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá", "no caldo do arroz, provando antes de tampar", true, "prove o líquido: ele tempera o grão inteiro"),
      t("cúrcuma ou açafrão", "1 colher de chá", "no refogado dos legumes", true, "colorau deixa avermelhado, também funciona"),
      t("páprica defumada", "1 colher de chá", "no refogado do tomate", false, "páprica doce"),
      t("limão", "fatias para servir", "ao lado do prato", false, "pode omitir sem perder o prato"),
      t("alho picado", "2 dentes", "no refogado dos legumes", false, "alho em pó, 1/2 colher de chá"),
    ],
    passos: [
      "Numa frigideira larga ou panela baixa com azeite, refogue pimentão e cenoura em cubinhos por 5 minutos, até começarem a dourar nas bordas.",
      "Junte o tomate picado com páprica e cúrcuma e cozinhe até virar um molho espesso, raspando o fundo.",
      "Espalhe o arroz lavado em camada uniforme, despeje água quente (o dobro do volume), prove o sal e pare de mexer.",
      "Cozinhe em fogo médio-baixo por 12 a 15 minutos, espalhando a ervilha por cima nos últimos 5 minutos, até a água secar.",
      "Desligue, tampe com pano limpo, descanse 5 minutos e solte só as bordas com garfo; sirva na própria frigideira com limão.",
    ],
  },
  "Bacalhau à brás adaptado": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("sal", "pouco, a gosto", "só depois de provar o bacalhau dessalgado", true, "bacalhau mal dessalgado salga o prato inteiro"),
      t("pimenta-do-reino", "1/2 colher de chá", "nos ovos batidos", false, "pimenta calabresa, uma pitada"),
      t("salsinha ou cheiro-verde", "2 colheres de sopa", "no fim, por cima", true, "cebolinha picada"),
      t("azeite", "3 colheres de sopa", "para refogar a cebola e envolver o bacalhau", true, "óleo neutro perde o perfume português"),
    ],
    passos: [
      "Dessalgue o bacalhau de molho trocando a água, cozinhe por 8 minutos em água quente, retire pele e espinhas e desfie em lascas grandes.",
      "Corte as batatas em palitos bem finos e frite em óleo quente na segunda frigideira até dourarem e ficarem crocantes; escorra em papel-toalha com uma pitada de sal.",
      "Na frigideira larga, refogue a cebola em meias-luas no azeite até ficar macia e dourada nas bordas, junte o bacalhau desfiado e aqueça por 3 minutos.",
      "Abaixe o fogo, junte a batata palha frita e despeje os ovos batidos com pimenta, mexendo devagar até os ovos ficarem cremosos e envolverem tudo, sem secar.",
      "Prove o sal só agora, desligue com os ovos ainda úmidos, finalize com salsinha e sirva na hora.",
    ],
  },
  "Arroz de polvo adaptado com camarão": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá rasa", "no arroz, provando o caldo", true, "o camarão ajuda no sal; prove antes de reforçar"),
      t("colorau ou páprica", "1 colher de chá", "no refogado da cebola e do alho", false, "cúrcuma muda a cor para amarelo"),
      t("coentro ou cheiro-verde", "2 colheres de sopa", "no fim", false, "salsinha picada"),
      t("limão", "suco de 1/2 unidade", "nos camarões, 5 minutos antes", false, "vinagre branco, 1 colher de chá"),
    ],
    passos: [
      "Limpe os camarões, tempere com sal e limão e reserve na geladeira; nesta adaptação eles fazem o papel do polvo no arroz malandrinho.",
      "Numa panela larga, refogue cebola e alho no azeite com colorau, junte o tomate picado e cozinhe até desmanchar.",
      "Acrescente o arroz lavado, frite 2 minutos e cubra com água quente (um pouco mais que o dobro do volume, para ficar caldoso), provando o sal.",
      "Cozinhe tampado em fogo baixo por 12 minutos, até o arroz ficar macio e ainda com caldo.",
      "Junte os camarões por cima, tampe e cozinhe só mais 3 a 4 minutos, até ficarem rosados; finalize com cheiro-verde e sirva de colher, bem molhadinho.",
    ],
  },
  "Sopa portuguesa de legumes": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá", "na água dos legumes, provando no fim", true, "o feijão pronto já traz sal; cuidado"),
      t("azeite", "2 colheres de sopa", "um fio no refogado e outro cru ao servir", true, "óleo neutro perde o toque português"),
      t("alho picado", "2 dentes", "no refogado da cebola", false, "alho em pó, 1/2 colher de chá"),
      t("louro", "1 folha", "no cozimento da sopa", false, "pode omitir sem perder o prato"),
    ],
    passos: [
      "Refogue a cebola picada e o alho num fio de azeite por 4 minutos, sem dourar demais.",
      "Junte batata e cenoura em cubos, cubra com água quente, tempere com sal e louro e cozinhe por 15 minutos, até os legumes ficarem macios.",
      "Acrescente o feijão cozido com um pouco do caldo e amasse parte das batatas contra a lateral para a sopa encorpar.",
      "Junte a couve fatiada bem fina e cozinhe só mais 3 minutos, até murchar mantendo o verde vivo.",
      "Prove o sal, desligue e sirva com um fio de azeite cru por cima de cada tigela.",
    ],
  },
  "Frango à portuguesa de frigideira": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá e meia", "no frango e nas batatas", true, "prove o molho no fim, ele concentra"),
      t("páprica defumada", "1 colher de chá", "no frango, antes de dourar", false, "colorau, mesma quantidade"),
      t("louro", "1 folha", "no molho enquanto apura", false, "orégano seco, 1/2 colher de chá"),
      t("pimenta-do-reino", "1/2 colher de chá", "no frango junto com o sal", false, "pimenta calabresa, uma pitada"),
    ],
    passos: [
      "Tempere o frango com sal, pimenta e páprica e doure numa frigideira larga com azeite por 6 minutos; reserve.",
      "Na mesma frigideira, doure as batatas em cubos ou rodelas grossas por 8 minutos, até ficarem macias por dentro e douradas por fora; reserve junto com o frango.",
      "Refogue cebola e pimentão fatiados na gordura que ficou, junte o tomate picado e o louro e cozinhe até virar molho.",
      "Volte frango e batatas ao molho, tampe e cozinhe em fogo baixo por 10 minutos, até o frango cozinhar junto ao osso, sem rosado.",
      "Destampe e apure 3 minutos para o molho grudar nas batatas, prove o sal e sirva na própria frigideira.",
    ],
  },
  "Lomo saltado rápido": {
    panelas: 3, dificuldade: "media",
    temperos: [
      t("shoyu", "3 colheres de sopa", "na carne selada, com a cebola e o tomate", true, "shoyu light, um fio a mais"),
      t("vinagre", "1 colher de sopa", "junto com o shoyu, para o azedinho", false, "limão, suco de 1/2 unidade"),
      t("sal", "1/2 colher de chá", "na carne e nas batatas, dividido", true, "o shoyu completa o sal do molho"),
      t("coentro ou cheiro-verde", "2 colheres de sopa", "no fim", false, "cebolinha picada"),
      t("pimenta-do-reino", "1/2 colher de chá", "na carne, antes de selar", false, "pimenta calabresa, uma pitada"),
    ],
    passos: [
      "Cozinhe o arroz branco numa panela e mantenha quente; lomo saltado se serve com arroz e batata frita ao mesmo tempo.",
      "Frite as batatas em palitos grossos numa segunda frigideira até dourarem e ficarem crocantes; escorra com uma pitada de sal.",
      "Na terceira frigideira, bem quente e com um fio de óleo, sele as tiras de carne temperadas com sal e pimenta por 3 a 4 minutos, sem lotar, até dourarem por fora e ficarem rosadas por dentro.",
      "Junte cebola roxa em pétalas e tomate em gomos, salteie por 2 minutos mantendo a crocância, e despeje shoyu e vinagre pelas bordas quentes.",
      "Misture as batatas fritas ao saltado só na hora de servir, para não amolecerem, finalize com coentro e sirva com o arroz ao lado.",
    ],
  },
  "Ceviche de peixe com limão": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("limão", "suco de 4 a 5 unidades", "sobre o peixe cru, na hora de montar", true, "limão siciliano é mais suave; vinagre não substitui"),
      t("sal", "1 colher de chá rasa", "no peixe junto com o limão", true, "prove o leite de tigre antes de reforçar"),
      t("pimenta dedo-de-moça", "1/2 unidade sem sementes", "picada fina, no peixe", false, "pimenta calabresa, uma pitada"),
      t("coentro picado", "2 colheres de sopa", "no fim, por cima", false, "cheiro-verde sem coentro muda a assinatura"),
    ],
    passos: [
      "Use peixe bem fresco, de procedência confiável, mantido gelado o tempo todo: no ceviche o peixe é servido cru, e o limão só muda a textura e a cor da superfície, ele não 'cozinha' de verdade nem elimina riscos como o fogo faz.",
      "Corte o peixe em cubos de uns 2 cm com faca afiada, sem esmagar, e volte para a geladeira enquanto prepara o resto.",
      "Fatie a cebola bem fina, deixe de molho em água gelada por 5 minutos para tirar o ardor e escorra.",
      "Numa tigela gelada, misture o peixe com sal, pimenta e o suco de limão espremido na hora, sem apertar a casca para não amargar; deixe só 5 a 8 minutos, até a superfície ficar opaca e o centro ainda macio.",
      "Enquanto isso, cozinhe a batata-doce e o milho na panela para acompanhar; sirva o ceviche na hora, com a cebola e o coentro por cima e o caldo cítrico, o leite de tigre, junto. Quem não pode comer peixe cru deve pular esta receita.",
    ],
  },
  "Arroz chaufa de frango": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("shoyu", "3 colheres de sopa", "pelas bordas da frigideira quente", true, "shoyu light, um fio a mais"),
      t("gengibre ralado", "1 colher de chá", "no óleo quente, antes do frango", false, "gengibre em pó, 1/2 colher de chá"),
      t("cebolinha picada", "3 colheres de sopa", "no fim, em quantidade", true, "cheiro-verde completo"),
      t("sal", "pouco, a gosto", "nos ovos batidos", false, "o shoyu finaliza o sal do arroz"),
    ],
    passos: [
      "Use arroz cozido frio, soltando os grãos; chaufa é o arroz frito peruano de influência chinesa, e arroz quente empapa.",
      "Numa frigideira larga bem quente com óleo, mexa os ovos batidos até formarem pedaços macios e reserve no canto.",
      "Sele os cubinhos de frango com gengibre por 6 a 8 minutos, até dourarem e cozinharem por dentro sem rosado.",
      "Junte o arroz frio e frite por 4 minutos, espalhando na frigideira e mexendo de vez em quando para tostar alguns grãos.",
      "Despeje o shoyu pelas bordas quentes, misture os ovos, desligue e finalize com bastante cebolinha.",
    ],
  },
  "Causa adaptada de atum": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("limão", "suco de 1 unidade", "no purê de batata ainda morno", true, "vinagre branco, 1 colher de sopa, mais áspero"),
      t("sal", "1 colher de chá rasa", "na água da batata e ajuste no purê", true, "o atum de lata já é salgado; prove o conjunto"),
      t("pimenta dedo-de-moça ou calabresa", "a gosto, pouca", "no purê, para o toque picante da causa", false, "pimenta-do-reino moída"),
      t("azeite ou óleo", "2 colheres de sopa", "no purê, para dar liga e brilho", false, "maionese no recheio de atum é o clássico, se tiver"),
    ],
    passos: [
      "Cozinhe as batatas com casca em água e sal por 20 minutos, até o garfo entrar fácil; descasque ainda mornas.",
      "Amasse as batatas até virar um purê firme, tempere com limão, sal, pimenta e azeite e prove: a causa é azedinha e bem temperada.",
      "Escorra o atum e desfaça em lascas; cozinhe os ovos por 8 minutos na segunda panela, resfrie e fatie.",
      "Numa travessa ou aro, monte camadas: metade do purê, o atum, fatias de abacate e de ovo, e o restante do purê por cima, apertando leve.",
      "Leve à geladeira por pelo menos 20 minutos para firmar, desenforme ou sirva na travessa mesmo, fria, com mais ovo e abacate por cima.",
    ],
  },
  "Cuscuz com ovo": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1/2 colher de chá", "na água que hidrata o flocão e uma pitada no ovo", true, "prove o cuscuz pronto antes de salgar mais"),
      t("manteiga", "1 colher de sopa", "derretida sobre o cuscuz quente", true, "manteiga de garrafa, se tiver"),
      t("pimenta-do-reino", "uma pitada", "sobre o ovo", false, "pode omitir no café da manhã"),
    ],
    passos: [
      "Misture o flocão de milho com sal e água aos poucos até ficar como areia úmida que forma torrão ao apertar; descanse 5 minutos.",
      "Coloque na cuscuzeira ou numa peneira sobre panela com água fervente, sem apertar a massa, tampe e cozinhe no vapor por 8 a 10 minutos, até firmar e perfumar.",
      "Enquanto o cuscuz cozinha, frite ou mexa os ovos na segunda frigideira com um fio de manteiga, no ponto que a casa gosta.",
      "Desenforme o cuscuz num prato, passe manteiga por cima para derreter no calor e solte as bordas com garfo.",
      "Sirva com o ovo por cima ou ao lado e um café passado para acompanhar.",
    ],
  },
  "Tapioca de queijo coalho": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "uma pitada", "misturado na goma, se ela não for salgada", false, "o queijo coalho já salga o recheio"),
      t("orégano seco", "uma pitada", "sobre o queijo, antes de dobrar", false, "cheiro-verde picado"),
      t("manteiga", "1 colher de chá", "passada na tapioca pronta, por fora", false, "pode omitir para uma versão mais leve"),
    ],
    passos: [
      "Peneire a goma de tapioca para tirar grumos e, se ela estiver seca, umedeça com respingos de água até voltar a formar torrão ao apertar.",
      "Aqueça uma frigideira antiaderente seca em fogo médio e espalhe a goma em camada fina e uniforme com uma colher, sem apertar.",
      "Espere 1 a 2 minutos, até as bordas soltarem e a massa virar um disco firme que desliza na frigideira.",
      "Espalhe o queijo coalho ralado ou em fatias finas numa metade, salpique orégano e dobre a tapioca ao meio.",
      "Deixe mais 1 minuto de cada lado para o queijo derreter sem a massa ressecar e sirva na hora, com manteiga por fora se quiser.",
    ],
  },
  "Mingau de aveia com banana": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("canela em pó", "1/2 colher de chá", "no mingau e polvilhada por cima", true, "cravo em pó, uma pitada, muda o perfume"),
      t("sal", "uma pitada", "no leite, para realçar o doce", false, "pode omitir; a pitada faz diferença"),
      t("mel ou açúcar", "a gosto", "no fim, provando", false, "a banana madura já adoça bastante"),
    ],
    passos: [
      "Amasse metade da banana com um garfo e fatie a outra metade para decorar.",
      "Numa panela pequena, junte aveia, leite, a banana amassada, canela e a pitada de sal.",
      "Cozinhe em fogo baixo mexendo sempre por 4 a 5 minutos, até engrossar e a aveia ficar macia; mingau parado gruda no fundo.",
      "Desligue um ponto antes do desejado, porque ele firma ao esfriar na tigela.",
      "Sirva com as fatias de banana por cima, mais canela e mel se a banana não tiver adoçado o suficiente.",
    ],
  },
  "Pão com ovo mexido": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1/4 de colher de chá", "nos ovos batidos", true, "prove um pedaço antes de reforçar"),
      t("pimenta-do-reino", "uma pitada", "sobre os ovos prontos", false, "pode omitir no café da manhã"),
      t("manteiga", "1 colher de sopa", "na frigideira e no pão torrado", true, "azeite muda o perfume; manteiga é o clássico"),
      t("cebolinha picada", "1 colher de sopa", "sobre os ovos ao servir", false, "cheiro-verde completo"),
    ],
    passos: [
      "Bata os ovos com sal só até misturar claras e gemas, sem espumar.",
      "Torre o pão na frigideira seca ou torradeira e passe manteiga enquanto está quente.",
      "Derreta manteiga na frigideira em fogo baixo, despeje os ovos e mexa devagar com espátula, trazendo as bordas para o centro.",
      "Tire do fogo com os ovos ainda brilhantes e úmidos, porque eles terminam de cozinhar no calor da frigideira; ovo mexido seco passou do ponto.",
      "Monte sobre o pão torrado, finalize com pimenta e cebolinha e coma na hora.",
    ],
  },
  "Vitamina de banana com aveia": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("canela em pó", "1/2 colher de chá", "batida junto e polvilhada no copo", false, "cacau em pó, 1 colher de chá, vira vitamina de chocolate"),
      t("mel", "1 colher de sopa", "batido junto, provando a doçura da banana", false, "açúcar, mesma quantidade; banana bem madura dispensa"),
      t("sal", "uma pitada", "no liquidificador, para realçar o doce", false, "pode omitir sem perder a vitamina"),
    ],
    passos: [
      "Use bananas bem maduras, com a casca pintadinha: é a doçura natural da vitamina.",
      "Coloque no liquidificador (o recipiente de preparo aqui) o leite gelado, as bananas, a aveia, o mel e a canela.",
      "Bata por 1 minuto, até ficar liso e espumoso; se ficar grosso demais, alivie com mais leite aos poucos.",
      "Prove a doçura antes de adoçar mais: banana madura com mel pode passar do ponto.",
      "Sirva na hora em copos altos, com canela polvilhada por cima; vitamina parada escurece e separa.",
    ],
  },
  "Arroz com ovo e tomate": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá rasa", "no arroz e uma pitada nos ovos", true, "prove o arroz pronto antes de reforçar"),
      t("colorau", "1/2 colher de chá", "no refogado do tomate", false, "páprica defumada"),
      t("cheiro-verde", "2 colheres de sopa", "no fim, por cima", false, "cebolinha picada"),
      t("pimenta-do-reino", "uma pitada", "sobre os ovos", false, "pimenta calabresa, uma pitada"),
    ],
    passos: [
      "Numa panela, refogue cebola e alho no óleo com colorau, junte o tomate picado e cozinhe até desmanchar em molho ralo.",
      "Acrescente o arroz lavado, frite 2 minutos, cubra com água quente, prove o sal e cozinhe tampado em fogo baixo por 12 a 15 minutos.",
      "Enquanto o arroz cozinha, frite os ovos na segunda frigideira com um fio de óleo, com a gema mole ou firme, como a casa gosta.",
      "Descanse o arroz tampado por 5 minutos e solte os grãos com garfo, já tingidos pelo tomate.",
      "Sirva o arroz com os ovos fritos por cima, cheiro-verde e pimenta; é o prato de um ovo só que sustenta.",
    ],
  },
  "Frango refogado com tomate": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá", "no frango, provando o molho no fim", true, "o molho concentra; prove antes de reforçar"),
      t("colorau", "1 colher de chá", "no refogado da cebola e do alho", false, "páprica defumada"),
      t("pimenta-do-reino", "1/2 colher de chá", "no frango junto com o sal", false, "pimenta calabresa, uma pitada"),
      t("cheiro-verde", "2 colheres de sopa", "no fim", false, "coentro picado"),
    ],
    passos: [
      "Tempere o frango com sal e pimenta e doure numa panela larga com óleo por 6 minutos, dos dois lados; reserve.",
      "Na mesma panela, refogue cebola e alho com colorau raspando o fundo, junte o tomate picado e cozinhe até virar molho.",
      "Volte o frango ao molho com meio copo de água quente, tampe e cozinhe em fogo baixo por 15 minutos, até cozinhar junto ao osso, sem rosado.",
      "Destampe e apure 5 minutos para o molho engrossar e grudar no frango, provando o sal.",
      "Enquanto apura, cozinhe o arroz branco na segunda panela; finalize o frango com cheiro-verde e sirva com o molho por cima do arroz.",
    ],
  },
  "Carne moída com batata": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá rasa", "na carne, provando com a batata pronta", true, "a batata puxa sal; prove o conjunto"),
      t("colorau ou páprica", "1 colher de chá", "no refogado da cebola e do alho", false, "cúrcuma muda a cor para amarelo"),
      t("cominho", "1/2 colher de chá", "na carne dourando", false, "pimenta-do-reino moída"),
      t("cheiro-verde", "2 colheres de sopa", "no fim", false, "cebolinha picada"),
    ],
    passos: [
      "Doure a carne moída numa panela larga bem quente, quebrando os pedaços, até perder a água e pegar cor.",
      "Junte cebola, alho, colorau e cominho e refogue 3 minutos na gordura da carne.",
      "Acrescente o tomate picado e as batatas em cubos médios, cubra com água quente até quase cobrir e prove o sal.",
      "Tampe e cozinhe em fogo baixo por 15 a 18 minutos, até a batata ficar macia e o caldo encorpar; mexa de vez em quando para não grudar.",
      "Se estiver aguado, destampe e apure 5 minutos; finalize com cheiro-verde e sirva com arroz branco.",
    ],
  },
  "Omelete de queijo e tomate": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1/4 de colher de chá", "nos ovos batidos", true, "o queijo mussarela já salga; não exagere"),
      t("orégano seco", "1/2 colher de chá", "sobre o tomate e o queijo", false, "manjericão fresco rasgado"),
      t("pimenta-do-reino", "uma pitada", "nos ovos batidos", false, "pimenta calabresa, uma pitada"),
      t("cheiro-verde", "1 colher de sopa", "por cima ao servir", false, "cebolinha picada"),
    ],
    passos: [
      "Bata os ovos com sal e pimenta só até misturar, sem espumar.",
      "Aqueça uma frigideira antiaderente com um fio de óleo ou manteiga em fogo médio-baixo e despeje os ovos, girando a frigideira para cobrir o fundo.",
      "Quando as bordas firmarem e o centro ainda estiver úmido, espalhe o tomate picado sem sementes e o queijo ralado numa metade, com orégano por cima.",
      "Dobre a omelete ao meio com a espátula, tampe por 1 minuto para o queijo derreter e o centro terminar de firmar sem secar.",
      "Deslize para o prato, finalize com cheiro-verde e sirva na hora.",
    ],
  },
  "Arroz de forno de sobras adaptado": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "a gosto, pouco", "provando a mistura antes de gratinar", true, "arroz de sobra e queijo já trazem sal"),
      t("orégano seco", "1 colher de chá", "misturado ao arroz e sobre o queijo", false, "cheiro-verde picado no fim"),
      t("pimenta-do-reino", "1/2 colher de chá", "nos ovos batidos", false, "pimenta calabresa, uma pitada"),
      t("colorau", "1/2 colher de chá", "no refogado da cenoura", false, "páprica defumada"),
    ],
    passos: [
      "Solte o arroz cozido de sobra com um garfo e misture numa tigela com cenoura ralada, ervilha e cheiro-verde se tiver.",
      "Bata os ovos com sal, pimenta e orégano e misture ao arroz, que vai firmar como uma torta salgada.",
      "Unte uma travessa ou frigideira que possa ir ao forno, espalhe a mistura apertando leve e cubra com queijo ralado.",
      "Asse em forno médio (200 °C) por 15 a 18 minutos, até o ovo firmar e o queijo dourar nas bordas; sem forno, tampe a frigideira em fogo bem baixo pelo mesmo tempo.",
      "Descanse 5 minutos antes de cortar em quadrados, para não desmanchar ao servir.",
    ],
  },
  "Sopa rápida de legumes e frango": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá", "na água da sopa, provando no fim", true, "prove depois que o frango cozinhar, ele solta sabor"),
      t("colorau", "1/2 colher de chá", "no refogado da cebola e do alho", false, "cúrcuma dá cor dourada ao caldo"),
      t("louro", "1 folha", "no cozimento da sopa", false, "pode omitir sem perder o prato"),
      t("cheiro-verde", "2 colheres de sopa", "no fim, por cima das tigelas", false, "coentro picado"),
    ],
    passos: [
      "Refogue cebola e alho picados no óleo com colorau por 3 minutos, numa panela funda.",
      "Junte o frango em pedaços, cubra com água quente, tempere com sal e louro e cozinhe por 15 minutos, retirando a espuma se subir.",
      "Acrescente batata e cenoura em cubos e cozinhe mais 12 a 15 minutos, até os legumes ficarem macios e o frango cozinhar junto ao osso, sem rosado.",
      "Se quiser a sopa mais encorpada, amasse alguns cubos de batata contra a lateral da panela.",
      "Prove o sal, finalize com cheiro-verde e sirva bem quente, com um fio de azeite se quiser.",
    ],
  },
  "Escondidinho rápido de carne moída": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("sal", "1 colher de chá rasa", "na carne e no purê, dividido", true, "o queijo da cobertura salga o topo"),
      t("colorau ou páprica", "1 colher de chá", "no refogado da carne", false, "cominho, 1/2 colher de chá"),
      t("manteiga", "1 colher de sopa", "no purê de mandioca quente", true, "um fio de leite deixa o purê mais liso"),
      t("cheiro-verde", "2 colheres de sopa", "na carne pronta", false, "cebolinha picada"),
    ],
    passos: [
      "Cozinhe a mandioca descascada em água e sal por 20 a 25 minutos, até desmanchar; retire o fio central e amasse ainda quente com manteiga até virar purê firme.",
      "Enquanto a mandioca cozinha, doure a carne moída na segunda panela, junte cebola e colorau e refogue até secar e pegar cor; tempere com sal e cheiro-verde.",
      "Espalhe a carne numa travessa ou frigideira que possa ir ao forno, apertando leve para formar a base.",
      "Cubra com o purê de mandioca alisando com colher molhada e espalhe o queijo ralado por cima.",
      "Gratine em forno quente (220 °C) por 10 a 12 minutos, até o queijo dourar borbulhando; descanse 5 minutos antes de servir para não desmanchar.",
    ],
  },
  "Peixe grelhado com legumes": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá rasa", "no peixe e nos legumes, dividido", true, "prove os legumes antes de reforçar"),
      t("limão", "suco de 1/2 unidade", "no peixe, 5 minutos antes, e ao servir", true, "vinagre branco, 1 colher de chá"),
      t("alho picado", "2 dentes", "nos legumes salteados", false, "alho em pó, 1/2 colher de chá"),
      t("pimenta-do-reino", "1/2 colher de chá", "no peixe junto com o sal", false, "pimenta calabresa, uma pitada"),
    ],
    passos: [
      "Tempere os filés de peixe com sal, pimenta e limão e seque bem a superfície com papel-toalha antes de grelhar.",
      "Numa frigideira larga com azeite quente, salteie cenoura e abóbora em tiras ou cubos pequenos por 6 a 8 minutos, até ficarem macios com bordas douradas; tempere com sal e alho no fim e reserve.",
      "Na mesma frigideira bem quente com um fio de azeite, deite o peixe e deixe 3 a 4 minutos sem mexer, até soltar sozinho do fundo.",
      "Vire uma única vez e grelhe mais 2 a 3 minutos, até a carne ficar opaca e lascar fácil; peixe passado seca rápido.",
      "Sirva os filés sobre os legumes salteados, com limão para espremer na hora.",
    ],
  },
  "Salada de atum com grão-de-bico": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("limão", "suco de 1 unidade", "no molho da salada", true, "vinagre branco, 2 colheres de sopa"),
      t("azeite", "3 colheres de sopa", "no molho, batido com o limão", true, "óleo neutro perde o perfume"),
      t("sal", "1/2 colher de chá rasa", "provando o conjunto", true, "atum e grão-de-bico de lata já são salgados"),
      t("pimenta-do-reino", "1/2 colher de chá", "no molho", false, "pimenta calabresa, uma pitada"),
      t("cheiro-verde ou salsinha", "2 colheres de sopa", "misturado no fim", false, "cebolinha picada"),
    ],
    passos: [
      "Escorra o atum e o grão-de-bico cozido e enxágue o grão-de-bico em água corrente para tirar o excesso de sal da lata.",
      "Pique tomate e cebola em cubinhos; se a cebola estiver ardida, deixe 5 minutos em água gelada e escorra.",
      "Numa tigela grande (o recipiente de preparo), bata limão, azeite, sal e pimenta com um garfo até emulsionar de leve.",
      "Junte grão-de-bico, tomate, cebola e cheiro-verde, misture e só então acrescente o atum em lascas grandes, mexendo com cuidado para não desmanchar.",
      "Prove sal e limão, descanse 10 minutos na geladeira para os sabores se encontrarem e sirva gelada ou em temperatura ambiente.",
    ],
  },
  "Wrap de frango com alface": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1/2 colher de chá", "no frango grelhado", true, "o requeijão ajuda no sal do recheio"),
      t("páprica defumada", "1/2 colher de chá", "no frango, antes de grelhar", false, "colorau, mesma quantidade"),
      t("limão", "suco de 1/2 unidade", "no frango pronto e fatiado", false, "vinagre branco, 1 colher de chá"),
      t("pimenta-do-reino", "uma pitada", "no frango junto com o sal", false, "pimenta calabresa, uma pitada"),
    ],
    passos: [
      "Tempere o frango com sal, páprica e pimenta e grelhe numa frigideira quente por 6 a 8 minutos, até cozinhar por dentro sem rosado; descanse 3 minutos e fatie em tiras.",
      "Enquanto o frango descansa, lave e seque bem as folhas de alface e fatie o tomate, tirando as sementes para o wrap não aguar.",
      "Aqueça as tapiocas ou tortilhas na frigideira seca por 30 segundos de cada lado, até ficarem flexíveis.",
      "Espalhe requeijão em cada massa, monte com alface, tomate e as tiras de frango ainda mornas e pingue limão.",
      "Dobre as laterais para dentro e enrole apertando leve; corte ao meio na diagonal e sirva na hora, antes de a alface murchar.",
    ],
  },
  "Sanduíche de sardinha com tomate": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("limão", "suco de 1/2 unidade", "amassando com a sardinha", true, "vinagre branco, 1 colher de chá"),
      t("sal", "uma pitada", "só se a sardinha estiver sem graça", false, "sardinha de lata já é salgada; prove antes"),
      t("pimenta-do-reino", "uma pitada", "no patê de sardinha", false, "pimenta calabresa, uma pitada"),
      t("cheiro-verde picado", "1 colher de sopa", "misturado no patê", false, "cebolinha picada"),
    ],
    passos: [
      "Escorra a sardinha, retire a espinha central se incomodar e amasse com um garfo numa tigela, deixando pedaços.",
      "Misture limão, pimenta e cheiro-verde ao patê e prove o sal antes de acrescentar qualquer pitada.",
      "Torre as fatias de pão na frigideira seca ou torradeira até ficarem crocantes nas bordas.",
      "Monte com folhas de alface secas sobre o pão (elas seguram a umidade), o patê de sardinha em camada generosa e rodelas de tomate por cima.",
      "Feche, aperte leve, corte ao meio e coma na hora, antes de o pão amolecer.",
    ],
  },
  "Bolinho rápido de arroz com queijo": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1/2 colher de chá rasa", "na massa, provando", true, "arroz de sobra e queijo já trazem sal"),
      t("orégano seco", "1 colher de chá", "na massa", false, "cheiro-verde picado, 2 colheres de sopa"),
      t("pimenta-do-reino", "1/2 colher de chá", "na massa", false, "pimenta calabresa, uma pitada"),
      t("alho em pó ou picado", "1/2 colher de chá", "na massa", false, "pode omitir sem perder o bolinho"),
    ],
    passos: [
      "Numa tigela, misture o arroz cozido frio, os ovos batidos, o queijo ralado, cheiro-verde, sal, orégano e pimenta.",
      "Junte a farinha de trigo aos poucos até a massa dar liga e segurar a colher; massa mole demais desmancha na frigideira, dura demais vira pedra.",
      "Modele bolinhos com duas colheres, do tamanho de uma noz grande, e deixe descansar 5 minutos para firmar.",
      "Frite em óleo quente numa frigideira, sem lotar, por 3 a 4 minutos virando com cuidado, até dourarem por igual e o queijo derreter por dentro.",
      "Escorra em papel-toalha, prove o sal do primeiro bolinho e ajuste a massa se precisar antes de fritar o resto.",
    ],
  },
  "Pipoca temperada de páprica": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("páprica defumada", "1 colher de chá", "polvilhada sobre a pipoca ainda quente", true, "colorau dá cor sem o defumado; curry vira outra pipoca"),
      t("sal", "1/2 colher de chá", "junto com a páprica, provando", true, "sal fino gruda melhor que o grosso"),
      t("manteiga derretida ou azeite", "1 colher de sopa", "regado antes dos temperos secos", false, "sem gordura o tempero não gruda na pipoca"),
    ],
    passos: [
      "Aqueça uma panela funda com tampa e um fio de óleo em fogo médio, jogue 3 grãos de milho e espere estourarem: é o sinal de que a panela está pronta.",
      "Junte o restante do milho em camada única, tampe deixando uma fresta para o vapor sair e sacuda a panela de vez em quando.",
      "Quando os estouros espaçarem para 2 ou 3 segundos entre um e outro, desligue e tire da panela na hora, antes de queimar o fundo.",
      "Regue a pipoca quente com manteiga derretida ou azeite, polvilhe páprica e sal e misture bem numa tigela grande.",
      "Prove e ajuste o sal; sirva na hora, porque pipoca temperada murcha rápido.",
    ],
  },
  "Bolo de caneca de chocolate": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("canela em pó", "uma pitada", "misturada aos secos", false, "pode omitir; realça o chocolate"),
      t("sal", "uma pitada", "nos secos, para realçar o doce", false, "pode omitir sem perder o bolo"),
      t("essência de baunilha", "1/2 colher de chá", "nos líquidos, se tiver em casa", false, "sem baunilha fica só chocolate, também bom"),
    ],
    passos: [
      "Numa caneca grande que possa ir ao micro-ondas (o recipiente de preparo e de servir), misture farinha, chocolate em pó ou achocolatado, açúcar, fermento, canela e a pitada de sal.",
      "Junte o ovo, o leite e um fio de óleo e mexa com um garfo até não restarem grumos secos no fundo, raspando as laterais.",
      "A massa deve ocupar no máximo metade da caneca, porque ela sobe bastante no micro-ondas.",
      "Cozinhe em potência alta por 1 minuto e meio a 2 minutos, até a superfície firmar mas o centro ainda estar úmido; micro-ondas varia, então confira aos 90 segundos.",
      "Descanse 1 minuto, porque o bolo continua cozinhando no calor da caneca, e coma de colher, morno.",
    ],
  },
  "Brigadeiro de colher": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "uma pitada bem pequena", "no fim, para realçar o chocolate", false, "pode omitir; nunca sal de refogado aqui"),
      t("canela em pó", "uma pitada", "polvilhada por cima ao servir", false, "chocolate granulado é o enfeite clássico"),
      t("essência de baunilha", "1/2 colher de chá", "fora do fogo, se tiver em casa", false, "sem baunilha continua brigadeiro"),
    ],
    passos: [
      "Numa panela de fundo grosso, junte o leite condensado, o chocolate em pó peneirado e a manteiga antes de ligar o fogo, mexendo para dissolver o chocolate sem grumos.",
      "Cozinhe em fogo baixo mexendo sem parar com colher ou espátula, raspando o fundo e as laterais; brigadeiro parado queima e empelota.",
      "Em 8 a 10 minutos ele engrossa e começa a soltar do fundo em faixas; para comer de colher, tire um ponto antes do de enrolar, ainda cremoso e brilhante.",
      "Desligue, misture a pitada de sal e a baunilha se for usar, e passe para um prato ou potinhos.",
      "Espere amornar um pouco antes de atacar, porque brigadeiro quente queima a língua e esconde o sabor; polvilhe canela ou granulado por cima.",
    ],
  },
  "Doce de banana com canela": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("canela em pó", "1 colher de chá", "metade no cozimento, metade por cima", true, "cravo em pó, uma pitada, muda o perfume"),
      t("limão", "suco de 1/2 unidade", "sobre as bananas fatiadas", false, "vinagre não substitui aqui; pode omitir"),
      t("sal", "uma pitada", "no doce, para realçar", false, "pode omitir sem perder o doce"),
    ],
    passos: [
      "Fatie bananas bem maduras em rodelas grossas e pingue limão por cima para não escurecerem.",
      "Numa frigideira larga, derreta o açúcar em fogo baixo até virar um caramelo claro, sem mexer com colher, só girando a frigideira; caramelo escuro amarga.",
      "Junte as rodelas de banana com cuidado, porque o caramelo borbulha, e cozinhe por 3 a 4 minutos virando uma vez, até ficarem macias e brilhantes.",
      "Polvilhe metade da canela e a pitada de sal, desligue e deixe descansar 2 minutos para o caldo engrossar.",
      "Sirva morno, com o restante da canela por cima, puro ou sobre iogurte, tapioca ou uma fatia de queijo coalho grelhado.",
    ],
  },
  "Mousse rápida de maracujá adaptada": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("limão", "suco de 2 unidades", "batido com os cremes, é ele que firma a mousse", true, "se tiver maracujá, o suco dele entra no lugar do limão"),
      t("raspas de limão", "de 1 unidade", "por cima ao servir", false, "sementes de maracujá por cima, se tiver a fruta"),
      t("sal", "uma pitada bem pequena", "na mistura, para equilibrar o doce", false, "pode omitir sem perder a mousse"),
    ],
    passos: [
      "Nesta adaptação sem maracujá em casa, o limão faz o papel da acidez que firma e perfuma a mousse; se tiver maracujá, use o suco dele.",
      "No liquidificador ou numa tigela com fouet, bata o leite condensado com o creme de leite gelado até misturar bem.",
      "Junte o suco de limão aos poucos, batendo, e veja a mistura engrossar na hora: é a acidez firmando os cremes, sem gelatina.",
      "Prove o equilíbrio entre doce e azedo e ajuste com mais limão se estiver enjoativo.",
      "Distribua em potinhos e leve à geladeira por pelo menos 1 hora para firmar de verdade; sirva gelada com raspas de limão por cima.",
    ],
  },
  "Frango fitness com batata-doce": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá rasa", "no frango e na batata-doce", true, "prove a batata pronta antes de reforçar"),
      t("páprica defumada", "1 colher de chá", "no frango, antes de grelhar", false, "cúrcuma muda a cor e o perfume"),
      t("limão", "suco de 1/2 unidade", "no frango grelhado e fatiado", true, "vinagre branco, 1 colher de chá"),
      t("alho picado", "2 dentes", "na couve refogada", false, "alho em pó, 1/2 colher de chá"),
      t("pimenta-do-reino", "1/2 colher de chá", "no frango junto com o sal", false, "pimenta calabresa, uma pitada"),
    ],
    passos: [
      "Cozinhe a batata-doce em rodelas grossas com casca em água e sal por 12 a 15 minutos, até o garfo entrar fácil sem desmanchar; escorra.",
      "Enquanto isso, tempere o frango com sal, páprica e pimenta e grelhe numa frigideira quente com um fio de azeite por 6 a 8 minutos, até cozinhar por dentro sem rosado.",
      "Descanse o frango 3 minutos antes de fatiar, para o suco não escapar todo na tábua, e pingue limão por cima.",
      "Na mesma frigideira, refogue a couve fatiada fina com alho por 2 minutos, só até murchar mantendo o verde.",
      "Monte o prato com batata-doce, frango fatiado e couve; proteína, carboidrato e folha sem complicação.",
    ],
  },
  "Omelete proteica de atum": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1/4 de colher de chá", "nos ovos batidos", true, "o atum de lata já é salgado; não exagere"),
      t("pimenta-do-reino", "1/2 colher de chá", "nos ovos batidos", false, "pimenta calabresa, uma pitada"),
      t("cheiro-verde picado", "2 colheres de sopa", "misturado nos ovos e por cima", false, "cebolinha picada"),
      t("limão", "suco de 1/2 unidade", "sobre o atum antes de ir à omelete", false, "vinagre branco, 1 colher de chá"),
    ],
    passos: [
      "Escorra bem o atum, desfaça em lascas e tempere com limão e um pouco do cheiro-verde; atum molhado deixa a omelete aguada.",
      "Bata os ovos com sal, pimenta e o restante do cheiro-verde só até misturar.",
      "Aqueça uma frigideira antiaderente com um fio de azeite em fogo médio-baixo, despeje os ovos e gire a frigideira para cobrir o fundo.",
      "Quando as bordas firmarem e o centro ainda estiver úmido, espalhe o atum e o tomate picado sem sementes numa metade.",
      "Dobre a omelete ao meio, tampe por 1 minuto para aquecer o recheio sem secar os ovos e sirva na hora.",
    ],
  },
  "Salada proteica de frango e grão-de-bico": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("limão", "suco de 1 unidade", "no molho da salada", true, "vinagre branco, 2 colheres de sopa"),
      t("azeite", "3 colheres de sopa", "no molho, batido com o limão", true, "iogurte natural vira molho cremoso, se tiver"),
      t("sal", "1/2 colher de chá", "no frango e ajuste no molho", true, "grão-de-bico de lata já traz sal; prove o conjunto"),
      t("pimenta-do-reino", "1/2 colher de chá", "no frango e no molho", false, "pimenta calabresa, uma pitada"),
      t("páprica defumada", "1/2 colher de chá", "no frango, antes de grelhar", false, "colorau, mesma quantidade"),
    ],
    passos: [
      "Tempere o frango com sal, pimenta e páprica e grelhe numa frigideira quente por 6 a 8 minutos, até cozinhar por dentro sem rosado; descanse 3 minutos e fatie em tiras.",
      "Escorra e enxágue o grão-de-bico cozido, pique o tomate tirando as sementes e lave e seque bem as folhas de alface.",
      "Numa tigela grande, bata limão, azeite, sal e pimenta com um garfo até emulsionar de leve.",
      "Junte grão-de-bico e tomate ao molho e misture; a alface entra só na montagem, para não murchar.",
      "Monte os pratos com alface no fundo, a mistura de grão-de-bico por cima e as tiras de frango ainda mornas no topo; prove o sal antes de servir.",
    ],
  },
  "Peixe fitness com cuscuz e legumes": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá rasa", "no peixe, no cuscuz e nos legumes, dividido", true, "prove cada parte antes de reforçar"),
      t("limão", "suco de 1/2 unidade", "no peixe grelhado, ao servir", true, "vinagre branco, 1 colher de chá"),
      t("pimenta-do-reino", "1/2 colher de chá", "no peixe junto com o sal", false, "pimenta calabresa, uma pitada"),
      t("cheiro-verde picado", "2 colheres de sopa", "misturado ao cuscuz pronto", false, "cebolinha picada"),
    ],
    passos: [
      "Hidrate o flocão de cuscuz com sal e água até ficar como areia úmida, descanse 5 minutos e cozinhe no vapor da cuscuzeira ou peneira por 8 a 10 minutos, até firmar.",
      "Enquanto o cuscuz cozinha, salteie cenoura e abóbora em cubos pequenos numa frigideira com um fio de azeite por 6 a 8 minutos, até ficarem macios com bordas douradas; reserve.",
      "Na mesma frigideira bem quente, grelhe os filés de peixe temperados com sal e pimenta por 3 a 4 minutos de cada lado, até ficarem opacos e lascarem fácil.",
      "Solte o cuscuz com garfo, misture os legumes salteados e o cheiro-verde e prove o sal.",
      "Sirva o peixe sobre o cuscuz de legumes, com limão para espremer na hora.",
    ],
  },
  "Arroz integral de legumes com ovo": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá rasa", "no arroz e uma pitada nos ovos", true, "prove o arroz pronto antes de reforçar"),
      t("cúrcuma", "1/2 colher de chá", "no refogado dos legumes", false, "colorau muda a cor para avermelhado"),
      t("alho picado", "2 dentes", "no refogado da cenoura", false, "alho em pó, 1/2 colher de chá"),
      t("cheiro-verde picado", "2 colheres de sopa", "no fim, por cima", false, "cebolinha picada"),
    ],
    passos: [
      "Arroz integral demora mais que o branco: refogue o arroz com alho e cúrcuma, cubra com água quente (duas vezes e meia o volume), tempere com sal e cozinhe tampado em fogo baixo por 30 a 35 minutos, até os grãos ficarem macios.",
      "Perto do fim do arroz, salteie cenoura em cubinhos e ervilha numa frigideira com um fio de azeite por 4 minutos, mantendo a crocância.",
      "Junte a couve fatiada fina aos legumes e refogue só 2 minutos, até murchar mantendo o verde.",
      "Na mesma frigideira, frite os ovos com a gema mole ou firme, como a casa gosta, temperando com uma pitada de sal.",
      "Misture os legumes ao arroz integral soltinho, prove o sal e sirva com os ovos fritos por cima e cheiro-verde.",
    ],
  },
  "Panqueca de banana e aveia": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("canela em pó", "1/2 colher de chá", "na massa e polvilhada por cima", true, "cacau em pó, 1 colher de chá, vira panqueca de chocolate"),
      t("sal", "uma pitada", "na massa, para realçar o doce", false, "pode omitir sem perder a panqueca"),
      t("mel", "a gosto", "por cima ao servir, se a banana não adoçou", false, "açúcar mascavo polvilhado"),
    ],
    passos: [
      "Amasse as bananas bem maduras com um garfo numa tigela, até virar um purê com alguns pedaços.",
      "Misture os ovos batidos, a aveia, a canela e a pitada de sal e descanse a massa por 5 minutos para a aveia hidratar e dar liga.",
      "Aqueça uma frigideira antiaderente em fogo baixo com um fio de óleo ou manteiga e despeje porções pequenas de massa, sem espalhar demais.",
      "Cozinhe por 2 a 3 minutos até as bordas firmarem e aparecerem bolhas, vire com cuidado e doure o outro lado por mais 1 a 2 minutos; fogo alto queima a banana antes de firmar.",
      "Sirva em pilha, com canela e mel por cima se quiser; panqueca de banana é macia por dentro, não fofa como a de farinha.",
    ],
  },
  "Iogurte com frutas e castanha": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("mel", "1 colher de sopa", "regado por cima ao montar", false, "açúcar mascavo polvilhado; fruta madura dispensa"),
      t("canela em pó", "1/2 colher de chá", "polvilhada sobre as frutas", false, "cacau em pó, uma pitada"),
      t("limão", "suco de 1/2 unidade", "sobre a maçã picada, para não escurecer", false, "pode omitir se servir na hora"),
    ],
    passos: [
      "Pique a maçã em cubinhos e pingue limão por cima para não escurecer; fatie a banana em rodelas.",
      "Numa tigela ou copo largo (o recipiente de preparo aqui), coloque o iogurte natural gelado como base.",
      "Arrume as frutas por cima em montinhos separados, em vez de misturar tudo, para cada colherada ter um pouco de cada.",
      "Espalhe a castanha picada grosseiramente por cima só na hora de servir, para continuar crocante.",
      "Regue com mel, polvilhe canela e coma na hora; montado com antecedência, a fruta solta água e a castanha amolece.",
    ],
  },
};
