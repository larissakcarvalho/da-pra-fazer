/**
 * Detalhes próprios do lote das camadas de expansão aprovadas:
 * regional de verdade (Ceará primeiro) e profundidade
 * fitness/restrições. Passos, temperos, panelas e dificuldade com
 * redação própria, no mesmo padrão de detalhes-receitas.ts.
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

/** Um detalhe por receita do lote, indexado pelo título exato. */
export const DETALHES_CAMADAS: Record<string, DetalheReceita> = {
  "Peixada cearense com leite de coco": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("colorau", "1 colher de chá", "no refogado de cebola e pimentão", true, "páprica doce tinge igual, com menos fundo terroso"),
      t("coentro fresco", "1 maço pequeno picado", "metade no molho, metade na hora de servir", true, "cheiro-verde entra se coentro não for sua praia"),
      t("limão", "suco de 1 unidade", "no peixe, 15 minutos antes de cozinhar", true, "vinagre branco em fio faz a marinada rápida"),
      t("pimenta-de-cheiro", "2 unidades picadas", "junto com o pimentão", false, "pimenta dedo-de-moça sem sementes, em menor quantidade"),
    ],
    passos: [
      "Tempere as postas de peixe com limão, sal e alho amassado e deixe descansar por 15 minutos enquanto corta os legumes em rodelas e tiras.",
      "Numa panela larga, monte camadas de cebola, tomate e pimentão, regue com um fio de óleo e deixe murchar em fogo médio por 5 minutos.",
      "Deite o peixe sobre os legumes, cubra com o leite de coco e o colorau e cozinhe tampado por 12 a 15 minutos, sem mexer para não quebrar as postas.",
      "Se for usar camarão, junte nos últimos 4 minutos, só até rosar. Prove o caldo e ajuste o sal com cuidado, porque o peixe já foi temperado.",
      "Finalize com coentro fresco e sirva na própria panela, com arroz branco e pirão do caldo se quiser aproveitar tudo.",
    ],
  },
  "Cuscuz com ovo e queijo coalho": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("sal na massa", "1/2 colher de chá", "na hidratação do flocão", true, "prove a massa crua: cuscuz sem sal não se salva depois"),
      t("manteiga derretida", "1 colher de sopa", "sobre o cuscuz desenformado, ainda quente", true, "manteiga de garrafa é o clássico do interior cearense"),
      t("café coado", "1 xícara para acompanhar", "na mesa, junto do prato", false, "leite quente também combina com o salgado do queijo"),
    ],
    passos: [
      "Hidrate o flocão de milho com água e sal até virar uma farofa úmida que aperta na mão sem escorrer; descanse 10 minutos.",
      "Passe a massa para a cuscuzeira sem apertar, tampe e cozinhe no vapor por 8 a 10 minutos, até cheirar a milho cozido.",
      "Enquanto isso, doure fatias grossas de queijo coalho numa frigideira seca, dos dois lados, até formar crosta dourada.",
      "Na mesma frigideira, frite os ovos na manteiga com a gema mole, temperando com uma pitada de sal.",
      "Desenforme o cuscuz no prato, regue com manteiga derretida e monte ovo e queijo coalho por cima. Café do lado e pronto.",
    ],
  },
  "Mungunzá salgado com carne de sol": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("cheiro-verde picado", "3 colheres de sopa", "no fim, com o fogo desligado", true, "coentro fresco reforça o sotaque nordestino do prato"),
      t("manteiga de garrafa (ou manteiga)", "2 colheres de sopa", "para refogar a carne de sol desfiada", true, "óleo neutro refoga, mas perde o perfume de sertão"),
      t("pimenta-do-reino", "1/2 colher de chá", "no caldo do milho, provando", false, "pimenta-de-cheiro picada perfuma sem arder"),
    ],
    passos: [
      "Deixe o milho de mungunzá de molho de véspera; no dia, escorra e cozinhe em água nova na pressão por 25 minutos, até o grão abrir e o caldo engrossar.",
      "Dessalgue a carne de sol em água por algumas horas, cozinhe até amaciar e desfie grosseiramente com dois garfos.",
      "Refogue a cebola na manteiga, junte a carne desfiada e deixe dourar nas bordas por alguns minutos, mexendo de vez em quando.",
      "Misture a carne ao milho com o caldo, junte cubos de queijo coalho e cozinhe mais 5 minutos, só até o queijo começar a derreter.",
      "Prove o sal (carne e queijo já salgam), finalize com cheiro-verde e sirva bem quente, de colher, como prato único.",
    ],
  },
  "Acarajé caseiro com vatapá rápido": {
    panelas: 3, dificuldade: "media",
    temperos: [
      t("dendê bem quente", "para fritar, sem economizar", "na panela funda, até o bolinho dourar", true, "sem dendê vira bolinho de feijão: gostoso, mas não é acarajé"),
      t("tempero baiano", "1 colher de chá", "no vatapá rápido, junto do leite de coco", true, "páprica com cominho aproxima o perfume"),
      t("pimenta dedo-de-moça", "1 unidade picada", "no vatapá, para quem pede quente", false, "molho de pimenta na mesa resolve sem arder a panela toda"),
    ],
    passos: [
      "Bata o feijão-fradinho cozido e escorrido com a cebola até virar uma massa firme; tempere com sal e bata mais um pouco para aerar.",
      "Aqueça o dendê numa panela funda e frite colheradas da massa até dourar por igual, virando uma vez. Escorra em papel-toalha.",
      "Para o vatapá rápido, bata leite de coco, amendoim torrado e um pedaço de pão ou farinha até virar creme; cozinhe mexendo até engrossar.",
      "Tempere o vatapá com tempero baiano e sal; se for usar camarão seco ou fresco refogado, misture no fim.",
      "Abra cada acarajé ao meio ainda quente, recheie com vatapá generoso e sirva na hora: acarajé bom não espera.",
    ],
  },
  "Vatapá paraense adaptado": {
    panelas: 2, dificuldade: "media",
    temperos: [
      t("dendê", "3 colheres de sopa", "no refogado inicial e um fio no fim", true, "é a cor e o perfume do prato: sem ele, muda de nome"),
      t("cheiro-verde paraense", "1 maço picado", "metade no creme, metade por cima", true, "coentro e cebolinha juntos chegam perto"),
      t("pimenta-de-cheiro", "2 unidades", "picadas no refogado", false, "pimenta dedo-de-moça em menor quantidade"),
    ],
    passos: [
      "Refogue cebola e pimenta no dendê até murchar; junte o camarão limpo e cozinhe só até rosar, depois reserve o camarão.",
      "No mesmo fundo, despeje o leite de coco e, mexendo sem parar, polvilhe a farinha aos poucos para não empelotar.",
      "Cozinhe o creme em fogo baixo por 10 minutos, mexendo sempre, até ficar brilhante e soltar do fundo da panela.",
      "Bata amendoim e castanha com um pouco do creme e volte para a panela: é isso que dá corpo e sabor ao vatapá.",
      "Devolva o camarão, ajuste o sal, finalize com cheiro-verde e sirva com arroz branco, bem quente.",
    ],
  },
  "Empadão goiano adaptado": {
    panelas: 3, dificuldade: "media",
    temperos: [
      t("colorau no frango", "1 colher de chá", "no refogado do recheio", true, "páprica doce deixa o recheio dourado do mesmo jeito"),
      t("cheiro-verde do cerrado", "3 colheres de sopa", "no recheio já fora do fogo", true, "cebolinha picada cumpre o papel fresco"),
      t("gema para pincelar", "1 unidade batida", "sobre a tampa, antes do forno", false, "leite pincelado doura menos, mas funciona"),
    ],
    passos: [
      "Misture farinha, manteiga gelada, ovo e sal com a ponta dos dedos até virar uma massa que aperta sem rachar; descanse 20 minutos na geladeira.",
      "Refogue o frango desfiado com cebola, alho, colorau e um pouco do caldo do cozimento até ficar úmido, não encharcado.",
      "Fora do fogo, misture palmito, queijo minas em cubos e cheiro-verde ao recheio; prove o sal.",
      "Forre uma forma com dois terços da massa, recheie generoso e cubra com o restante aberto entre dois plásticos, selando as bordas.",
      "Pincele gema e asse a 200 °C por 35 a 40 minutos, até dourar bem. Espere 10 minutos antes de cortar para a fatia sair inteira.",
    ],
  },
  "Cuscuz paulista": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("molho de tomate encorpado", "1 xícara", "na base do refogado, antes do fubá", true, "extrato de tomate com água quente chega perto"),
      t("cheiro-verde picado", "3 colheres de sopa", "na massa ainda quente", true, "salsinha picada é o verde clássico da versão paulista"),
      t("pimenta-do-reino", "1/2 colher de chá", "no refogado de sardinha", false, "pimenta calabresa em pitada esquenta o cuscuz"),
    ],
    passos: [
      "Refogue cebola e alho no óleo, junte tomate picado e molho de tomate e cozinhe até virar um molho grosso e perfumado.",
      "Misture sardinha desfiada com o óleo da lata, ervilha, milho e azeitona; prove o sal lembrando que a sardinha já salga.",
      "Polvilhe o fubá aos poucos, mexendo sem parar, até a massa ficar úmida e desgrudar da panela, como uma polenta firme.",
      "Unte uma forma de furo central, decore o fundo com rodelas de ovo cozido e tomate e aperte a massa por cima, nivelando.",
      "Descanse 15 minutos, desenforme com cuidado e sirva morno ou em temperatura ambiente, fatiado.",
    ],
  },
  "Galeto assado com polenta": {
    panelas: 3, dificuldade: "media",
    temperos: [
      t("alecrim fresco", "2 ramos", "na marinada e sobre o galeto no forno", true, "tomilho seco em colher de chá perfuma parecido"),
      t("alho amassado com sal", "4 dentes", "esfregado no galeto antes de assar", true, "alho em pó na marinada quebra o galho"),
      t("limão siciliano ou tahiti", "suco de 1 unidade", "na marinada de 30 minutos", false, "vinagre de vinho branco em fio faz a acidez"),
    ],
    passos: [
      "Abra o galeto pelas costas, tempere com alho, sal, limão e alecrim e deixe marinar por 30 minutos fora da geladeira.",
      "Asse em forno quente a 220 °C por 35 a 40 minutos, regando com o próprio suco na metade do tempo, até a pele dourar e crocantar.",
      "Enquanto assa, ferva água com sal e despeje o fubá em chuva, mexendo sem parar para não empelotar.",
      "Cozinhe a polenta em fogo baixo por 20 minutos, mexendo de vez em quando; finalize com manteiga e queijo ralado se for usar.",
      "Sirva o galeto fatiado sobre a polenta mole, com o molho da assadeira por cima.",
    ],
  },
  "Crepioca proteica de frango desfiado": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("orégano seco", "1 colher de chá", "na massa de ovo e tapioca", false, "cheiro-verde picado deixa a massa mais fresca"),
      t("pimenta-do-reino moída", "1/2 colher de chá", "no frango desfiado do recheio", false, "páprica defumada dá cor e perfume ao recheio"),
      t("sal leve", "1 pitada", "na massa, lembrando do queijo", true, "o queijo já salga: prova o recheio antes"),
    ],
    passos: [
      "Bata os ovos com a goma de tapioca, sal e orégano até virar uma massa líquida e sem grumos.",
      "Despeje numa frigideira antiaderente quente, espalhe girando a frigideira e cozinhe em fogo médio até firmar as bordas.",
      "Vire com uma espátula larga e deixe dourar o outro lado por menos de 1 minuto.",
      "Recheie com frango desfiado quente, queijo minas e tomate picado, dobre ao meio e pressione levemente.",
      "Deixe o queijo derreter com o calor residual por 1 minuto e sirva na hora, com cheiro-verde por cima.",
    ],
  },
  "Marmita proteica de frango, batata-doce e brócolis": {
    panelas: 3, dificuldade: "facil",
    temperos: [
      t("páprica defumada", "1 colher de chá", "no frango, antes de grelhar", true, "colorau com pimenta-do-reino aproxima a cor"),
      t("alho e limão", "2 dentes e suco de 1/2 limão", "na marinada rápida do frango", true, "lemon pepper pronto substitui os dois"),
      t("azeite final", "1 fio generoso", "sobre a marmita montada", false, "óleo de coco em fio muda o perfume, sem pesar"),
    ],
    passos: [
      "Tempere o peito de frango com páprica, alho, limão e sal e deixe pegar gosto por 10 minutos enquanto prepara o resto.",
      "Corte a batata-doce em rodelas grossas com casca e cozinhe no vapor ou em água com sal até amaciar sem desmanchar.",
      "Branqueie o brócolis em água fervente por 2 minutos e escorra: ele termina de cozinhar no calor da marmita.",
      "Grelhe o frango em frigideira bem quente, 6 a 7 minutos de cada lado, e descanse 5 minutos antes de fatiar para não perder o suco.",
      "Monte a marmita com frango fatiado, batata-doce e brócolis lado a lado, fio de azeite por cima e sal a gosto.",
    ],
  },
  "Bolo de cenoura sem glúten e sem leite": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("canela em pó", "1 colher de chá", "na massa, junto das farinhas sem glúten", false, "noz-moscada ralada em pitada perfuma diferente"),
      t("cacau em pó", "2 colheres de sopa", "na calda rápida de açúcar e água", false, "sem calda ele vira bolo de café da manhã, também ótimo"),
      t("pitada de sal", "1 pitada", "nas farinhas, para realçar o doce", true, "não pula: bolo sem sal fica sem graça"),
    ],
    passos: [
      "Bata no liquidificador cenoura, ovos, açúcar e óleo até virar um creme liso e bem laranja.",
      "Numa tigela, misture polvilho, amido de milho, fermento, canela e sal; despeje o creme e mexa só até incorporar.",
      "Passe para forma untada e polvilhada com amido e asse a 180 °C por 35 a 40 minutos, até o palito sair limpo.",
      "Para a calda, ferva açúcar, cacau e um pouco de água por 2 minutos até brilhar e engrossar levemente.",
      "Desenforme morno, regue com a calda ainda quente e espere firmar antes de fatiar: sem glúten, ele é mais frágil quente.",
    ],
  },
  "Tofu mexido proteico com legumes": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("cúrcuma", "1 colher de chá", "no tofu amassado, para dar cor de ovo mexido", true, "colorau tinge de laranja, com outro perfume"),
      t("pimenta-do-reino", "1/2 colher de chá", "no fim, provando", false, "pimenta calabresa em pitada esquenta o mexido"),
      t("cheiro-verde fresco", "2 colheres de sopa", "por cima, na hora de servir", true, "cebolinha picada faz o mesmo frescor"),
    ],
    passos: [
      "Escorra o tofu, seque com papel-toalha e amasse com um garfo em pedaços irregulares, do tamanho de ovo mexido.",
      "Refogue cebola e tomate no azeite até murchar e soltar um molhinho rápido na frigideira.",
      "Junte o tofu com cúrcuma e sal e cozinhe mexendo de vez em quando por 5 a 7 minutos, até secar e dourar nas bordas.",
      "Se for usar cogumelo ou espinafre, misture no fim, só até murchar, para não soltar água no mexido.",
      "Prove o sal, finalize com cheiro-verde e sirva com tapioca, cuscuz ou pão sem glúten, como café da manhã proteico.",
    ],
  },
};
