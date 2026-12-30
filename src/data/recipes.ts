/**
 * Base de receitas do Dá pra Fazer, com redação própria.
 *
 * Cobertura: uma receita de cada estado brasileiro e do DF, massas italianas
 * fáceis em destaque, quatro receitas de cada outra culinária listada e um
 * conjunto brasileiro do dia a dia. Versões rápidas de pratos tradicionais são
 * marcadas como adaptadas.
 *
 * A definição curta de cada receita guarda título, ingredientes e tempo; os
 * passos, temperos, panelas e dificuldade próprios de cada prato moram em
 * detalhes-receitas.ts. Quantidades são para a base de 2 porções (a interface
 * pode escalar) e calorias/proteína são estimativas por porção somadas de
 * todos os ingredientes da receita, nunca promessa de resultado.
 */
import type { Meal, Recipe, RecipeIngredient } from "../types.js";
import { DETALHES_RECEITAS } from "./detalhes-receitas.js";
import { RECEITAS_EXPANSAO } from "./receitas-expansao.js";
import { RECEITAS_BASE_ABERTA } from "./receitas-base-aberta.js";
import { RECEITAS_CAMADAS } from "./receitas-camadas.js";
import { RECEITAS_LOTES } from "./receitas-lotes.js";
import { RECEITAS_NOVOS_INGREDIENTES } from "./receitas-novos-ingredientes.js";

/**
 * Quantidade padrão de cada ingrediente para 2 porções, com unidade realista
 * (gramas, unidades, xícaras, colheres, dentes, fatias...). Cobre todo o
 * catálogo de ingredients.ts: nenhum ingrediente cai em "porção" genérica,
 * porque a interface mostra a unidade no campo de quantidade.
 */
const QUANTIDADE_PADRAO: Record<string, [number, string]> = {
  frango: [400, "g"], carne: [250, "g"], "carne-moida": [250, "g"],
  "carne-de-sol": [250, "g"], linguica: [150, "g"], presunto: [100, "g"],
  bacon: [100, "g"], peixe: [300, "g"], sardinha: [2, "latas"],
  atum: [2, "latas"], camarao: [300, "g"], sururu: [400, "g"],
  bacalhau: [300, "g"], tambaqui: [400, "g"], pacu: [400, "g"],
  ovo: [4, "unidades"], leite: [1.5, "xícaras"],
  "queijo-mussarela": [120, "g"], "queijo-coalho": [120, "g"],
  "queijo-parmesao": [50, "g"], requeijao: [4, "colheres de sopa"],
  "creme-de-leite": [1, "caixa"], manteiga: [2, "colheres de sopa"],
  margarina: [2, "colheres de sopa"],
  iogurte: [2, "potes"], "leite-condensado": [1, "lata"],
  tomate: [2, "unidades"], cebola: [1, "unidade"], alho: [3, "dentes"],
  batata: [3, "unidades"], "batata-doce": [2, "unidades"],
  cenoura: [2, "unidades"], abobora: [2, "xícaras em cubos"],
  mandioca: [400, "g"], quiabo: [200, "g"], pimentao: [1, "unidade"],
  "cheiro-verde": [1, "maço"], limao: [2, "unidades"],
  banana: [2, "unidades"], "banana-da-terra": [2, "unidades"],
  maca: [1, "unidade"], abacate: [1, "unidade"],
  alface: [0.5, "pé"], pepino: [1, "unidade"], couve: [1, "maço"],
  espinafre: [1, "maço"], cogumelo: [200, "g"], milho: [1, "xícara"],
  ervilha: [1, "xícara"], jambu: [1, "maço"], pequi: [6, "unidades"],
  cuxa: [2, "xícaras de folhas"],
  arroz: [1, "xícara"], "arroz-cozido": [2.5, "xícaras"],
  macarrao: [200, "g"], cuscuz: [1, "xícara"],
  "farinha-trigo": [1, "xícara"], "farinha-mandioca": [0.5, "xícara"],
  "farofa-pronta": [1, "xícara"],
  tapioca: [8, "colheres de sopa"], feijao: [2, "xícaras cozido"],
  "feijao-fradinho": [2, "xícaras cozido"], lentilha: [0.75, "xícara"],
  "grao-de-bico": [1.5, "xícaras cozido"], aveia: [6, "colheres de sopa"],
  pao: [4, "fatias"], acucar: [4, "colheres de sopa"],
  mel: [2, "colheres de sopa"], cafe: [4, "colheres de sopa"],
  "molho-tomate": [1.5, "xícaras"], "azeite-oleo": [2, "colheres de sopa"],
  "leite-coco": [1, "garrafinha"], tucupi: [2, "xícaras"],
  dende: [2, "colheres de sopa"], shoyu: [4, "colheres de sopa"],
  amendoim: [3, "colheres de sopa"], castanha: [4, "colheres de sopa"],
  chocolate: [4, "colheres de sopa"], cacau: [4, "colheres de sopa"],
  fermento: [1, "colher de chá"],
  sal: [1, "colher de chá"], "pimenta-reino": [1, "colher de chá"],
  "paprica-defumada": [1, "colher de chá"], colorau: [1, "colher de chá"],
  cominho: [1, "colher de chá"], oregano: [1, "colher de chá"],
  manjericao: [10, "folhas"], "pimenta-calabresa": [1, "colher de chá"],
  curcuma: [1, "colher de chá"], curry: [1, "colher de sopa"],
  canela: [1, "colher de chá"], louro: [2, "folhas"],
  "tempero-edu-guedes": [1, "colher de sopa"],
  "tempero-ana-maria": [1, "colher de sopa"], vinagre: [2, "colheres de sopa"],
  "contrafile": [300, "g"], "alcatra": [300, "g"], "patinho": [300, "g"],
  "acem": [400, "g"], "musculo": [400, "g"], "costela-bovina": [500, "g"],
  "fraldinha": [400, "g"], "picanha": [400, "g"], "file-mignon": [300, "g"],
  "figado": [300, "g"], "coracao": [300, "g"], "frango-inteiro": [1, "unidade"],
  "peito-frango": [400, "g"], "coxa-frango": [400, "g"], "sobrecoxa": [400, "g"],
  "asa-frango": [400, "g"], "frango-desfiado": [2, "xícaras"], "peru": [400, "g"],
  "pato": [400, "g"], "lombo-suino": [400, "g"], "pernil": [400, "g"],
  "costelinha-suina": [500, "g"], "bisteca-suina": [400, "g"], "paio": [150, "g"],
  "cordeiro": [400, "g"], "bode": [400, "g"], "tilapia": [300, "g"],
  "salmao": [300, "g"], "pirarucu": [300, "g"], "pescada": [300, "g"],
  "lula": [300, "g"], "polvo": [300, "g"], "marisco": [400, "g"],
  "caranguejo": [400, "g"], "queijo-minas": [120, "g"], "queijo-prato": [120, "g"],
  "ricota": [150, "g"], "peito-peru-fatiado": [100, "g"], "mortadela": [100, "g"],
  "salsicha": [200, "g"], "tofu": [200, "g"], "leite-sem-lactose": [1.5, "xícaras"],
  "abobrinha": [2, "unidades"], "berinjela": [1, "unidade"], "chuchu": [2, "unidades"],
  "beterraba": [2, "unidades"], "vagem": [200, "g"], "brocolis": [1, "unidade"],
  "couve-flor": [1, "unidade"], "repolho": [0.5, "unidade"], "rucula": [1, "maço"],
  "alho-poro": [1, "unidade"], "gengibre": [50, "g"], "pimenta-dedo-de-moca": [2, "unidades"],
  "cebolinha": [1, "maço"], "laranja": [2, "unidades"], "maracuja": [3, "unidades"],
  "manga": [1, "unidade"], "abacaxi": [1, "unidade"], "mamao": [1, "unidade"],
  "morango": [1, "caixa"], "uva": [200, "g"], "pera": [1, "unidade"],
  "melancia": [2, "fatias"], "mandioquinha": [300, "g"], "inhame": [300, "g"],
  "maxixe": [200, "g"], "mexerica": [3, "unidades"], "cara": [400, "g"],
  "arroz-integral": [1, "xícara"], "quinoa": [0.75, "xícara"],
  "feijao-preto": [2, "xícaras cozido"], "feijao-carioca": [2, "xícaras cozido"], "milho-pipoca": [0.5, "xícara"],
  "fuba": [1, "xícara"], "polvilho": [1, "xícara"], "amido-milho": [4, "colheres de sopa"],
  "farinha-rosca": [1, "xícara"], "macarrao-instantaneo": [2, "pacotes"], "milho-lata": [1, "lata"],
  "palmito": [200, "g"], "azeitona": [4, "colheres de sopa"], "extrato-tomate": [4, "colheres de sopa"],
  "ketchup": [4, "colheres de sopa"], "mostarda": [2, "colheres de sopa"], "molho-pimenta": [2, "colheres de sopa"],
  "leite-po": [6, "colheres de sopa"], "achocolatado": [4, "colheres de sopa"], "granola": [1, "xícara"],
  "pasta-amendoim": [4, "colheres de sopa"], "geleia": [4, "colheres de sopa"], "coco-ralado": [6, "colheres de sopa"],
  "alecrim": [1, "colher de chá"], "tomilho": [1, "colher de chá"], "alho-po": [1, "colher de chá"],
  "cebola-po": [1, "colher de chá"], "paprica-doce": [1, "colher de chá"], "paprica-picante": [1, "colher de chá"],
  "pimenta-siria": [1, "colher de chá"], "noz-moscada": [0.5, "colher de chá"], "cravo": [4, "unidades"],
  "chimichurri": [1, "colher de sopa"], "lemon-pepper": [1, "colher de chá"], "tempero-baiano": [1, "colher de sopa"],
  "caldo-galinha": [1, "unidades"], "caldo-carne": [1, "unidades"], "baunilha": [1, "colher de chá"],
};

