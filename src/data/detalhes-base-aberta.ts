/**
 * Detalhes próprios das 5 receitas da base aberta (Based Cooking,
 * domínio público / The Unlicense): passos, temperos, panelas e
 * dificuldade, com redação própria em português.
 *
 * Da fonte vieram só os dados factuais (ingredientes e quantidades,
 * conferidos em docs/importacao-base-aberta.md); nenhum texto nem foto
 * de terceiros foi copiado. Mesmo padrão de detalhes-receitas.ts:
 * `panelas` conta os recipientes de preparo usados de fato e
 * `dificuldade` segue a técnica, não só o relógio.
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

/** Um detalhe por receita da base aberta, indexado pelo título exato. */
export const DETALHES_BASE_ABERTA: Record<string, DetalheReceita> = {
  "Shakshouka de tomate e ovo": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("cominho em pó", "1 colher de chá", "no molho de tomate, junto com a páprica", true, "coentro em pó deixa o molho mais cítrico e menos terroso"),
      t("páprica doce", "1 colher de chá", "no molho, depois de refogar a cebola", true, "páprica defumada dá um fundo defumado ao prato"),
      t("sal", "1/2 colher de chá", "no molho, provando antes de pôr os ovos", true, "prove no fim: o molho reduz e o sal concentra"),
      t("cebolinha picada", "2 colheres de sopa", "por cima dos ovos, já com o fogo desligado", false, "cheiro-verde picado cumpre o mesmo papel fresco"),
    ],
    passos: [
      "Escalde os tomates em água quente por cerca de 1 minuto, tire a pele com a ponta dos dedos e corte a polpa em cubos, guardando o suco que escorrer.",
      "Aqueça um fio de óleo numa frigideira larga, refogue a cebola picada em fogo médio até murchar e ficar translúcida, uns 4 minutos.",
      "Junte o tomate com o suco, tempere com cominho, páprica e sal e cozinhe mexendo de vez em quando até o molho engrossar e perder o gosto de tomate cru, uns 10 minutos.",
      "Abra covinhas no molho com as costas da colher e quebre um ovo em cada uma; tampe a frigideira e cozinhe em fogo baixo até a clara firmar e a gema ainda balançar.",
      "Desligue o fogo, espalhe a cebolinha picada por cima e leve a frigideira à mesa: shakshouka se come na própria panela, com pão para raspar o molho se tiver.",
    ],
  },
  "Zarangollo de berinjela e cebola": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("azeite generoso", "4 colheres de sopa", "na frigideira larga, antes dos legumes", true, "óleo neutro funciona, mas o azeite é o sabor do prato"),
      t("sal", "1/2 colher de chá", "sobre os legumes já macios, provando", true, "a berinjela absorve sal: põe aos poucos e prova"),
      t("pimenta-do-reino moída na hora", "1/2 colher de chá", "no fim, com o fogo já desligado", false, "pimenta calabresa em pitada deixa o zarangollo picante"),
    ],
    passos: [
      "Corte a cebola em tiras finas e a berinjela em pedaços pequenos e parecidos, para tudo cozinhar no mesmo ritmo sem desmanchar.",
      "Aqueça o azeite generoso numa frigideira larga e junte cebola e berinjela em fogo médio, mexendo de vez em quando para não grudar.",
      "Cozinhe por 10 a 15 minutos, até os legumes ficarem bem macios, dourados nas bordas e com o azeite aparecendo de novo na frigideira.",
      "Suba o fogo por instantes no fim para dar uma crostinha leve, tempere com sal e pimenta e prove: o ponto é macio e dourado, não encharcado.",
      "Se quiser, desligue o fogo, quebre o ovo por cima e tampe por 2 minutos: o calor residual cozinha o ovo sem endurecer. Sirva quente, como acompanhamento ou entrada.",
    ],
  },
  "Feijão refogado amassado estilo mexicano": {
    panelas: 1, dificuldade: "facil",
    temperos: [
      t("cominho", "1 colher de chá", "no refogado de cebola e alho, antes do feijão", true, "coentro em pó troca o terroso por um cítrico leve"),
      t("páprica doce", "1 colher de chá", "junto com o cominho, fritando na manteiga", true, "páprica defumada aproxima do sabor de feijão de fogão a lenha"),
      t("sal", "1/2 colher de chá", "depois de amassar, provando o purê", true, "feijão já cozido com sal pede menos: prova antes"),
      t("manteiga", "2 colheres de sopa", "derretida com um fio de óleo no começo", true, "só óleo deixa o purê mais leve, sem o fundo amanteigado"),
    ],
    passos: [
      "Derreta a manteiga com um fio de óleo numa frigideira funda e refogue a cebola e o alho picados por cerca de 3 minutos, até perfumar sem dourar demais.",
      "Tempere com cominho e páprica e deixe fritar mais alguns minutos em fogo baixo, mexendo, para o tempero abrir na gordura sem queimar.",
      "Junte o feijão cozido com um pouco do caldo dele: o caldo é o que dá cremosidade ao purê, então não escorra tudo.",
      "Amasse com um garfo ou amassador de batata até virar um purê rústico, com alguns grãos inteiros aparecendo — não precisa virar pasta lisa.",
      "Cozinhe em fogo médio-baixo por 5 a 10 minutos, mexendo de vez em quando e pingando caldo se ressecar, até engrossar. Ajuste o sal e sirva como acompanhamento.",
    ],
  },
  "Tajine tunisiano de batata, ovo e atum": {
    panelas: 3, dificuldade: "media",
    temperos: [
      t("páprica", "1 colher de chá", "na mistura de ovos, antes de assar", true, "páprica defumada escurece e perfuma a massa"),
      t("pimenta-do-reino", "1/2 colher de chá", "na mistura de ovos, junto com a páprica", true, "pimenta calabresa em pitada deixa o tajine picante"),
      t("sal", "1/2 colher de chá", "na mistura, lembrando que queijo e azeitona já salgam", true, "prove a mistura crua com a ponta da colher antes de assar"),
      t("azeite para fritar", "3 colheres de sopa", "na frigideira, para a batata e a cebola", true, "óleo neutro frita igual; escorre bem para não pesar"),
    ],
    passos: [
      "Corte a batata e a cebola em cubos pequenos e parecidos, pique as folhas de espinafre e deixe o atum escorrendo numa peneira.",
      "Murche o espinafre numa frigideira quente por 1 minuto e reserve; na mesma frigideira, frite batata e cebola no azeite até amaciar e dourar levemente.",
      "Escorra a batata e a cebola em papel-toalha para tirar o excesso de gordura: tajine encharcado não firma direito no forno.",
      "Numa tigela, bata os ovos e misture tudo: batata, cebola, espinafre, queijo, azeitonas e atum escorrido. Tempere com sal, pimenta e páprica.",
      "Passe para uma assadeira untada e asse a 200 °C por 20 a 25 minutos, até firmar e dourar por cima; o teste é a faca sair limpa do centro.",
      "Espere 5 minutos antes de cortar, para as fatias saírem inteiras. Sirva quente ou em temperatura ambiente, como prato único ou entrada.",
    ],
  },
  "Arroz mexicano com feijão, milho e ervilha": {
    panelas: 2, dificuldade: "facil",
    temperos: [
      t("extrato de tomate", "4 colheres de sopa", "no arroz salteado, até tingir os grãos", true, "molho de tomate caseiro entra no lugar, com menos cor"),
      t("pimenta calabresa", "1/2 colher de chá", "junto com o extrato, para quem quer picante", false, "é o substituto caseiro do chipotle da receita original"),
      t("sal", "1/2 colher de chá", "no fim, provando com o feijão já misturado", true, "feijão de lata já vem salgado: prova antes de pôr"),
      t("cheiro-verde picado", "2 colheres de sopa", "por cima, na hora de servir", false, "cebolinha picada dá o mesmo frescor final"),
    ],
    passos: [
      "Cozinhe o arroz do seu jeito, com um pouco menos de água que o costume, e solte os grãos com um garfo: arroz soltinho segura melhor a mistura.",
      "Numa frigideira grande com um fio de óleo, salteie o arroz cozido em fogo médio por 2 minutos, espalhando bem os grãos.",
      "Misture o extrato de tomate (e a pimenta, se for usar) até tingir todos os grãos de laranja; se ressecar, pingue um pouco de água quente.",
      "Junte o feijão escorrido, o milho e a ervilha — e a carne moída já refogada e a cebola, se for usar — mexendo com cuidado para não quebrar os grãos.",
      "Mexa até aquecer tudo por igual, ajuste o sal provando e sirva como prato único ou recheio, com cheiro-verde por cima.",
    ],
  },
};
