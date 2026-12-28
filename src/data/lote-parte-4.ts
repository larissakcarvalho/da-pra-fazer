/**
 * Lote parte 4: legumes da feira e raízes do dia a dia nordestino.
 *
 * São os pratos que nascem da sacola da feira — couve-flor, quiabo,
 * maxixe, repolho, beterraba — e das raízes que sustentam a semana no
 * Nordeste: mandioca, batata-doce, abóbora, milho e cuscuz. Definição
 * curta e detalhes próprios moram neste mesmo arquivo, com redação
 * própria: cada passo traz tempo, ponto e o cuidado que evita o erro
 * mais comum daquele preparo (quiabo com baba, couve passada do ponto,
 * mandioca dura por dentro).
 *
 * Ingredientes só com ids do catálogo de ingredients.ts. Guarnição
 * (arroz, farofa e afins) nunca entra como essencial: quando aparece,
 * é opcional, para o prato não ficar refém do acompanhamento.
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

/** Definições curtas do lote: título, ingredientes e tempo de cada prato. */
export const DEFINICOES_PARTE_4: {
  titulo: string;
  culinaria: string;
  refeicoes: Meal[];
  minutos: number;
  principalId: string;
  essenciais: string[];
  opcionais: string[];
  adaptada: boolean;
  uf?: string;
}[] = [
  // Legumes da feira
  { titulo: "Couve-flor gratinada com queijo", culinaria: "brasileira do dia a dia", refeicoes: ["almoco", "janta"], minutos: 30, principalId: "couve-flor", essenciais: ["queijo-mussarela", "leite", "farinha-trigo"], opcionais: ["queijo-parmesao", "noz-moscada"], adaptada: false },
  { titulo: "Brócolis no alho com ovo cozido", culinaria: "brasileira do dia a dia", refeicoes: ["almoco", "janta"], minutos: 18, principalId: "brocolis", essenciais: ["ovo", "alho", "limao"], opcionais: ["azeite-oleo", "queijo-parmesao"], adaptada: false },
  { titulo: "Repolho refogado com cenoura", culinaria: "brasileira do dia a dia", refeicoes: ["almoco", "janta"], minutos: 18, principalId: "repolho", essenciais: ["cenoura", "cebola", "azeite-oleo"], opcionais: ["alho", "cheiro-verde"], adaptada: false },
  { titulo: "Salada de beterraba com laranja", culinaria: "brasileira do dia a dia", refeicoes: ["almoco", "janta", "lanche"], minutos: 25, principalId: "beterraba", essenciais: ["laranja", "cebola", "limao"], opcionais: ["cheiro-verde", "azeite-oleo"], adaptada: false },
  { titulo: "Inhame cozido com carne de sol", culinaria: "brasileira do dia a dia", refeicoes: ["almoco", "janta"], minutos: 35, principalId: "inhame", essenciais: ["carne-de-sol", "manteiga"], opcionais: ["cebola", "cheiro-verde"], adaptada: false },
  { titulo: "Quiabo refogado sem baba com tomate", culinaria: "brasileira do dia a dia", refeicoes: ["almoco", "janta"], minutos: 20, principalId: "quiabo", essenciais: ["tomate", "cebola", "limao"], opcionais: ["alho", "cheiro-verde"], adaptada: false },
  { titulo: "Abobrinha recheada com carne moída", culinaria: "brasileira do dia a dia", refeicoes: ["almoco", "janta"], minutos: 35, principalId: "abobrinha", essenciais: ["carne-moida", "tomate", "queijo-mussarela"], opcionais: ["alho", "cheiro-verde"], adaptada: false },
  { titulo: "Berinjela à parmegiana rápida", culinaria: "brasileira do dia a dia", refeicoes: ["almoco", "janta"], minutos: 30, principalId: "berinjela", essenciais: ["molho-tomate", "queijo-mussarela", "farinha-rosca"], opcionais: ["queijo-parmesao", "manjericao"], adaptada: true },
  { titulo: "Couve refogada com alho e ovo", culinaria: "brasileira do dia a dia", refeicoes: ["almoco", "janta"], minutos: 15, principalId: "couve", essenciais: ["ovo", "alho"], opcionais: ["cebola", "pimenta-calabresa"], adaptada: false },
  { titulo: "Sopa de legumes da feira com batata", culinaria: "brasileira do dia a dia", refeicoes: ["almoco", "janta"], minutos: 35, principalId: "batata", essenciais: ["cenoura", "abobrinha", "tomate"], opcionais: ["chuchu", "cheiro-verde"], adaptada: false },
  { titulo: "Legumes assados com frango e alecrim", culinaria: "brasileira do dia a dia", refeicoes: ["almoco", "janta"], minutos: 45, principalId: "frango", essenciais: ["batata", "cenoura", "abobrinha"], opcionais: ["alecrim", "cebola"], adaptada: false },
  { titulo: "Vagem refogada com ovo e tomate", culinaria: "brasileira do dia a dia", refeicoes: ["almoco", "janta"], minutos: 18, principalId: "vagem", essenciais: ["ovo", "tomate", "cebola"], opcionais: ["alho", "cheiro-verde"], adaptada: false },
  { titulo: "Maxixe refogado com tomate e cebola", culinaria: "brasileira do dia a dia", refeicoes: ["almoco", "janta"], minutos: 20, principalId: "maxixe", essenciais: ["tomate", "cebola", "azeite-oleo"], opcionais: ["cheiro-verde", "alho"], adaptada: false },
  { titulo: "Espinafre refogado com ovo e alho", culinaria: "brasileira do dia a dia", refeicoes: ["almoco", "janta", "lanche"], minutos: 15, principalId: "espinafre", essenciais: ["ovo", "alho"], opcionais: ["cebola", "queijo-parmesao"], adaptada: false },
  // Raiz e Nordeste do dia a dia
  { titulo: "Mandioca cozida com manteiga e queijo coalho", culinaria: "nordestina do dia a dia", refeicoes: ["cafe-da-manha", "almoco", "janta", "lanche"], minutos: 30, principalId: "mandioca", essenciais: ["manteiga", "queijo-coalho"], opcionais: ["cheiro-verde", "pimenta-calabresa"], adaptada: false },
  { titulo: "Escondidinho de carne de sol com mandioca", culinaria: "nordestina do dia a dia", refeicoes: ["almoco", "janta"], minutos: 45, principalId: "carne-de-sol", essenciais: ["mandioca", "leite", "queijo-coalho"], opcionais: ["cebola", "cheiro-verde"], adaptada: true },
  { titulo: "Batata-doce com frango desfiado e couve", culinaria: "nordestina do dia a dia", refeicoes: ["almoco", "janta"], minutos: 30, principalId: "batata-doce", essenciais: ["frango-desfiado", "couve"], opcionais: ["alho", "cheiro-verde"], adaptada: false },
  { titulo: "Abóbora com carne moída e cheiro-verde", culinaria: "nordestina do dia a dia", refeicoes: ["almoco", "janta"], minutos: 30, principalId: "abobora", essenciais: ["carne-moida", "cebola"], opcionais: ["cheiro-verde", "alho"], adaptada: false },
  { titulo: "Mungunzá doce com leite de coco", culinaria: "nordestina do dia a dia", refeicoes: ["cafe-da-manha", "lanche", "doce"], minutos: 45, principalId: "milho", essenciais: ["leite-coco", "leite", "acucar"], opcionais: ["canela", "cravo"], adaptada: true },
  { titulo: "Canjica rápida de milho com canela", culinaria: "nordestina do dia a dia", refeicoes: ["lanche", "doce"], minutos: 30, principalId: "milho-lata", essenciais: ["leite", "acucar", "canela"], opcionais: ["coco-ralado", "leite-condensado"], adaptada: true },
  { titulo: "Pamonha de frigideira adaptada", culinaria: "nordestina do dia a dia", refeicoes: ["cafe-da-manha", "lanche"], minutos: 25, principalId: "milho", essenciais: ["queijo-coalho", "leite", "acucar"], opcionais: ["coco-ralado", "canela"], adaptada: true },
  { titulo: "Cuscuz de milho com carne de sol e cebola", culinaria: "nordestina do dia a dia", refeicoes: ["cafe-da-manha", "almoco", "janta"], minutos: 25, principalId: "cuscuz", essenciais: ["carne-de-sol", "cebola", "manteiga"], opcionais: ["cheiro-verde", "queijo-coalho"], adaptada: false },
];