/**
 * Estimativa de energia e proteína da quantidade padrão acima (total da
 * receita para 2 porções, antes de dividir). Valores aproximados de tabela
 * nutricional comum, arredondados de propósito (frango já desconta osso e
 * pele descartados): servem para comparar receitas
 * entre si, não para contar caloria com precisão. Temperos secos entram com
 * zero porque a quantidade usada não muda o total.
 */
const NUTRICAO_PADRAO: Record<string, [number, number]> = {
  frango: [520, 92], carne: [625, 65], "carne-moida": [625, 65],
  "carne-de-sol": [625, 65], linguica: [450, 21], presunto: [145, 16],
  bacon: [450, 12], peixe: [360, 60], sardinha: [420, 48],
  atum: [360, 52], camarao: [300, 60], sururu: [320, 48],
  bacalhau: [315, 63], tambaqui: [560, 72], pacu: [560, 72],
  ovo: [280, 24], leite: [225, 12],
  "queijo-mussarela": [360, 26], "queijo-coalho": [384, 26],
  "queijo-parmesao": [210, 18], requeijao: [180, 6],
  "creme-de-leite": [460, 4], manteiga: [200, 0], margarina: [200, 0],
  iogurte: [210, 12], "leite-condensado": [1280, 32],
  tomate: [44, 2], cebola: [44, 1], alho: [13, 1],
  batata: [350, 9], "batata-doce": [360, 6],
  cenoura: [50, 1], abobora: [120, 2],
  mandioca: [640, 6], quiabo: [66, 4], pimentao: [31, 1],
  "cheiro-verde": [10, 1], limao: [34, 1],
  banana: [210, 2], "banana-da-terra": [440, 3], maca: [95, 0], abacate: [240, 3],
  alface: [15, 1], pepino: [30, 1], couve: [50, 4],
  espinafre: [40, 5], cogumelo: [44, 6], milho: [260, 9],
  ervilha: [120, 8], jambu: [20, 2], pequi: [200, 2],
  cuxa: [40, 3],
  arroz: [666, 13], "arroz-cozido": [500, 10],
  macarrao: [700, 26], cuscuz: [430, 9],
  "farinha-trigo": [455, 12], "farinha-mandioca": [290, 1], "farofa-pronta": [400, 3],
  tapioca: [280, 0], feijao: [460, 30],
  "feijao-fradinho": [440, 28], lentilha: [495, 35],
  "grao-de-bico": [400, 20], aveia: [180, 6],
  pao: [320, 12], acucar: [192, 0],
  mel: [128, 0], cafe: [0, 0],
  "molho-tomate": [120, 4], "azeite-oleo": [240, 0],
  "leite-coco": [460, 4], tucupi: [60, 1],
  dende: [240, 0], shoyu: [40, 4],
  amendoim: [255, 10], castanha: [360, 8],
  chocolate: [200, 4], cacau: [90, 8],
  fermento: [0, 0],
  sal: [0, 0], "pimenta-reino": [0, 0],
  "paprica-defumada": [0, 0], colorau: [0, 0],
  cominho: [0, 0], oregano: [0, 0],
  manjericao: [2, 0], "pimenta-calabresa": [0, 0],
  curcuma: [0, 0], curry: [0, 0],
  canela: [0, 0], louro: [0, 0],
  "tempero-edu-guedes": [0, 0],
  "tempero-ana-maria": [0, 0], vinagre: [0, 0],
  "contrafile": [540, 78], "alcatra": [480, 78], "patinho": [420, 81],
  "acem": [760, 100], "musculo": [600, 96], "costela-bovina": [1150, 90],
  "fraldinha": [720, 96], "picanha": [800, 96], "file-mignon": [450, 72],
  "figado": [405, 63], "coracao": [450, 48], "frango-inteiro": [1800, 220],
  "peito-frango": [660, 124], "coxa-frango": [720, 84], "sobrecoxa": [760, 80],
  "asa-frango": [800, 72], "frango-desfiado": [440, 70], "peru": [560, 88],
  "pato": [880, 76], "lombo-suino": [640, 84], "pernil": [760, 80],
  "costelinha-suina": [1250, 85], "bisteca-suina": [800, 72], "paio": [450, 21],
  "cordeiro": [800, 76], "bode": [640, 84], "tilapia": [384, 78],
  "salmao": [624, 60], "pirarucu": [360, 66], "pescada": [270, 57],
  "lula": [276, 48], "polvo": [246, 45], "marisco": [344, 48],
  "caranguejo": [400, 72], "queijo-minas": [318, 21], "queijo-prato": [420, 27],
  "ricota": [260, 17], "peito-peru-fatiado": [110, 17], "mortadela": [310, 12],
  "salsicha": [580, 24], "tofu": [152, 16], "leite-sem-lactose": [225, 12],
  "abobrinha": [66, 5], "berinjela": [60, 2], "chuchu": [48, 2],
  "beterraba": [86, 3], "vagem": [62, 4], "brocolis": [85, 7],
  "couve-flor": [75, 6], "repolho": [50, 3], "rucula": [12, 2],
  "alho-poro": [40, 1], "gengibre": [40, 1], "pimenta-dedo-de-moca": [8, 0],
  "cebolinha": [10, 1], "laranja": [124, 2], "maracuja": [145, 3],
  "manga": [135, 1], "abacaxi": [300, 3], "mamao": [170, 2],
  "morango": [96, 2], "uva": [138, 1], "pera": [101, 1],
  "melancia": [90, 2], "mandioquinha": [240, 3], "inhame": [294, 4],
  "maxixe": [40, 2], "mexerica": [135, 2], "cara": [390, 6],
  "arroz-integral": [620, 13], "quinoa": [470, 17],
  "feijao-preto": [454, 30], "feijao-carioca": [460, 30], "milho-pipoca": [340, 6],
  "fuba": [360, 7], "polvilho": [340, 1], "amido-milho": [120, 0],
  "farinha-rosca": [420, 14], "macarrao-instantaneo": [760, 18], "milho-lata": [180, 5],
  "palmito": [56, 5], "azeitona": [80, 0], "extrato-tomate": [60, 3],
  "ketchup": [80, 0], "mostarda": [20, 1], "molho-pimenta": [10, 0],
  "leite-po": [300, 16], "achocolatado": [160, 2], "granola": [420, 10],
  "pasta-amendoim": [380, 16], "geleia": [200, 0], "coco-ralado": [180, 2],
  "alecrim": [0, 0], "tomilho": [0, 0], "alho-po": [0, 0],
  "cebola-po": [0, 0], "paprica-doce": [0, 0], "paprica-picante": [0, 0],
  "pimenta-siria": [0, 0], "noz-moscada": [0, 0], "cravo": [0, 0],
  "chimichurri": [0, 0], "lemon-pepper": [0, 0], "tempero-baiano": [0, 0],
  "caldo-galinha": [15, 1], "caldo-carne": [15, 1], "baunilha": [0, 0],
};

/**
 * Estimativa por porção somando TODOS os ingredientes essenciais da receita
 * (principal e acompanhamentos; opcionais ficam fora porque nem sempre
 * entram) e dividindo pelas
 * porções base. Assim salada leve fica abaixo de prato com bacon e queijo, e
 * doce com leite condensado fica no topo, como deve ser.
 */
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
 * Substitutos explícitos e coerentes por ingrediente genérico da receita.
 * Marcar o substituto (ex.: patinho, peito de frango, tilápia) satisfaz o
 * item genérico (carne, frango, peixe) — e só ele: patinho não conta como
 * carne moída, tilápia não conta como sardinha, e marcar o genérico não
 * satisfaz receita que pede o item específico. Nada de equivalência
 * automática entre espécies ou cortes distintos.
 */
const SUBSTITUTOS: Record<string, string[]> = {
  "carne": ["contrafile", "alcatra", "patinho", "acem", "musculo", "costela-bovina", "fraldinha", "picanha", "file-mignon"],
  "frango": ["frango-inteiro", "peito-frango", "coxa-frango", "sobrecoxa", "asa-frango"],
  "peixe": ["tilapia", "pescada", "salmao", "pirarucu"],
  "presunto": ["peito-peru-fatiado", "mortadela"],
  "linguica": ["paio"],
  "queijo-mussarela": ["queijo-prato"],
  "queijo-coalho": ["queijo-minas"],
  "leite": ["leite-sem-lactose"],
  "abobrinha": ["abobora"],
  "milho": ["milho-lata"],
  "milho-pipoca": ["milho"],
  "feijao": ["feijao-preto", "feijao-carioca"],
  "arroz": ["arroz-integral"],
  "molho-tomate": ["extrato-tomate"],
  "cheiro-verde": ["cebolinha"],
  "couve": ["repolho"],
  "chocolate": ["achocolatado", "cacau"],
  "alho": ["alho-po"],
  "cebola": ["cebola-po"],
  "paprica-defumada": ["paprica-doce", "paprica-picante"],
};

interface ReceitaCurta {
  titulo: string; culinaria: string; uf?: string; refeicoes: Meal[]; minutos: number;
  principalId: string; essenciais: string[]; opcionais: string[]; adaptada: boolean;
}