/** Um detalhe por receita do lote, indexado pelo título exato. */
export const DETALHES_PARTE_4: Record<string, DetalheReceita> = {
  "Couve-flor gratinada com queijo": {
    panelas: 3, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá rasa", "na água da couve-flor e um pouco no molho", true, "a mussarela já salga o gratinado; prove o molho antes de reforçar"),
      t("noz-moscada ralada", "1 pitada", "no molho branco, já encorpado", false, "pode omitir: o queijo gratinado domina o perfume"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "no molho, junto com a noz-moscada", false, "pimenta calabresa, uma pitada, para um ardor leve"),
    ],
    passos: [
      "Separe a couve-flor em floretes do mesmo tamanho e cozinhe em água fervente com sal por 5 minutos: ela deve ficar firme, porque termina de cozinhar no forno.",
      "Escorra muito bem e deixe os floretes secarem uns minutos na própria panela destampada; couve-flor molhada aguada o molho e o gratinado vira sopa.",
      "Numa panelinha, dissolva a farinha de trigo no leite frio mexendo com um fouet e leve ao fogo baixo, mexendo sempre por uns 5 minutos, até virar um molho branco que cobre as costas da colher.",
      "Desligue o molho, misture metade da mussarela ralada até derreter, acerte o sal e junte a noz-moscada e a pimenta, se usar.",
      "Acomode os floretes numa travessa, cubra com o molho e o restante da mussarela e leve ao forno a 200 °C por 15 minutos, até borbulhar e dourar por cima; sirva direto da travessa.",
    ],
  },
  "Brócolis no alho com ovo cozido": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá rasa", "na água dos ovos e uma pitada no brócolis", true, "parmesão por cima também salga; ajuste no prato"),
      t("limão espremido", "suco de 1/2 unidade", "sobre o brócolis pronto, fora do fogo", true, "vinagre de maçã, 1 colher de chá, cumpre o papel ácido"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "sobre os ovos fatiados, ao servir", false, "pimenta calabresa, uma pitada, para quem gosta de ardor"),
    ],
    passos: [
      "Cozinhe os ovos em água fervente por 9 minutos, escorra e resfrie em água fria para a casca soltar sem rasgar a clara.",
      "Separe o brócolis em floretes pequenos, aproveitando o talo descascado em rodelas, e salteie numa frigideira quente com um fio de óleo por 4 minutos, até ficar verde vivo e ainda firme.",
      "Abaixe o fogo, junte o alho fatiado e doure por 1 minuto mexendo: alho queimado amarga e estraga o prato inteiro.",
      "Desligue, esprema o limão sobre o brócolis e acerte o sal; o ácido no fim mantém a cor viva e acorda o sabor.",
      "Descasque os ovos, corte em quartos e arrume sobre o brócolis quente, com a pimenta por cima; sirva como acompanhamento ou janta leve.",
    ],
  },
  "Repolho refogado com cenoura": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá rasa", "no fim do refogado, provando", true, "salgar no começo faz o repolho soltar água e cozinhar no vapor"),
      t("alho amassado", "2 dentes", "refogado com a cebola, antes do repolho", false, "alho em pó, 1/2 colher de chá, em último caso"),
      t("cheiro-verde picado", "2 colheres de sopa", "misturado fora do fogo, ao servir", false, "cebolinha fina também refresca o refogado"),
    ],
    passos: [
      "Fatie o repolho bem fino, descartando o miolo duro, e rale a cenoura no ralo grosso; corte fino é o que deixa o refogado macio sem virar papa.",
      "Refogue a cebola fatiada num fio de óleo por 3 minutos, até murchar, e junte o alho, se usar, por mais meio minuto.",
      "Acrescente a cenoura ralada e refogue por 2 minutos, até ela soltar a cor e começar a amaciar.",
      "Junte o repolho em fogo alto, mexendo com pinça ou colher grande por 6 a 8 minutos, sem tampar: tampado, ele solta água, perde a cor e fica com cheiro forte.",
      "Quando estiver macio mas ainda com um leve crocante, acerte o sal, desligue, misture o cheiro-verde e sirva na hora.",
    ],
  },
  "Salada de beterraba com laranja": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1/2 colher de chá", "sobre a beterraba ainda morna", true, "temperar morna faz a beterraba absorver o sal de verdade"),
      t("limão espremido", "suco de 1/2 unidade", "misturado ao suco de laranja do molho", true, "vinagre de maçã também levanta o doce da beterraba"),
      t("cheiro-verde picado", "2 colheres de sopa", "por cima da salada montada", false, "hortelã picada combina com laranja e beterraba"),
    ],
    passos: [
      "Descasque a beterraba, corte em cubos médios e cozinhe em água fervente por cerca de 15 minutos, até o garfo entrar sem resistência mas o cubo não desmanchar.",
      "Enquanto cozinha, fatie a cebola bem fina e deixe de molho no suco de limão por 5 minutos: isso tira o ardor cru dela sem apagar o sabor.",
      "Escorra a beterraba e tempere ainda morna com o sal, para ela puxar o tempero para dentro em vez de só na superfície.",
      "Junte a cebola escorrida do limão, os gomos de laranja sem a pele branca e um fio de óleo ou azeite, se usar, misturando com delicadeza.",
      "Descanse 10 minutos para os sabores se encontrarem e sirva em temperatura ambiente ou gelada, com o cheiro-verde por cima.",
    ],
  },
  "Inhame cozido com carne de sol": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá rasa", "na água do inhame, provando antes da carne", true, "a carne de sol já traz sal; o inhame pede só o básico"),
      t("cheiro-verde picado", "2 colheres de sopa", "sobre o prato montado, ao servir", false, "coentro picado muda o sotaque e combina com carne de sol"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "na carne, enquanto ela doura na manteiga", false, "pimenta calabresa, uma pitada, para ardor leve"),
    ],
    passos: [
      "Descasque o inhame com cuidado e lave bem as mãos depois: a casca solta uma substância que coça a pele de muita gente, e coçar só piora.",
      "Corte em pedaços grandes e cozinhe em água com sal por 15 a 20 minutos, até o garfo entrar macio e o pedaço começar a rachar nas bordas.",
      "Enquanto isso, corte a carne de sol em cubos e escalde em água fervente por 3 minutos para tirar o excesso de sal; escorra e seque com papel.",
      "Doure a carne na manteiga em frigideira quente por 6 a 8 minutos, virando os cubos, e junte a cebola fatiada no fim, se usar, só para murchar na gordura perfumada.",
      "Escorra o inhame, arrume num prato, regue com a manteiga da frigideira e cubra com a carne dourada e o cheiro-verde; sirva bem quente.",
    ],
  },
  "Quiabo refogado sem baba com tomate": {
    panelas: 1, dificuldade: "media",
    temperos: [
      t("sal", "1 colher de chá rasa", "só no fim, com o quiabo já dourado", true, "sal no começo puxa a baba que a gente quer evitar"),
      t("limão espremido no quiabo", "suco de 1/2 unidade", "sobre o quiabo cortado, antes da frigideira", true, "vinagre, 1 colher de sopa, também ajuda a cortar a baba"),
      t("cheiro-verde picado", "2 colheres de sopa", "no fim, com o fogo desligado", false, "coentro picado combina com quiabo e tomate"),
    ],
    passos: [
      "Lave os quiabos inteiros e seque um por um com um pano antes de cortar: quiabo cortado molhado é baba garantida, esse é o erro número um.",
      "Corte em rodelas grossas, esprema o limão por cima e misture com as mãos; o ácido ajuda a segurar a baba durante o refogado.",
      "Aqueça bem uma frigideira larga com óleo e espalhe o quiabo sem amontoar, deixando dourar 3 minutos sem mexer, depois vire e doure mais 3.",
      "Só então junte a cebola e o tomate picados e refogue por 5 minutos em fogo alto, sem tampar e sem pingar água: vapor e tampa chamam a baba de volta.",
      "Quando o tomate virar um molhinho e o quiabo estiver macio e dourado nas bordas, acerte o sal, desligue e jogue o cheiro-verde.",
    ],
  },
  "Abobrinha recheada com carne moída": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("sal e pimenta-do-reino", "a gosto", "na carne e uma pitada dentro das abobrinhas", true, "a mussarela também salga; prove o recheio antes de montar"),
      t("alho amassado", "2 dentes", "no refogado da carne moída", false, "alho em pó, 1/2 colher de chá, em último caso"),
      t("cheiro-verde picado", "2 colheres de sopa", "no recheio pronto, fora do fogo", false, "cebolinha fina também colore o recheio"),
    ],
    passos: [
      "Corte as abobrinhas ao meio no sentido do comprimento e retire o miolo com uma colher, deixando uma parede de meio centímetro; pique o miolo e reserve.",
      "Salpique uma pitada de sal dentro das cavidades e deixe viradas para baixo por 10 minutos: isso tira o excesso de água que encharcaria o recheio.",
      "Doure a carne moída numa panela larga sem mexer nos primeiros 3 minutos, junte o tomate picado, o miolo da abobrinha e o alho, se usar, e refogue por 6 minutos até secar o líquido.",
      "Acerte sal e pimenta, desligue, misture o cheiro-verde e recheie as abobrinhas apertando o recheio com a colher para não sobrar ar.",
      "Cubra com a mussarela ralada e asse a 200 °C por 18 a 20 minutos, até a abobrinha macia ao espetar e o queijo dourado; sirva direto da assadeira.",
    ],
  },
  "Berinjela à parmegiana rápida": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá rasa", "sobre as fatias de berinjela, antes de grelhar", true, "o molho e a mussarela também salgam; enxágue o excesso"),
      t("orégano seco", "1 colher de chá", "sobre o molho, entre as camadas", false, "manjericão fresco rasgado por cima também perfuma"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "no molho de tomate, provando antes de montar", false, "pimenta calabresa, uma pitada, para ardor leve"),
    ],
    passos: [
      "Corte a berinjela em fatias de 1 centímetro, salpique sal dos dois lados e descanse por 10 minutos: o sal puxa a água amarga que deixaria o prato aguado.",
      "Enxágue as fatias rapidamente, seque bem com um pano e grelhe numa frigideira quente com um fio de óleo, 3 minutos de cada lado, até dourarem e amaciarem; aqui não há empanado nem fritura, é a versão rápida do dia a dia.",
      "Numa travessa, monte camadas de molho de tomate temperado, fatias de berinjela e mussarela, repetindo até acabar e terminando com molho e queijo.",
      "Polvilhe a farinha de rosca por cima como uma cobertura fina: é ela que, no forno, vira a casquinha crocante que lembra o empanado original.",
      "Leve ao forno a 200 °C por 12 a 15 minutos, até o molho borbulhar nas bordas e a farinha dourar; descanse 5 minutos antes de servir para as camadas firmarem.",
    ],
  },
  "Couve refogada com alho e ovo": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1/2 colher de chá", "na couve, assim que ela murchar", true, "salgar antes faz a couve soltar água e perder a cor viva"),
      t("pimenta calabresa", "1 pitada", "sobre os ovos, ao servir", false, "pimenta-do-reino moída mantém o ardor mais suave"),
      t("limão espremido", "algumas gotas", "sobre a couve pronta, fora do fogo", false, "pode omitir: o alho dourado já perfuma o prato"),
    ],
    passos: [
      "Empilhe as folhas de couve, enrole como um charuto e fatie bem fino; couve grossa demora a murchar e fica dura no meio.",
      "Doure o alho fatiado num fio de óleo em fogo médio por 1 minuto, até perfumar sem escurecer, porque alho queimado amarga.",
      "Junte a couve de uma vez, suba o fogo e mexa com pinça por 2 minutos, só até murchar e ficar verde viva; couve refogada demais fica escura e sem graça.",
      "Tempere com sal, espalhe a couve na frigideira e quebre os ovos por cima, em covinhas feitas com a colher.",
      "Tampe e cozinhe em fogo baixo por 3 minutos, até a clara firmar e a gema ainda estar mole, ou deixe mais 2 minutos se preferir gema dura; sirva direto da frigideira.",
    ],
  },
  "Sopa de legumes da feira com batata": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal e pimenta-do-reino", "a gosto", "provando o caldo antes da abobrinha entrar", true, "legumes absorvem sal; prove de novo no fim"),
      t("alho amassado da sopa da feira", "3 dentes", "refogado no começo, antes dos legumes", false, "alho em pó, 1/2 colher de chá, em último caso"),
      t("cheiro-verde picado", "3 colheres de sopa", "em cada tigela, na hora de servir", false, "coentro picado também combina com sopa de legumes"),
    ],
    passos: [
      "Corte a batata e a cenoura em cubos médios, o tomate em cubos grandes e a abobrinha em cubos maiores ainda, porque ela cozinha mais rápido e desmancha se entrar cedo demais.",
      "Refogue o tomate num fio de óleo por 3 minutos, até começar a desmanchar e virar a base do caldo, e junte a batata e a cenoura, mexendo para pegarem o perfume.",
      "Cubra com cerca de um litro e meio de água quente, tempere com sal e pimenta e cozinhe tampado em fogo médio por 15 minutos.",
      "Junte a abobrinha e cozinhe por mais 7 minutos, até todos os legumes macios ao espetar, sem nenhum virar papa.",
      "Amasse alguns cubos de batata contra a parede da panela e misture de volta para o caldo encorpar, acerte o sal e sirva bem quente com o cheiro-verde.",
    ],
  },
  "Legumes assados com frango e alecrim": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal e pimenta-do-reino", "a gosto", "no frango e nos legumes, antes do forno", true, "tempere os legumes também, senão ficam sem graça ao lado do frango"),
      t("alecrim fresco", "2 ramos", "sobre os legumes, durante o forno", false, "tomilho seco polvilhado também perfuma a assadeira"),
      t("alho amassado", "3 dentes", "esfregado no frango com o sal", false, "alho em pó, 1 colher de chá, em último caso"),
    ],
    passos: [
      "Tempere o frango em pedaços com sal, pimenta e alho e deixe descansar enquanto corta os legumes; se tiver 20 minutos, melhor ainda.",
      "Corte a batata e a cenoura em gomos grossos e a abobrinha em pedaços grandes, porque legume pequeno some no tempo que o frango leva para assar.",
      "Espalhe os legumes numa assadeira grande com um fio de óleo e sal, acomode o frango por cima com a pele para cima e junte a cebola em pétalas e o alecrim, se usar.",
      "Asse a 200 °C por 40 a 45 minutos sem amontoar as peças: assadeira lotada cozinha no vapor e nada doura, esse é o erro mais comum.",
      "Confira o ponto espetando a parte mais grossa do frango — o suco deve sair transparente — e sirva direto da assadeira, regando os legumes com o molho do fundo.",
    ],
  },
  "Vagem refogada com ovo e tomate": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá rasa", "na vagem, provando antes do ovo", true, "o ovo por cima também pede uma pitada própria"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "sobre os ovos, ao servir", false, "pimenta calabresa, uma pitada, para ardor leve"),
      t("cheiro-verde picado", "2 colheres de sopa", "por cima, com o fogo desligado", false, "cebolinha fina também finaliza o refogado"),
    ],
    passos: [
      "Tire as pontinhas da vagem e corte em pedaços de 3 centímetros; vagem inteira demora a pegar o tempero do refogado.",
      "Refogue a cebola picada num fio de óleo por 3 minutos, junte o tomate picado e cozinhe por 4 minutos, até virar um molhinho.",
      "Acrescente a vagem, tempere com sal, pingue um quarto de xícara de água e tampe por 6 minutos, até a vagem macia mas ainda verde.",
      "Destampe e deixe o líquido reduzir por 2 minutos: ovo sobre refogado aguado vira ovo cozido em sopa, não é a ideia.",
      "Quebre os ovos por cima da vagem, tampe em fogo baixo por 3 minutos até a clara firmar, jogue o cheiro-verde e a pimenta e sirva com arroz branco.",
    ],
  },
  "Maxixe refogado com tomate e cebola": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá rasa", "no refogado, provando no fim", true, "maxixe absorve sal devagar; prove um pedaço antes de reforçar"),
      t("cheiro-verde picado", "3 colheres de sopa", "no fim, com o fogo desligado", false, "coentro picado é o par clássico do maxixe no Nordeste"),
      t("pimenta-do-reino no maxixe refogado", "1/2 colher de chá", "no refogado, junto com o tomate", false, "pimenta calabresa, uma pitada, para ardor leve"),
    ],
    passos: [
      "Raspe os espinhos do maxixe com uma faca ou esfregando um no outro debaixo da água, lave bem e corte cada um em quatro, no sentido do comprimento.",
      "Refogue a cebola picada num fio de óleo por 3 minutos e junte o alho, se usar, só até perfumar.",
      "Acrescente o tomate picado e cozinhe por 4 minutos, até desmanchar e virar a base do molho do refogado.",
      "Junte o maxixe, tempere com sal e pimenta, pingue um quarto de xícara de água e cozinhe tampado em fogo baixo por 10 minutos, mexendo uma vez no meio.",
      "O ponto é o maxixe macio ao espetar, mas ainda inteiro e verdinho; desligue, misture o cheiro-verde, se tiver, e sirva com arroz e feijão.",
    ],
  },
  "Espinafre refogado com ovo e alho": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal", "1/2 colher de chá", "no espinafre já murcho e escorrido", true, "salgar antes puxa ainda mais água das folhas"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "sobre os ovos, ao servir", false, "noz-moscada ralada, uma pitada, combina com espinafre"),
      t("queijo parmesão ralado", "2 colheres de sopa", "por cima do prato pronto", false, "mussarela ralada derrete sobre os ovos e também funciona"),
    ],
    passos: [
      "Lave o espinafre folha por folha em água corrente: ele guarda areia nas dobras e um grãozinho na boca estraga o prato.",
      "Doure o alho fatiado num fio de óleo por 1 minuto e junte o espinafre ainda úmido, mexendo por 2 minutos, só até murchar e ficar verde vivo.",
      "Escorra o líquido que as folhas soltaram, apertando com a colher contra a frigideira; espinafre encharcado aguada o ovo que vem depois.",
      "Tempere com sal, espalhe as folhas na frigideira e quebre os ovos por cima, em covinhas feitas com a colher.",
      "Tampe em fogo baixo por 3 minutos, até a clara firmar e a gema seguir mole, e sirva direto da frigideira com a pimenta e o parmesão, se usar.",
    ],
  },
  "Mandioca cozida com manteiga e queijo coalho": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá rasa", "na água do cozimento da mandioca", true, "o queijo coalho já é salgado; a mandioca pede só o básico"),
      t("manteiga derretida", "2 colheres de sopa", "sobre a mandioca quente, ao servir", true, "manteiga de garrafa, se tiver, é o par clássico da macaxeira"),
      t("cheiro-verde picado", "2 colheres de sopa", "por cima do prato montado", false, "pimenta calabresa, uma pitada, para quem gosta de ardor"),
    ],
    passos: [
      "Descasque a mandioca tirando a casca grossa e a pele rosada de baixo dela, corte em pedaços grandes e retire a fibra dura do centro de cada um.",
      "Cozinhe em água fervente com sal, tampado, por 20 a 25 minutos: o ponto é o pedaço macio ao espetar e começando a rachar, sem desmanchar na água.",
      "Se algum pedaço continuar duro no centro depois desse tempo, ele é mandioca velha e não amacia mais; retire e siga com os macios, sem insistir.",
      "Enquanto escorre, doure as fatias de queijo coalho numa frigideira seca bem quente, 2 minutos de cada lado, até criarem uma crostinha dourada sem derreter por completo.",
      "Arrume a mandioca quente num prato, regue com a manteiga derretida para ela entrar nas rachaduras e cubra com o queijo coalho dourado e o cheiro-verde, se usar.",
    ],
  },
  "Escondidinho de carne de sol com mandioca": {
    panelas: 3, dificuldade: "media",
    temperos: [
      t("sal", "1 colher de chá rasa", "na água da mandioca e provando o purê", true, "a carne de sol e o coalho já salgam o conjunto; prove antes de reforçar"),
      t("cheiro-verde picado", "3 colheres de sopa", "na carne desfiada, fora do fogo", false, "coentro picado combina com carne de sol e mandioca"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "no purê de mandioca, ao amassar", false, "pimenta calabresa, uma pitada, para ardor leve"),
    ],
    passos: [
      "Cozinhe a mandioca descascada e sem a fibra central em água com sal por 20 a 25 minutos, até bem macia e rachando; essa é a versão de travessa do dia a dia, sem complicação.",
      "Escorra e amasse ainda quente com um garfo ou espremedor, juntando o leite morno aos poucos até virar um purê grosso que cai da colher em blocos, não um creme ralo.",
      "Escalde a carne de sol em água fervente por 5 minutos para tirar o excesso de sal, desfie com dois garfos e refogue num fio de óleo com a cebola, se usar, por 5 minutos até dourar as pontinhas.",
      "Monte numa travessa untada: metade do purê, toda a carne desfiada com o cheiro-verde e o restante do purê por cima, alisando com a colher molhada.",
      "Cubra com o queijo coalho ralado e leve ao forno a 200 °C por 15 minutos, até borbulhar nas bordas e dourar por cima; descanse 5 minutos antes de cortar para as camadas não desmoronarem.",
    ],
  },
  "Batata-doce com frango desfiado e couve": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1 colher de chá rasa", "na água da batata-doce e provando o frango", true, "frango desfiado de sobra já vem temperado; ajuste no fim"),
      t("alho amassado", "2 dentes", "no refogado do frango desfiado", false, "alho em pó, 1/2 colher de chá, em último caso"),
      t("cheiro-verde picado", "2 colheres de sopa", "misturado no fim, fora do fogo", false, "cebolinha fina também refresca o prato"),
    ],
    passos: [
      "Descasque a batata-doce, corte em cubos médios e cozinhe em água com sal por 12 a 15 minutos, até macia ao espetar mas ainda inteira; batata-doce passada vira purê sem querer.",
      "Enquanto isso, refogue o frango desfiado num fio de óleo com o alho, se usar, por 4 minutos, só para aquecer e pegar perfume sem ressecar.",
      "Fatie a couve bem fina, junte ao frango em fogo alto e mexa por 2 minutos, até murchar e ficar verde viva.",
      "Escorra a batata-doce e junte à frigideira, misturando com delicadeza para os cubos não quebrarem e pegarem o tempero do refogado.",
      "Prove o sal, desligue, misture o cheiro-verde e sirva como prato único, que sustenta sem precisar de acompanhamento.",
    ],
  },
  "Abóbora com carne moída e cheiro-verde": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("sal e pimenta-do-reino", "a gosto", "na carne e provando com a abóbora cozida", true, "a abóbora é doce e pede sal um pouco mais firme para equilibrar"),
      t("alho amassado", "2 dentes", "no refogado da carne com a cebola", false, "alho em pó, 1/2 colher de chá, em último caso"),
      t("cheiro-verde picado", "3 colheres de sopa", "no fim, com o fogo desligado", false, "coentro picado também combina com abóbora e carne"),
    ],
    passos: [
      "Descasque a abóbora e corte em cubos médios, todos do mesmo tamanho para cozinharem por igual sem uns virarem purê e outros ficarem duros.",
      "Doure a carne moída numa panela larga sem mexer nos primeiros 3 minutos, para pegar cor em vez de cozinhar no próprio vapor.",
      "Junte a cebola picada e o alho, se usar, e refogue por 4 minutos, quebrando os torrões de carne com a colher.",
      "Acrescente a abóbora, tempere com sal e pimenta, pingue um quarto de xícara de água e cozinhe tampado em fogo baixo por 12 a 15 minutos, mexendo uma vez no meio.",
      "O ponto é a abóbora macia ao espetar, mas ainda em cubos; destampe nos últimos 2 minutos para secar o excesso de líquido, jogue o cheiro-verde, se tiver, e sirva com arroz branco.",
    ],
  },
  "Mungunzá doce com leite de coco": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("canela em pau", "1 unidade", "fervendo junto com o leite de coco", false, "canela em pó por cima da tigela servida também perfuma"),
      t("cravo-da-índia", "3 unidades", "na panela, desde que o leite entrar", false, "retire os cravos antes de servir para ninguém morder um"),
      t("pitada de sal", "1 pitada", "junto com o açúcar, para realçar o doce", true, "não substitua: sem a pitada o mungunzá fica enjoativo"),
    ],
    passos: [
      "Deixe o milho branco seco de mungunzá de molho em água por pelo menos 8 horas ou de um dia para o outro; sem o molho, o grão demora o dobro e cozinha desigual — o catálogo guarda esse milho no item genérico de milho, então confira o pacote na hora de comprar.",
      "Escorra, cubra com água nova e cozinhe na pressão por 25 minutos depois de chiar, até o grão macio ao morder, sem parte dura no centro.",
      "Escorra quase toda a água do cozimento, volte o milho à panela e junte o leite de coco, o leite, o açúcar, a pitada de sal e a canela e o cravo, se usar.",
      "Ferva em fogo baixo por 10 minutos mexendo de vez em quando, até o caldo ficar cremoso e cobrir as costas da colher; leite de coco ferve e sobe rápido, não largue a panela.",
      "Desligue um pouco antes do ponto que você quer, porque o mungunzá engrossa bastante ao esfriar, e sirva morno em tigelas fundas.",
    ],
  },
  "Canjica rápida de milho com canela": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("canela em pó", "1 colher de chá", "metade na panela e metade sobre a tigela", true, "canela em pau fervendo junto perfuma de forma mais suave"),
      t("pitada de sal", "1 pitada", "junto com o açúcar, na panela", true, "a pitada equilibra o doce e realça o milho"),
      t("coco ralado", "3 colheres de sopa", "misturado à canjica pronta, fora do fogo", false, "leite condensado no lugar de parte do açúcar deixa mais cremosa"),
    ],
    passos: [
      "Escorra o milho da lata e bata no liquidificador com o leite por 2 minutos, até virar um creme amarelo bem liso; é o atalho que dispensa ralar espiga, por isso a canjica é adaptada.",
      "Coe o creme numa peneira apertando com a colher para aproveitar tudo, descartando só as casquinhas que sobrarem.",
      "Leve o creme coado ao fogo baixo com o açúcar, a pitada de sal e metade da canela, mexendo sem parar com uma colher de pau.",
      "Cozinhe por 12 a 15 minutos até engrossar e começar a soltar do fundo da panela em blocos; se parar de mexer, empelota e queima no fundo.",
      "Desligue, misture o coco ralado, se usar, distribua em tigelas ou num prato fundo e polvilhe o restante da canela por cima; sirva morna ou gelada.",
    ],
  },
  "Pamonha de frigideira adaptada": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("sal", "1/2 colher de chá", "na massa batida, para equilibrar o açúcar", true, "o queijo coalho já salga o meio; não exagere na massa"),
      t("canela em pó", "1/2 colher de chá", "polvilhada sobre a pamonha servida", false, "pode omitir: o milho verde já perfuma sozinho"),
      t("coco ralado", "2 colheres de sopa", "misturado à massa antes da frigideira", false, "sem coco a pamonha fica só com o sabor do milho e do queijo"),
    ],
    passos: [
      "Debulhe as espigas de milho verde com uma faca, raspando o sabugo para aproveitar o leite do milho, que é o que dá liga à massa.",
      "Bata o milho no liquidificador com o leite aos poucos, só o suficiente para a lâmina girar: massa de pamonha é grossa, e leite demais vira mingau que não firma na frigideira.",
      "Misture o açúcar, o sal e o coco ralado, se usar, provando a massa crua para acertar o doce antes de cozinhar.",
      "Despeje metade da massa numa frigideira antiaderente untada em fogo bem baixo, espalhe os cubinhos de queijo coalho e cubra com o restante da massa; tampe e cozinhe por 8 minutos, até as bordas firmarem.",
      "Vire com a ajuda de um prato, como quem vira uma tortilha, e cozinhe tampado por mais 5 minutos; sirva quente em fatias, com o queijo derretendo no meio — é pamonha sem palha e sem panelão, feita para o dia a dia.",
    ],
  },
  "Cuscuz de milho com carne de sol e cebola": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal", "1/2 colher de chá", "na massa do flocão, antes de hidratar", true, "a carne de sol já é salgada; o cuscuz pede só o básico"),
      t("manteiga derretida sobre o cuscuz", "1 colher de sopa", "sobre o cuscuz desenformado, ainda quente", true, "manteiga de garrafa, se tiver, perfuma ainda mais"),
      t("cheiro-verde picado", "2 colheres de sopa", "sobre a carne de sol, ao montar o prato", false, "coentro picado também combina com carne de sol"),
    ],
    passos: [
      "Misture o flocão de milho com o sal e hidrate com cerca de meia xícara de água, mexendo com os dedos até virar uma farofa úmida que aperta e solta; descanse 10 minutos para o flocão beber a água.",
      "Coloque a massa na cuscuzeira sem apertar, só nivelando com a colher, e cozinhe no vapor por 10 minutos depois que a água ferver; apertar a massa é o erro que deixa o cuscuz duro e embatumado.",
      "Enquanto o cuscuz cozinha, escalde a carne de sol em água fervente por 3 minutos para tirar o excesso de sal, escorra, corte em cubinhos e seque com papel.",
      "Doure a carne na manteiga em frigideira quente por 6 minutos e junte a cebola fatiada no fim, só para murchar na gordura perfumada sem queimar.",
      "Desenforme o cuscuz num prato, regue com a manteiga derretida e cubra com a carne de sol acebolada e o cheiro-verde, se usar; sirva na hora, com café passado se tiver.",
    ],
  },
};