/** Expande a definição curta em uma receita completa e consistente. */
function montar(r: ReceitaCurta): Recipe {
  const detalhe = DETALHES_RECEITAS[r.titulo];
  if (!detalhe) throw new Error(`Receita sem detalhes próprios: ${r.titulo}`);
  const ids = [r.principalId, ...r.essenciais.filter((id) => id !== r.principalId)];
  const comQuantidade = (id: string, essencial: boolean): RecipeIngredient => {
    const padrao = QUANTIDADE_PADRAO[id];
    if (!padrao) throw new Error(`Sem quantidade padrão para ${id}`);
    const substitutos = SUBSTITUTOS[id];
    return { ingredienteId: id, quantidade: padrao[0], unidade: padrao[1], essencial,
      ...(substitutos ? { substitutos } : {}) };
  };
  const ingredientes: RecipeIngredient[] = [
    ...ids.map((id) => comQuantidade(id, true)),
    ...r.opcionais.map((id) => comQuantidade(id, false)),
  ];
  const porcoes = 2;
  const [calorias, proteina] = estimativas(ingredientes, porcoes);
  return {
    id: r.titulo.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-"),
    titulo: r.titulo, culinaria: r.culinaria, ...(r.uf ? { uf: r.uf } : {}),
    refeicoes: r.refeicoes, minutos: r.minutos, porcoes,
    // Dificuldade e panelas são dado real do preparo (detalhes-receitas.ts),
    // não conta derivada dos minutos.
    dificuldade: detalhe.dificuldade, panelas: detalhe.panelas,
    principalId: r.principalId, ingredientes, temperos: detalhe.temperos,
    passos: detalhe.passos,
    caloriasEstimadas: calorias, proteinaEstimadaGramas: proteina,
    versaoAdaptada: r.adaptada,
    ...(r.adaptada ? { observacao: "Versão rápida adaptada para o dia a dia; o preparo tradicional pode ser diferente e mais demorado." } : {}),
  };
}

const DEFINICOES: ReceitaCurta[] = [

  {"titulo": "Tacacá rápido", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "camarao", "essenciais": ["tucupi", "jambu", "alho"], "opcionais": ["cheiro-verde", "marisco"], "adaptada": true, "uf": "AC"},
  {"titulo": "Sururu no leite de coco", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "sururu", "essenciais": ["leite-coco", "tomate", "cebola", "pimentao"], "opcionais": ["cheiro-verde", "marisco", "tempero-baiano"], "adaptada": false, "uf": "AL"},
  {"titulo": "Camarão no bafo", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 20, "principalId": "camarao", "essenciais": ["alho", "limao", "azeite-oleo"], "opcionais": ["cheiro-verde"], "adaptada": false, "uf": "AP"},
  {"titulo": "Tambaqui assado com vinagrete", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 35, "principalId": "tambaqui", "essenciais": ["tomate", "cebola", "limao"], "opcionais": ["farinha-mandioca"], "adaptada": false, "uf": "AM"},
  {"titulo": "Moqueca baiana de peixe", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "peixe", "essenciais": ["leite-coco", "dende", "tomate", "cebola", "pimentao"], "opcionais": ["cheiro-verde", "lula", "caranguejo", "tempero-baiano", "pimenta-dedo-de-moca"], "adaptada": false, "uf": "BA"},
  {"titulo": "Baião de dois rápido", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "feijao-fradinho", "essenciais": ["arroz", "queijo-coalho", "cebola", "alho"], "opcionais": ["cheiro-verde", "maxixe"], "adaptada": false, "uf": "CE"},
  {"titulo": "Galinhada brasiliense", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 35, "principalId": "frango", "essenciais": ["arroz", "tomate", "cebola", "alho"], "opcionais": ["cheiro-verde", "coracao", "caldo-galinha"], "adaptada": false, "uf": "DF"},
  {"titulo": "Moqueca capixaba", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "peixe", "essenciais": ["tomate", "cebola", "cheiro-verde", "azeite-oleo"], "opcionais": ["arroz"], "adaptada": false, "uf": "ES"},
  {"titulo": "Galinhada com pequi", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 35, "principalId": "frango", "essenciais": ["arroz", "pequi", "cebola", "alho"], "opcionais": ["cheiro-verde", "caldo-galinha"], "adaptada": false, "uf": "GO"},
  {"titulo": "Arroz de cuxá com camarão", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "camarao", "essenciais": ["arroz", "cuxa", "alho", "cebola"], "opcionais": [], "adaptada": false, "uf": "MA"},
  {"titulo": "Pacu assado na brasa de frigideira", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "pacu", "essenciais": ["limao", "alho", "azeite-oleo"], "opcionais": ["farinha-mandioca"], "adaptada": true, "uf": "MT"},
  {"titulo": "Sobá de Campo Grande", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "carne", "essenciais": ["macarrao", "ovo", "cebola", "shoyu"], "opcionais": ["cheiro-verde", "macarrao-instantaneo", "cebolinha"], "adaptada": false, "uf": "MS"},
  {"titulo": "Frango com quiabo", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 35, "principalId": "frango", "essenciais": ["quiabo", "tomate", "cebola", "alho"], "opcionais": ["arroz", "coracao"], "adaptada": false, "uf": "MG"},
  {"titulo": "Pato no tucupi adaptado com frango", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 35, "principalId": "frango", "essenciais": ["tucupi", "jambu", "alho"], "opcionais": ["arroz", "pato"], "adaptada": true, "uf": "PA"},
  {"titulo": "Rubacão paraibano", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "feijao-fradinho", "essenciais": ["arroz", "queijo-coalho", "leite", "cebola"], "opcionais": ["maxixe"], "adaptada": false, "uf": "PB"},
  {"titulo": "Barreado rápido de panela", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 40, "principalId": "carne", "essenciais": ["cebola", "alho", "tomate", "farinha-mandioca"], "opcionais": ["banana", "cordeiro", "alecrim"], "adaptada": true, "uf": "PR"},
  {"titulo": "Macaxeira com carne de sol", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "carne-de-sol", "essenciais": ["mandioca", "cebola", "manteiga"], "opcionais": ["bode"], "adaptada": false, "uf": "PE"},
  {"titulo": "Maria Isabel piauiense", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "carne-de-sol", "essenciais": ["arroz", "cebola", "alho", "pimentao"], "opcionais": ["cheiro-verde", "bode"], "adaptada": false, "uf": "PI"},
  {"titulo": "Feijoada rápida de frigideira", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 35, "principalId": "feijao", "essenciais": ["linguica", "couve", "limao", "alho"], "opcionais": ["farinha-mandioca", "costelinha-suina", "lombo-suino", "pernil", "laranja"], "adaptada": true, "uf": "RJ"},
  {"titulo": "Ginga com tapioca", "culinaria": "brasileira", "refeicoes": ["almoco", "janta", "lanche"], "minutos": 20, "principalId": "peixe", "essenciais": ["tapioca", "limao", "alho"], "opcionais": [], "adaptada": false, "uf": "RN"},
  {"titulo": "Arroz de carreteiro", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "carne-de-sol", "essenciais": ["arroz", "cebola", "alho", "tomate"], "opcionais": ["cheiro-verde", "figado"], "adaptada": false, "uf": "RS"},
  {"titulo": "Caldeirada de tambaqui", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "tambaqui", "essenciais": ["tomate", "cebola", "pimentao", "cheiro-verde"], "opcionais": ["arroz", "pimenta-dedo-de-moca"], "adaptada": false, "uf": "RO"},
  {"titulo": "Paçoca de carne seca com banana", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "carne-de-sol", "essenciais": ["farinha-mandioca", "banana", "cebola"], "opcionais": [], "adaptada": false, "uf": "RR"},
  {"titulo": "Pirão de peixe catarinense", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "peixe", "essenciais": ["farinha-mandioca", "tomate", "cebola", "cheiro-verde"], "opcionais": [], "adaptada": false, "uf": "SC"},
  {"titulo": "Virado paulista rápido", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "feijao", "essenciais": ["ovo", "couve", "farinha-mandioca", "linguica"], "opcionais": ["banana", "bisteca-suina"], "adaptada": true, "uf": "SP"},
  {"titulo": "Moqueca sergipana de camarão", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "camarao", "essenciais": ["leite-coco", "tomate", "cebola", "pimentao"], "opcionais": ["arroz", "caranguejo"], "adaptada": false, "uf": "SE"},
  {"titulo": "Chambari rápido", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 40, "principalId": "carne", "essenciais": ["tomate", "cebola", "alho", "cheiro-verde"], "opcionais": ["arroz", "cordeiro", "figado"], "adaptada": true, "uf": "TO"},
  {"titulo": "Espaguete alho e óleo", "culinaria": "italiana", "refeicoes": ["almoco", "janta"], "minutos": 15, "principalId": "macarrao", "essenciais": ["alho", "azeite-oleo"], "opcionais": ["pimenta-calabresa", "queijo-parmesao", "azeitona"], "adaptada": false},
  {"titulo": "Macarrão ao molho de tomate e manjericão", "culinaria": "italiana", "refeicoes": ["almoco", "janta"], "minutos": 20, "principalId": "macarrao", "essenciais": ["molho-tomate", "alho", "azeite-oleo"], "opcionais": ["manjericao", "queijo-parmesao"], "adaptada": false},
  {"titulo": "Penne com frango e tomate", "culinaria": "italiana", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "frango", "essenciais": ["macarrao", "tomate", "cebola", "alho"], "opcionais": ["queijo-parmesao", "frango-desfiado", "azeitona"], "adaptada": false},
  {"titulo": "Carbonara adaptada sem creme", "culinaria": "italiana", "refeicoes": ["almoco", "janta"], "minutos": 20, "principalId": "macarrao", "essenciais": ["ovo", "bacon", "queijo-parmesao", "alho"], "opcionais": [], "adaptada": true},
  {"titulo": "Macarrão com atum e limão", "culinaria": "italiana", "refeicoes": ["almoco", "janta"], "minutos": 15, "principalId": "atum", "essenciais": ["macarrao", "limao", "alho", "azeite-oleo"], "opcionais": ["cheiro-verde"], "adaptada": false},
  {"titulo": "Puttanesca de sardinha", "culinaria": "italiana", "refeicoes": ["almoco", "janta"], "minutos": 20, "principalId": "sardinha", "essenciais": ["macarrao", "molho-tomate", "alho", "azeite-oleo"], "opcionais": ["pimenta-calabresa"], "adaptada": true},
  {"titulo": "Macarrão cremoso de cogumelos", "culinaria": "italiana", "refeicoes": ["almoco", "janta"], "minutos": 20, "principalId": "cogumelo", "essenciais": ["macarrao", "creme-de-leite", "alho", "manteiga"], "opcionais": ["queijo-parmesao", "noz-moscada", "tomilho"], "adaptada": false},
  {"titulo": "Macarrão com abobrinha e limão", "culinaria": "italiana", "refeicoes": ["almoco", "janta"], "minutos": 18, "principalId": "macarrao", "essenciais": ["abobrinha", "limao", "alho", "azeite-oleo"], "opcionais": ["queijo-parmesao"], "adaptada": true},
  {"titulo": "Macarrão à bolonhesa rápida", "culinaria": "italiana", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "carne-moida", "essenciais": ["macarrao", "molho-tomate", "cebola", "cenoura", "alho"], "opcionais": ["queijo-parmesao", "alecrim", "azeitona", "salsicha"], "adaptada": false},
  {"titulo": "Yakisoba de frango", "culinaria": "japonesa", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "frango", "essenciais": ["macarrao", "cenoura", "couve", "shoyu"], "opcionais": ["repolho", "macarrao-instantaneo", "gengibre"], "adaptada": false},
  {"titulo": "Missoshiro adaptado de legumes", "culinaria": "japonesa", "refeicoes": ["almoco", "janta"], "minutos": 15, "principalId": "cogumelo", "essenciais": ["cenoura", "cebola", "shoyu", "cheiro-verde"], "opcionais": ["tofu", "cebolinha"], "adaptada": false},
  {"titulo": "Arroz frito japonês com ovo", "culinaria": "japonesa", "refeicoes": ["almoco", "janta"], "minutos": 15, "principalId": "ovo", "essenciais": ["arroz-cozido", "cenoura", "ervilha", "shoyu"], "opcionais": ["cebolinha"], "adaptada": false},
  {"titulo": "Salmão de frigideira com shoyu e limão", "culinaria": "japonesa", "refeicoes": ["almoco", "janta"], "minutos": 18, "principalId": "peixe", "essenciais": ["shoyu", "limao", "alho", "arroz"], "opcionais": ["gengibre"], "adaptada": false},
  {"titulo": "Tacos rápidos de carne moída", "culinaria": "mexicana", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "carne-moida", "essenciais": ["tapioca", "tomate", "alface", "queijo-mussarela"], "opcionais": ["ketchup", "mostarda"], "adaptada": false},
  {"titulo": "Quesadilla de frango", "culinaria": "mexicana", "refeicoes": ["almoco", "janta"], "minutos": 15, "principalId": "frango", "essenciais": ["tapioca", "queijo-mussarela", "pimentao", "cebola"], "opcionais": ["frango-desfiado", "presunto", "molho-pimenta"], "adaptada": false},
  {"titulo": "Guacamole com torradas", "culinaria": "mexicana", "refeicoes": ["almoco", "janta"], "minutos": 12, "principalId": "abacate", "essenciais": ["tomate", "cebola", "limao", "pao"], "opcionais": ["pimenta-dedo-de-moca"], "adaptada": false},
  {"titulo": "Chili rápido de feijão e carne", "culinaria": "mexicana", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "carne-moida", "essenciais": ["feijao", "molho-tomate", "pimentao", "cebola"], "opcionais": ["ketchup", "molho-pimenta"], "adaptada": false},
  {"titulo": "Esfiha aberta rápida de carne", "culinaria": "árabe/libanesa", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "carne-moida", "essenciais": ["farinha-trigo", "tomate", "cebola", "limao"], "opcionais": ["pimenta-siria"], "adaptada": false},
  {"titulo": "Homus de grão-de-bico", "culinaria": "árabe/libanesa", "refeicoes": ["almoco", "janta", "lanche"], "minutos": 12, "principalId": "grao-de-bico", "essenciais": ["limao", "alho", "azeite-oleo", "pao"], "opcionais": ["pimenta-siria"], "adaptada": false},
  {"titulo": "Tabule de cuscuz", "culinaria": "árabe/libanesa", "refeicoes": ["almoco", "janta"], "minutos": 15, "principalId": "cuscuz", "essenciais": ["tomate", "pepino", "cheiro-verde", "limao"], "opcionais": ["cebolinha"], "adaptada": false},
  {"titulo": "Frango com arroz de lentilha", "culinaria": "árabe/libanesa", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "frango", "essenciais": ["arroz", "lentilha", "cebola", "alho"], "opcionais": ["pimenta-siria"], "adaptada": false},
  {"titulo": "Frango ao curry rápido", "culinaria": "indiana", "refeicoes": ["almoco", "janta"], "minutos": 28, "principalId": "frango", "essenciais": ["leite-coco", "tomate", "cebola", "arroz"], "opcionais": ["gengibre"], "adaptada": false},
  {"titulo": "Lentilha temperada com arroz", "culinaria": "indiana", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "lentilha", "essenciais": ["arroz", "tomate", "cebola", "alho"], "opcionais": ["gengibre"], "adaptada": false},
  {"titulo": "Grão-de-bico ao curry", "culinaria": "indiana", "refeicoes": ["almoco", "janta"], "minutos": 22, "principalId": "grao-de-bico", "essenciais": ["molho-tomate", "cebola", "leite-coco", "arroz"], "opcionais": ["gengibre"], "adaptada": false},
  {"titulo": "Ovos ao curry com tomate", "culinaria": "indiana", "refeicoes": ["almoco", "janta"], "minutos": 18, "principalId": "ovo", "essenciais": ["molho-tomate", "cebola", "arroz", "cheiro-verde"], "opcionais": [], "adaptada": false},
  {"titulo": "Pad thai adaptado de frango", "culinaria": "tailandesa", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "frango", "essenciais": ["macarrao", "ovo", "amendoim", "limao", "shoyu"], "opcionais": ["frango-desfiado"], "adaptada": false},
  {"titulo": "Curry verde rápido de camarão", "culinaria": "tailandesa", "refeicoes": ["almoco", "janta"], "minutos": 22, "principalId": "camarao", "essenciais": ["leite-coco", "pimentao", "arroz", "limao"], "opcionais": ["gengibre"], "adaptada": false},
  {"titulo": "Arroz frito tailandês com abacaxi", "culinaria": "tailandesa", "refeicoes": ["almoco", "janta"], "minutos": 20, "principalId": "arroz-cozido", "essenciais": ["ovo", "cenoura", "castanha", "shoyu", "abacaxi"], "opcionais": [], "adaptada": false},
  {"titulo": "Salada de pepino e amendoim", "culinaria": "tailandesa", "refeicoes": ["almoco", "janta", "lanche"], "minutos": 12, "principalId": "pepino", "essenciais": ["amendoim", "limao", "cenoura", "cheiro-verde"], "opcionais": ["molho-pimenta"], "adaptada": false},
  {"titulo": "Frango xadrez rápido", "culinaria": "chinesa", "refeicoes": ["almoco", "janta"], "minutos": 22, "principalId": "frango", "essenciais": ["pimentao", "cebola", "amendoim", "shoyu", "arroz"], "opcionais": ["gengibre", "amido-milho"], "adaptada": false},
  {"titulo": "Arroz chop suey de legumes", "culinaria": "chinesa", "refeicoes": ["almoco", "janta"], "minutos": 18, "principalId": "arroz-cozido", "essenciais": ["ovo", "cenoura", "ervilha", "shoyu"], "opcionais": ["cebolinha"], "adaptada": false},
  {"titulo": "Macarrão chinês de carne e couve", "culinaria": "chinesa", "refeicoes": ["almoco", "janta"], "minutos": 20, "principalId": "carne", "essenciais": ["macarrao", "couve", "cenoura", "shoyu"], "opcionais": ["gengibre"], "adaptada": false},
  {"titulo": "Omelete chinês de cebolinha", "culinaria": "chinesa", "refeicoes": ["almoco", "janta"], "minutos": 12, "principalId": "ovo", "essenciais": ["cheiro-verde", "shoyu", "arroz-cozido"], "opcionais": ["cebolinha"], "adaptada": false},
  {"titulo": "Bibimbap rápido de carne moída", "culinaria": "coreana", "refeicoes": ["almoco", "janta"], "minutos": 28, "principalId": "carne-moida", "essenciais": ["arroz", "cenoura", "espinafre", "ovo", "shoyu"], "opcionais": ["abobrinha", "cebolinha"], "adaptada": false},
  {"titulo": "Frango coreano apimentado", "culinaria": "coreana", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "frango", "essenciais": ["shoyu", "alho", "arroz", "cheiro-verde"], "opcionais": ["gengibre", "cebolinha"], "adaptada": false},
  {"titulo": "Panqueca coreana de legumes", "culinaria": "coreana", "refeicoes": ["almoco", "janta"], "minutos": 18, "principalId": "farinha-trigo", "essenciais": ["cenoura", "couve", "ovo", "shoyu"], "opcionais": ["abobrinha", "cebolinha"], "adaptada": false},
  {"titulo": "Arroz coreano com atum e ovo", "culinaria": "coreana", "refeicoes": ["almoco", "janta"], "minutos": 18, "principalId": "atum", "essenciais": ["arroz-cozido", "ovo", "shoyu", "cheiro-verde"], "opcionais": [], "adaptada": false},
  {"titulo": "Omelete francesa de ervas", "culinaria": "francesa", "refeicoes": ["almoco", "janta"], "minutos": 12, "principalId": "ovo", "essenciais": ["manteiga", "cheiro-verde", "pao"], "opcionais": ["tomilho", "cebolinha"], "adaptada": false},
  {"titulo": "Frango ao molho de mostarda adaptado", "culinaria": "francesa", "refeicoes": ["almoco", "janta"], "minutos": 28, "principalId": "frango", "essenciais": ["creme-de-leite", "cebola", "alho", "arroz"], "opcionais": ["mostarda", "tomilho"], "adaptada": false},
  {"titulo": "Ratatouille rápido de frigideira", "culinaria": "francesa", "refeicoes": ["almoco", "janta"], "minutos": 28, "principalId": "abobora", "essenciais": ["tomate", "pimentao", "cebola", "alho"], "opcionais": ["berinjela", "abobrinha", "tomilho"], "adaptada": false},
  {"titulo": "Sopa cremosa de batata e alho", "culinaria": "francesa", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "batata", "essenciais": ["leite", "alho", "cebola", "manteiga"], "opcionais": ["alho-poro", "noz-moscada"], "adaptada": false},
  {"titulo": "Tortilla espanhola de batata", "culinaria": "espanhola", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "batata", "essenciais": ["ovo", "cebola", "azeite-oleo"], "opcionais": ["cebola-po"], "adaptada": false},
  {"titulo": "Paella rápida de frango", "culinaria": "espanhola", "refeicoes": ["almoco", "janta"], "minutos": 35, "principalId": "frango", "essenciais": ["arroz", "pimentao", "ervilha", "tomate"], "opcionais": ["lula", "marisco"], "adaptada": false},
  {"titulo": "Camarão ao alho espanhol", "culinaria": "espanhola", "refeicoes": ["almoco", "janta"], "minutos": 15, "principalId": "camarao", "essenciais": ["alho", "azeite-oleo", "pao", "limao"], "opcionais": ["polvo"], "adaptada": false},
  {"titulo": "Arroz espanhol de legumes", "culinaria": "espanhola", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "arroz", "essenciais": ["pimentao", "cenoura", "ervilha", "tomate"], "opcionais": ["vagem"], "adaptada": false},
  {"titulo": "Bacalhau à brás adaptado", "culinaria": "portuguesa", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "bacalhau", "essenciais": ["batata", "ovo", "cebola", "azeite-oleo"], "opcionais": ["azeitona"], "adaptada": false},
  {"titulo": "Arroz de polvo adaptado com camarão", "culinaria": "portuguesa", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "camarao", "essenciais": ["arroz", "tomate", "cebola", "alho"], "opcionais": ["polvo"], "adaptada": false},
  {"titulo": "Sopa portuguesa de legumes", "culinaria": "portuguesa", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "batata", "essenciais": ["cenoura", "couve", "feijao", "cebola"], "opcionais": ["chuchu"], "adaptada": false},
  {"titulo": "Frango à portuguesa de frigideira", "culinaria": "portuguesa", "refeicoes": ["almoco", "janta"], "minutos": 28, "principalId": "frango", "essenciais": ["tomate", "pimentao", "cebola", "batata"], "opcionais": ["azeitona"], "adaptada": false},
  {"titulo": "Lomo saltado rápido", "culinaria": "peruana", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "carne", "essenciais": ["batata", "cebola", "tomate", "shoyu", "arroz"], "opcionais": ["chimichurri"], "adaptada": false},
  {"titulo": "Ceviche de peixe com limão", "culinaria": "peruana", "refeicoes": ["almoco", "janta"], "minutos": 18, "principalId": "peixe", "essenciais": ["limao", "cebola", "batata-doce", "milho"], "opcionais": ["pimenta-dedo-de-moca"], "adaptada": false},
  {"titulo": "Arroz chaufa de frango", "culinaria": "peruana", "refeicoes": ["almoco", "janta"], "minutos": 22, "principalId": "frango", "essenciais": ["arroz-cozido", "ovo", "cheiro-verde", "shoyu"], "opcionais": ["cebolinha", "gengibre"], "adaptada": false},
  {"titulo": "Causa adaptada de atum", "culinaria": "peruana", "refeicoes": ["almoco", "janta"], "minutos": 20, "principalId": "atum", "essenciais": ["batata", "limao", "ovo", "abacate"], "opcionais": ["azeitona"], "adaptada": false},
  {"titulo": "Cuscuz com ovo", "culinaria": "brasileira do dia a dia", "refeicoes": ["cafe-da-manha"], "minutos": 12, "principalId": "cuscuz", "essenciais": ["ovo", "manteiga"], "opcionais": ["cafe", "queijo-minas"], "adaptada": false},
  {"titulo": "Tapioca de queijo coalho", "culinaria": "brasileira do dia a dia", "refeicoes": ["cafe-da-manha", "lanche"], "minutos": 10, "principalId": "tapioca", "essenciais": ["queijo-coalho"], "opcionais": ["polvilho", "coco-ralado"], "adaptada": false},
  {"titulo": "Mingau de aveia com banana", "culinaria": "brasileira do dia a dia", "refeicoes": ["cafe-da-manha"], "minutos": 10, "principalId": "aveia", "essenciais": ["leite", "banana", "canela"], "opcionais": ["leite-po"], "adaptada": false},
  {"titulo": "Pão com ovo mexido", "culinaria": "brasileira do dia a dia", "refeicoes": ["cafe-da-manha"], "minutos": 10, "principalId": "ovo", "essenciais": ["pao", "manteiga"], "opcionais": ["cafe"], "adaptada": false},
  {"titulo": "Vitamina de banana com aveia", "culinaria": "brasileira do dia a dia", "refeicoes": ["cafe-da-manha", "lanche"], "minutos": 8, "principalId": "banana", "essenciais": ["leite", "aveia", "mel"], "opcionais": ["pasta-amendoim", "mamao", "granola"], "adaptada": false},
  {"titulo": "Arroz com ovo e tomate", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta"], "minutos": 18, "principalId": "ovo", "essenciais": ["arroz", "tomate", "cebola", "alho"], "opcionais": ["milho-lata"], "adaptada": false},
  {"titulo": "Frango refogado com tomate", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "frango", "essenciais": ["tomate", "cebola", "alho", "arroz"], "opcionais": ["chimichurri", "caldo-galinha"], "adaptada": false},
  {"titulo": "Carne moída com batata", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "carne-moida", "essenciais": ["batata", "cebola", "alho", "tomate"], "opcionais": ["vagem", "caldo-carne", "chimichurri"], "adaptada": false},
  {"titulo": "Omelete de queijo e tomate", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta", "lanche"], "minutos": 12, "principalId": "ovo", "essenciais": ["queijo-mussarela", "tomate", "cheiro-verde"], "opcionais": ["ricota", "cebolinha"], "adaptada": false},
  {"titulo": "Arroz de forno de sobras adaptado", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "arroz-cozido", "essenciais": ["ovo", "queijo-mussarela", "cenoura", "ervilha"], "opcionais": ["palmito", "milho-lata", "azeitona"], "adaptada": false},
  {"titulo": "Sopa rápida de legumes e frango", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta"], "minutos": 28, "principalId": "frango", "essenciais": ["batata", "cenoura", "cebola", "alho"], "opcionais": ["chuchu", "vagem", "mandioquinha", "inhame", "caldo-galinha"], "adaptada": false},
  {"titulo": "Escondidinho rápido de carne moída", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "carne-moida", "essenciais": ["mandioca", "queijo-mussarela", "cebola"], "opcionais": ["frango-desfiado"], "adaptada": false},
  {"titulo": "Peixe grelhado com legumes", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta"], "minutos": 22, "principalId": "peixe", "essenciais": ["cenoura", "abobora", "limao", "alho"], "opcionais": ["brocolis", "couve-flor", "lemon-pepper"], "adaptada": false},
  {"titulo": "Salada de atum com grão-de-bico", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta", "lanche"], "minutos": 12, "principalId": "atum", "essenciais": ["grao-de-bico", "tomate", "cebola", "limao"], "opcionais": ["rucula", "azeitona"], "adaptada": false},
  {"titulo": "Wrap de frango com alface", "culinaria": "brasileira do dia a dia", "refeicoes": ["lanche"], "minutos": 15, "principalId": "frango", "essenciais": ["tapioca", "alface", "tomate", "requeijao"], "opcionais": ["frango-desfiado", "ricota"], "adaptada": false},
  {"titulo": "Sanduíche de sardinha com tomate", "culinaria": "brasileira do dia a dia", "refeicoes": ["lanche"], "minutos": 10, "principalId": "sardinha", "essenciais": ["pao", "tomate", "alface", "limao"], "opcionais": ["mostarda", "rucula"], "adaptada": false},
  {"titulo": "Bolinho rápido de arroz com queijo", "culinaria": "brasileira do dia a dia", "refeicoes": ["lanche"], "minutos": 20, "principalId": "arroz-cozido", "essenciais": ["ovo", "queijo-mussarela", "farinha-trigo", "cheiro-verde"], "opcionais": ["farinha-rosca"], "adaptada": false},
  {"titulo": "Pipoca temperada de páprica", "culinaria": "brasileira do dia a dia", "refeicoes": ["lanche"], "minutos": 10, "principalId": "milho-pipoca", "essenciais": ["azeite-oleo", "paprica-defumada", "sal"], "opcionais": ["lemon-pepper"], "adaptada": false},
  {"titulo": "Bolo de caneca de chocolate", "culinaria": "brasileira do dia a dia", "refeicoes": ["doce", "lanche"], "minutos": 8, "principalId": "farinha-trigo", "essenciais": ["chocolate", "ovo", "leite", "acucar", "fermento"], "opcionais": ["baunilha", "cafe", "fuba"], "adaptada": false},
  {"titulo": "Brigadeiro de colher", "culinaria": "brasileira do dia a dia", "refeicoes": ["doce"], "minutos": 15, "principalId": "leite-condensado", "essenciais": ["chocolate", "manteiga"], "opcionais": ["coco-ralado"], "adaptada": false},
  {"titulo": "Doce de banana com canela", "culinaria": "brasileira do dia a dia", "refeicoes": ["doce"], "minutos": 12, "principalId": "banana", "essenciais": ["acucar", "canela", "limao"], "opcionais": ["cravo"], "adaptada": false},
  {"titulo": "Mousse rápida de maracujá adaptada", "culinaria": "brasileira do dia a dia", "refeicoes": ["doce"], "minutos": 12, "principalId": "creme-de-leite", "essenciais": ["leite-condensado", "limao"], "opcionais": ["maracuja"], "adaptada": false},
  {"titulo": "Frango fitness com batata-doce", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta"], "minutos": 28, "principalId": "frango", "essenciais": ["batata-doce", "couve", "alho", "limao"], "opcionais": ["brocolis", "lemon-pepper"], "adaptada": false},
  {"titulo": "Omelete proteica de atum", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta", "lanche"], "minutos": 14, "principalId": "atum", "essenciais": ["ovo", "tomate", "cheiro-verde"], "opcionais": ["cebolinha"], "adaptada": false},
  {"titulo": "Salada proteica de frango e grão-de-bico", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta"], "minutos": 20, "principalId": "frango", "essenciais": ["grao-de-bico", "alface", "tomate", "limao"], "opcionais": ["peru", "rucula"], "adaptada": false},
  {"titulo": "Peixe fitness com cuscuz e legumes", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta"], "minutos": 24, "principalId": "peixe", "essenciais": ["cuscuz", "cenoura", "abobora", "limao"], "opcionais": ["vagem", "beterraba"], "adaptada": false},
  {"titulo": "Arroz integral de legumes com ovo", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta"], "minutos": 22, "principalId": "ovo", "essenciais": ["arroz", "cenoura", "ervilha", "couve"], "opcionais": ["quinoa", "brocolis"], "adaptada": false},
  {"titulo": "Panqueca de banana e aveia", "culinaria": "brasileira do dia a dia", "refeicoes": ["cafe-da-manha", "lanche"], "minutos": 12, "principalId": "banana", "essenciais": ["aveia", "ovo", "canela"], "opcionais": ["pasta-amendoim"], "adaptada": false},
  {"titulo": "Iogurte com frutas e castanha", "culinaria": "brasileira do dia a dia", "refeicoes": ["cafe-da-manha", "lanche"], "minutos": 8, "principalId": "iogurte", "essenciais": ["banana", "maca", "castanha", "mel"], "opcionais": ["morango", "uva", "pera", "manga", "melancia", "geleia"], "adaptada": false},
];

/**
 * Todas as receitas disponíveis para busca e combinação: a base
 * principal (109), a expansão do dia a dia brasileiro (64), o lote
 * da base aberta adaptado do Based Cooking (5), o lote das camadas
 * regional/fitness (12), os lotes 1 e 2 de cobertura (110: café,
 * lanche, embutidos, porco, sobras, legumes da feira, vegano e
 * regional simples) e as receitas dos ingredientes novos (10:
 * margarina, mexerica, banana-da-terra, farofa pronta e cará) —
 * 310 no total.
 */
export const RECEITAS: Recipe[] = [
  ...DEFINICOES.map(montar),
  ...RECEITAS_EXPANSAO,
  ...RECEITAS_BASE_ABERTA,
  ...RECEITAS_CAMADAS,
  ...RECEITAS_LOTES,
  ...RECEITAS_NOVOS_INGREDIENTES,
];
