/**
 * Base de receitas do Dá pra Fazer, com redação própria.
 *
 * Cobertura: uma receita de cada estado brasileiro e do DF, massas italianas
 * fáceis em destaque, quatro receitas de cada outra culinária listada e um
 * conjunto brasileiro do dia a dia. Versões rápidas de pratos tradicionais são
 * marcadas como adaptadas. Calorias e proteína são estimativas por porção.
 */
import type { Meal, Recipe, RecipeIngredient, Seasoning } from "../types.js";

/** Quantidades aproximadas padrão por ingrediente, para 2 porções. */
const QUANTIDADE_PADRAO: Record<string, [number, string]> = {
  frango: [400, "g"], carne: [400, "g"], "carne-moida": [400, "g"], peixe: [400, "g"],
  camarao: [300, "g"], ovo: [4, "unidades"], arroz: [1.5, "xícaras"], "arroz-cozido": [3, "xícaras"],
  macarrao: [250, "g"], cuscuz: [1.5, "xícaras"], feijao: [2, "xícaras"], tomate: [2, "unidades"],
  cebola: [1, "unidade"], alho: [3, "dentes"], batata: [3, "unidades"], leite: [2, "xícaras"],
  "azeite-oleo": [2, "colheres de sopa"], sal: [1, "colher de chá"],
};

/** Perfis de tempero por culinária, usados no espaço de temperos da receita. */
const TEMPEROS_POR_CULINARIA: Record<string, Seasoning[]> = {
  brasileira: [
    { nome: "sal", quantidade: "a gosto", momento: "durante o refogado", essencial: true, substituicao: "temperos prontos já têm sal; reduza o sal ao usar" },
    { nome: "colorau ou páprica defumada", quantidade: "1 colher de chá", momento: "no refogado, sem queimar", essencial: false, substituicao: "cúrcuma muda a cor e o sabor" },
    { nome: "pimenta-do-reino", quantidade: "a gosto", momento: "no fim", essencial: false, substituicao: "pimenta calabresa, com cuidado" },
  ],
  italiana: [
    { nome: "sal", quantidade: "na água da massa e a gosto", momento: "desde o começo", essencial: true, substituicao: "ajuste depois do queijo" },
    { nome: "orégano ou manjericão", quantidade: "1 colher de chá", momento: "no fim", essencial: false, substituicao: "cheiro-verde" },
    { nome: "pimenta calabresa", quantidade: "uma pitada", momento: "no azeite quente", essencial: false, substituicao: "pimenta-do-reino" },
  ],
  padrao: [
    { nome: "sal", quantidade: "a gosto", momento: "provando ao longo do preparo", essencial: true, substituicao: "shoyu já é salgado; reduza o sal" },
    { nome: "alho e cebola", quantidade: "a gosto", momento: "na base do refogado", essencial: false, substituicao: "tempero Edu Guedes ou Ana Maria, reduzindo o sal" },
  ],
};

/** Estimativa simples de energia e proteína conforme o ingrediente principal. */
function estimativas(principalId: string): [number, number] {
  if (["frango", "peixe", "camarao", "atum", "sardinha", "bacalhau", "tambaqui", "pacu"].includes(principalId)) return [420, 34];
  if (["carne", "carne-moida", "carne-de-sol", "linguica", "bacon"].includes(principalId)) return [560, 32];
  if (["ovo", "iogurte"].includes(principalId)) return [340, 20];
  if (["feijao", "feijao-fradinho", "lentilha", "grao-de-bico"].includes(principalId)) return [430, 18];
  if (["macarrao", "arroz", "cuscuz", "tapioca"].includes(principalId)) return [480, 13];
  return [380, 12];
}

interface ReceitaCurta {
  titulo: string; culinaria: string; uf?: string; refeicoes: Meal[]; minutos: number;
  principalId: string; essenciais: string[]; opcionais: string[]; adaptada: boolean;
}

/** Expande a definição curta em uma receita completa e consistente. */
function montar(r: ReceitaCurta): Recipe {
  const ids = [r.principalId, ...r.essenciais.filter((id) => id !== r.principalId)];
  const ingredientes: RecipeIngredient[] = [
    ...ids.map((id) => {
      const [quantidade, unidade] = QUANTIDADE_PADRAO[id] ?? [1, "porção"];
      return { ingredienteId: id, quantidade, unidade, essencial: true };
    }),
    ...r.opcionais.map((id) => {
      const [quantidade, unidade] = QUANTIDADE_PADRAO[id] ?? [1, "porção"];
      return { ingredienteId: id, quantidade, unidade, essencial: false };
    }),
  ];
  const [calorias, proteina] = estimativas(r.principalId);
  const temperos = TEMPEROS_POR_CULINARIA[r.culinaria.startsWith("brasileira") ? "brasileira" : r.culinaria] ?? TEMPEROS_POR_CULINARIA.padrao!;
  return {
    id: r.titulo.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-"),
    titulo: r.titulo, culinaria: r.culinaria, ...(r.uf ? { uf: r.uf } : {}),
    refeicoes: r.refeicoes, minutos: r.minutos, porcoes: 2,
    dificuldade: r.minutos <= 20 ? "facil" : "media", panelas: r.minutos <= 15 ? 1 : 2,
    principalId: r.principalId, ingredientes, temperos,
    passos: [
      "Separe e prepare todos os ingredientes antes de ligar o fogo; isso evita correria no meio do preparo.",
      "Aqueça a panela, refogue a base aromática e os temperos indicados, sem deixar queimar.",
      "Junte o ingrediente principal e os demais itens na ordem do mais demorado para o mais rápido, ajustando sal e líquidos aos poucos.",
      "Cozinhe até o ponto seguro do ingrediente principal, prove, ajuste o tempero e sirva em seguida.",
    ],
    caloriasEstimadas: calorias, proteinaEstimadaGramas: proteina,
    versaoAdaptada: r.adaptada,
    ...(r.adaptada ? { observacao: "Versão rápida adaptada para o dia a dia; o preparo tradicional pode ser diferente e mais demorado." } : {}),
  };
}

const DEFINICOES: ReceitaCurta[] = [

  {"titulo": "Tacacá rápido", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "camarao", "essenciais": ["tucupi", "jambu", "alho"], "opcionais": ["cheiro-verde"], "adaptada": true, "uf": "AC"},
  {"titulo": "Sururu no leite de coco", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "sururu", "essenciais": ["leite-coco", "tomate", "cebola", "pimentao"], "opcionais": ["cheiro-verde"], "adaptada": false, "uf": "AL"},
  {"titulo": "Camarão no bafo", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 20, "principalId": "camarao", "essenciais": ["alho", "limao", "azeite-oleo"], "opcionais": ["cheiro-verde"], "adaptada": false, "uf": "AP"},
  {"titulo": "Tambaqui assado com vinagrete", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 35, "principalId": "tambaqui", "essenciais": ["tomate", "cebola", "limao"], "opcionais": ["farinha-mandioca"], "adaptada": false, "uf": "AM"},
  {"titulo": "Moqueca baiana de peixe", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "peixe", "essenciais": ["leite-coco", "dende", "tomate", "cebola", "pimentao"], "opcionais": ["cheiro-verde"], "adaptada": false, "uf": "BA"},
  {"titulo": "Baião de dois rápido", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "feijao-fradinho", "essenciais": ["arroz", "queijo-coalho", "cebola", "alho"], "opcionais": ["cheiro-verde"], "adaptada": false, "uf": "CE"},
  {"titulo": "Galinhada brasiliense", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 35, "principalId": "frango", "essenciais": ["arroz", "tomate", "cebola", "alho"], "opcionais": ["cheiro-verde"], "adaptada": false, "uf": "DF"},
  {"titulo": "Moqueca capixaba", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "peixe", "essenciais": ["tomate", "cebola", "cheiro-verde", "azeite-oleo"], "opcionais": ["arroz"], "adaptada": false, "uf": "ES"},
  {"titulo": "Galinhada com pequi", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 35, "principalId": "frango", "essenciais": ["arroz", "pequi", "cebola", "alho"], "opcionais": ["cheiro-verde"], "adaptada": false, "uf": "GO"},
  {"titulo": "Arroz de cuxá com camarão", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "camarao", "essenciais": ["arroz", "cuxa", "alho", "cebola"], "opcionais": [], "adaptada": false, "uf": "MA"},
  {"titulo": "Pacu assado na brasa de frigideira", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "pacu", "essenciais": ["limao", "alho", "azeite-oleo"], "opcionais": ["farinha-mandioca"], "adaptada": true, "uf": "MT"},
  {"titulo": "Sobá de Campo Grande", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "carne", "essenciais": ["macarrao", "ovo", "cebola", "shoyu"], "opcionais": ["cheiro-verde"], "adaptada": false, "uf": "MS"},
  {"titulo": "Frango com quiabo", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 35, "principalId": "frango", "essenciais": ["quiabo", "tomate", "cebola", "alho"], "opcionais": ["arroz"], "adaptada": false, "uf": "MG"},
  {"titulo": "Pato no tucupi adaptado com frango", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 35, "principalId": "frango", "essenciais": ["tucupi", "jambu", "alho"], "opcionais": ["arroz"], "adaptada": true, "uf": "PA"},
  {"titulo": "Rubacão paraibano", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "feijao-fradinho", "essenciais": ["arroz", "queijo-coalho", "leite", "cebola"], "opcionais": [], "adaptada": false, "uf": "PB"},
  {"titulo": "Barreado rápido de panela", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 40, "principalId": "carne", "essenciais": ["cebola", "alho", "tomate", "farinha-mandioca"], "opcionais": ["banana"], "adaptada": true, "uf": "PR"},
  {"titulo": "Macaxeira com carne de sol", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "carne-de-sol", "essenciais": ["mandioca", "cebola", "manteiga"], "opcionais": [], "adaptada": false, "uf": "PE"},
  {"titulo": "Maria Isabel piauiense", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "carne-de-sol", "essenciais": ["arroz", "cebola", "alho", "pimentao"], "opcionais": ["cheiro-verde"], "adaptada": false, "uf": "PI"},
  {"titulo": "Feijoada rápida de frigideira", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 35, "principalId": "feijao", "essenciais": ["linguica", "couve", "limao", "alho"], "opcionais": ["farinha-mandioca"], "adaptada": true, "uf": "RJ"},
  {"titulo": "Ginga com tapioca", "culinaria": "brasileira", "refeicoes": ["almoco", "janta", "lanche"], "minutos": 20, "principalId": "peixe", "essenciais": ["tapioca", "limao", "alho"], "opcionais": [], "adaptada": false, "uf": "RN"},
  {"titulo": "Arroz de carreteiro", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "carne-de-sol", "essenciais": ["arroz", "cebola", "alho", "tomate"], "opcionais": ["cheiro-verde"], "adaptada": false, "uf": "RS"},
  {"titulo": "Caldeirada de tambaqui", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "tambaqui", "essenciais": ["tomate", "cebola", "pimentao", "cheiro-verde"], "opcionais": ["arroz"], "adaptada": false, "uf": "RO"},
  {"titulo": "Paçoca de carne seca com banana", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "carne-de-sol", "essenciais": ["farinha-mandioca", "banana", "cebola"], "opcionais": [], "adaptada": false, "uf": "RR"},
  {"titulo": "Pirão de peixe catarinense", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "peixe", "essenciais": ["farinha-mandioca", "tomate", "cebola", "cheiro-verde"], "opcionais": [], "adaptada": false, "uf": "SC"},
  {"titulo": "Virado paulista rápido", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "feijao", "essenciais": ["ovo", "couve", "farinha-mandioca", "linguica"], "opcionais": ["banana"], "adaptada": true, "uf": "SP"},
  {"titulo": "Moqueca sergipana de camarão", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "camarao", "essenciais": ["leite-coco", "tomate", "cebola", "pimentao"], "opcionais": ["arroz"], "adaptada": false, "uf": "SE"},
  {"titulo": "Chambari rápido", "culinaria": "brasileira", "refeicoes": ["almoco", "janta"], "minutos": 40, "principalId": "carne", "essenciais": ["tomate", "cebola", "alho", "cheiro-verde"], "opcionais": ["arroz"], "adaptada": true, "uf": "TO"},
  {"titulo": "Espaguete alho e óleo", "culinaria": "italiana", "refeicoes": ["almoco", "janta"], "minutos": 15, "principalId": "macarrao", "essenciais": ["alho", "azeite-oleo"], "opcionais": ["pimenta-calabresa", "queijo-parmesao"], "adaptada": false},
  {"titulo": "Macarrão ao molho de tomate e manjericão", "culinaria": "italiana", "refeicoes": ["almoco", "janta"], "minutos": 20, "principalId": "macarrao", "essenciais": ["molho-tomate", "alho", "azeite-oleo"], "opcionais": ["manjericao", "queijo-parmesao"], "adaptada": false},
  {"titulo": "Penne com frango e tomate", "culinaria": "italiana", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "frango", "essenciais": ["macarrao", "tomate", "cebola", "alho"], "opcionais": ["queijo-parmesao"], "adaptada": false},
  {"titulo": "Carbonara adaptada sem creme", "culinaria": "italiana", "refeicoes": ["almoco", "janta"], "minutos": 20, "principalId": "macarrao", "essenciais": ["ovo", "bacon", "queijo-parmesao", "alho"], "opcionais": [], "adaptada": true},
  {"titulo": "Macarrão com atum e limão", "culinaria": "italiana", "refeicoes": ["almoco", "janta"], "minutos": 15, "principalId": "atum", "essenciais": ["macarrao", "limao", "alho", "azeite-oleo"], "opcionais": ["cheiro-verde"], "adaptada": false},
  {"titulo": "Puttanesca de sardinha", "culinaria": "italiana", "refeicoes": ["almoco", "janta"], "minutos": 20, "principalId": "sardinha", "essenciais": ["macarrao", "molho-tomate", "alho", "azeite-oleo"], "opcionais": ["pimenta-calabresa"], "adaptada": true},
  {"titulo": "Macarrão cremoso de cogumelos", "culinaria": "italiana", "refeicoes": ["almoco", "janta"], "minutos": 20, "principalId": "cogumelo", "essenciais": ["macarrao", "creme-de-leite", "alho", "manteiga"], "opcionais": ["queijo-parmesao"], "adaptada": false},
  {"titulo": "Macarrão com abobrinha e limão", "culinaria": "italiana", "refeicoes": ["almoco", "janta"], "minutos": 18, "principalId": "macarrao", "essenciais": ["abobora", "limao", "alho", "azeite-oleo"], "opcionais": ["queijo-parmesao"], "adaptada": true},
  {"titulo": "Macarrão à bolonhesa rápida", "culinaria": "italiana", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "carne-moida", "essenciais": ["macarrao", "molho-tomate", "cebola", "cenoura", "alho"], "opcionais": ["queijo-parmesao"], "adaptada": false},
  {"titulo": "Yakisoba de frango", "culinaria": "japonesa", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "frango", "essenciais": ["macarrao", "cenoura", "couve", "shoyu"], "opcionais": [], "adaptada": false},
  {"titulo": "Missoshiro adaptado de legumes", "culinaria": "japonesa", "refeicoes": ["almoco", "janta"], "minutos": 15, "principalId": "cogumelo", "essenciais": ["cenoura", "cebola", "shoyu", "cheiro-verde"], "opcionais": [], "adaptada": false},
  {"titulo": "Arroz frito japonês com ovo", "culinaria": "japonesa", "refeicoes": ["almoco", "janta"], "minutos": 15, "principalId": "ovo", "essenciais": ["arroz-cozido", "cenoura", "ervilha", "shoyu"], "opcionais": [], "adaptada": false},
  {"titulo": "Salmão de frigideira com shoyu e limão", "culinaria": "japonesa", "refeicoes": ["almoco", "janta"], "minutos": 18, "principalId": "peixe", "essenciais": ["shoyu", "limao", "alho", "arroz"], "opcionais": [], "adaptada": false},
  {"titulo": "Tacos rápidos de carne moída", "culinaria": "mexicana", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "carne-moida", "essenciais": ["tapioca", "tomate", "alface", "queijo-mussarela"], "opcionais": [], "adaptada": false},
  {"titulo": "Quesadilla de frango", "culinaria": "mexicana", "refeicoes": ["almoco", "janta"], "minutos": 15, "principalId": "frango", "essenciais": ["tapioca", "queijo-mussarela", "pimentao", "cebola"], "opcionais": [], "adaptada": false},
  {"titulo": "Guacamole com torradas", "culinaria": "mexicana", "refeicoes": ["almoco", "janta"], "minutos": 12, "principalId": "abacate", "essenciais": ["tomate", "cebola", "limao", "pao"], "opcionais": [], "adaptada": false},
  {"titulo": "Chili rápido de feijão e carne", "culinaria": "mexicana", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "carne-moida", "essenciais": ["feijao", "molho-tomate", "pimentao", "cebola"], "opcionais": [], "adaptada": false},
  {"titulo": "Esfiha aberta rápida de carne", "culinaria": "árabe/libanesa", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "carne-moida", "essenciais": ["farinha-trigo", "tomate", "cebola", "limao"], "opcionais": [], "adaptada": false},
  {"titulo": "Homus de grão-de-bico", "culinaria": "árabe/libanesa", "refeicoes": ["almoco", "janta", "lanche"], "minutos": 12, "principalId": "grao-de-bico", "essenciais": ["limao", "alho", "azeite-oleo", "pao"], "opcionais": [], "adaptada": false},
  {"titulo": "Tabule de cuscuz", "culinaria": "árabe/libanesa", "refeicoes": ["almoco", "janta"], "minutos": 15, "principalId": "cuscuz", "essenciais": ["tomate", "pepino", "cheiro-verde", "limao"], "opcionais": [], "adaptada": false},
  {"titulo": "Frango com arroz de lentilha", "culinaria": "árabe/libanesa", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "frango", "essenciais": ["arroz", "lentilha", "cebola", "alho"], "opcionais": [], "adaptada": false},
  {"titulo": "Frango ao curry rápido", "culinaria": "indiana", "refeicoes": ["almoco", "janta"], "minutos": 28, "principalId": "frango", "essenciais": ["leite-coco", "tomate", "cebola", "arroz"], "opcionais": [], "adaptada": false},
  {"titulo": "Lentilha temperada com arroz", "culinaria": "indiana", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "lentilha", "essenciais": ["arroz", "tomate", "cebola", "alho"], "opcionais": [], "adaptada": false},
  {"titulo": "Grão-de-bico ao curry", "culinaria": "indiana", "refeicoes": ["almoco", "janta"], "minutos": 22, "principalId": "grao-de-bico", "essenciais": ["molho-tomate", "cebola", "leite-coco", "arroz"], "opcionais": [], "adaptada": false},
  {"titulo": "Ovos ao curry com tomate", "culinaria": "indiana", "refeicoes": ["almoco", "janta"], "minutos": 18, "principalId": "ovo", "essenciais": ["molho-tomate", "cebola", "arroz", "cheiro-verde"], "opcionais": [], "adaptada": false},
  {"titulo": "Pad thai adaptado de frango", "culinaria": "tailandesa", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "frango", "essenciais": ["macarrao", "ovo", "amendoim", "limao", "shoyu"], "opcionais": [], "adaptada": false},
  {"titulo": "Curry verde rápido de camarão", "culinaria": "tailandesa", "refeicoes": ["almoco", "janta"], "minutos": 22, "principalId": "camarao", "essenciais": ["leite-coco", "pimentao", "arroz", "limao"], "opcionais": [], "adaptada": false},
  {"titulo": "Arroz frito tailandês com abacaxi", "culinaria": "tailandesa", "refeicoes": ["almoco", "janta"], "minutos": 20, "principalId": "arroz-cozido", "essenciais": ["ovo", "cenoura", "castanha", "shoyu"], "opcionais": [], "adaptada": false},
  {"titulo": "Salada de pepino e amendoim", "culinaria": "tailandesa", "refeicoes": ["almoco", "janta", "lanche"], "minutos": 12, "principalId": "pepino", "essenciais": ["amendoim", "limao", "cenoura", "cheiro-verde"], "opcionais": [], "adaptada": false},
  {"titulo": "Frango xadrez rápido", "culinaria": "chinesa", "refeicoes": ["almoco", "janta"], "minutos": 22, "principalId": "frango", "essenciais": ["pimentao", "cebola", "amendoim", "shoyu", "arroz"], "opcionais": [], "adaptada": false},
  {"titulo": "Arroz chop suey de legumes", "culinaria": "chinesa", "refeicoes": ["almoco", "janta"], "minutos": 18, "principalId": "arroz-cozido", "essenciais": ["ovo", "cenoura", "ervilha", "shoyu"], "opcionais": [], "adaptada": false},
  {"titulo": "Macarrão chinês de carne e couve", "culinaria": "chinesa", "refeicoes": ["almoco", "janta"], "minutos": 20, "principalId": "carne", "essenciais": ["macarrao", "couve", "cenoura", "shoyu"], "opcionais": [], "adaptada": false},
  {"titulo": "Omelete chinês de cebolinha", "culinaria": "chinesa", "refeicoes": ["almoco", "janta"], "minutos": 12, "principalId": "ovo", "essenciais": ["cheiro-verde", "shoyu", "arroz-cozido"], "opcionais": [], "adaptada": false},
  {"titulo": "Bibimbap rápido de carne moída", "culinaria": "coreana", "refeicoes": ["almoco", "janta"], "minutos": 28, "principalId": "carne-moida", "essenciais": ["arroz", "cenoura", "espinafre", "ovo", "shoyu"], "opcionais": [], "adaptada": false},
  {"titulo": "Frango coreano apimentado", "culinaria": "coreana", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "frango", "essenciais": ["shoyu", "alho", "arroz", "cheiro-verde"], "opcionais": [], "adaptada": false},
  {"titulo": "Panqueca coreana de legumes", "culinaria": "coreana", "refeicoes": ["almoco", "janta"], "minutos": 18, "principalId": "farinha-trigo", "essenciais": ["cenoura", "couve", "ovo", "shoyu"], "opcionais": [], "adaptada": false},
  {"titulo": "Arroz coreano com atum e ovo", "culinaria": "coreana", "refeicoes": ["almoco", "janta"], "minutos": 18, "principalId": "atum", "essenciais": ["arroz-cozido", "ovo", "shoyu", "cheiro-verde"], "opcionais": [], "adaptada": false},
  {"titulo": "Omelete francesa de ervas", "culinaria": "francesa", "refeicoes": ["almoco", "janta"], "minutos": 12, "principalId": "ovo", "essenciais": ["manteiga", "cheiro-verde", "pao"], "opcionais": [], "adaptada": false},
  {"titulo": "Frango ao molho de mostarda adaptado", "culinaria": "francesa", "refeicoes": ["almoco", "janta"], "minutos": 28, "principalId": "frango", "essenciais": ["creme-de-leite", "cebola", "alho", "arroz"], "opcionais": [], "adaptada": false},
  {"titulo": "Ratatouille rápido de frigideira", "culinaria": "francesa", "refeicoes": ["almoco", "janta"], "minutos": 28, "principalId": "abobora", "essenciais": ["tomate", "pimentao", "cebola", "alho"], "opcionais": [], "adaptada": false},
  {"titulo": "Sopa cremosa de batata e alho", "culinaria": "francesa", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "batata", "essenciais": ["leite", "alho", "cebola", "manteiga"], "opcionais": [], "adaptada": false},
  {"titulo": "Tortilla espanhola de batata", "culinaria": "espanhola", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "batata", "essenciais": ["ovo", "cebola", "azeite-oleo"], "opcionais": [], "adaptada": false},
  {"titulo": "Paella rápida de frango", "culinaria": "espanhola", "refeicoes": ["almoco", "janta"], "minutos": 35, "principalId": "frango", "essenciais": ["arroz", "pimentao", "ervilha", "tomate"], "opcionais": [], "adaptada": false},
  {"titulo": "Camarão ao alho espanhol", "culinaria": "espanhola", "refeicoes": ["almoco", "janta"], "minutos": 15, "principalId": "camarao", "essenciais": ["alho", "azeite-oleo", "pao", "limao"], "opcionais": [], "adaptada": false},
  {"titulo": "Arroz espanhol de legumes", "culinaria": "espanhola", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "arroz", "essenciais": ["pimentao", "cenoura", "ervilha", "tomate"], "opcionais": [], "adaptada": false},
  {"titulo": "Bacalhau à brás adaptado", "culinaria": "portuguesa", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "bacalhau", "essenciais": ["batata", "ovo", "cebola", "azeite-oleo"], "opcionais": [], "adaptada": false},
  {"titulo": "Arroz de polvo adaptado com camarão", "culinaria": "portuguesa", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "camarao", "essenciais": ["arroz", "tomate", "cebola", "alho"], "opcionais": [], "adaptada": false},
  {"titulo": "Sopa portuguesa de legumes", "culinaria": "portuguesa", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "batata", "essenciais": ["cenoura", "couve", "feijao", "cebola"], "opcionais": [], "adaptada": false},
  {"titulo": "Frango à portuguesa de frigideira", "culinaria": "portuguesa", "refeicoes": ["almoco", "janta"], "minutos": 28, "principalId": "frango", "essenciais": ["tomate", "pimentao", "cebola", "batata"], "opcionais": [], "adaptada": false},
  {"titulo": "Lomo saltado rápido", "culinaria": "peruana", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "carne", "essenciais": ["batata", "cebola", "tomate", "shoyu", "arroz"], "opcionais": [], "adaptada": false},
  {"titulo": "Ceviche de peixe com limão", "culinaria": "peruana", "refeicoes": ["almoco", "janta"], "minutos": 18, "principalId": "peixe", "essenciais": ["limao", "cebola", "batata-doce", "milho"], "opcionais": [], "adaptada": false},
  {"titulo": "Arroz chaufa de frango", "culinaria": "peruana", "refeicoes": ["almoco", "janta"], "minutos": 22, "principalId": "frango", "essenciais": ["arroz-cozido", "ovo", "cheiro-verde", "shoyu"], "opcionais": [], "adaptada": false},
  {"titulo": "Causa adaptada de atum", "culinaria": "peruana", "refeicoes": ["almoco", "janta"], "minutos": 20, "principalId": "atum", "essenciais": ["batata", "limao", "ovo", "abacate"], "opcionais": [], "adaptada": false},
  {"titulo": "Cuscuz com ovo", "culinaria": "brasileira do dia a dia", "refeicoes": ["cafe-da-manha"], "minutos": 12, "principalId": "cuscuz", "essenciais": ["ovo", "manteiga"], "opcionais": [], "adaptada": false},
  {"titulo": "Tapioca de queijo coalho", "culinaria": "brasileira do dia a dia", "refeicoes": ["cafe-da-manha", "lanche"], "minutos": 10, "principalId": "tapioca", "essenciais": ["queijo-coalho"], "opcionais": [], "adaptada": false},
  {"titulo": "Mingau de aveia com banana", "culinaria": "brasileira do dia a dia", "refeicoes": ["cafe-da-manha"], "minutos": 10, "principalId": "aveia", "essenciais": ["leite", "banana", "canela"], "opcionais": [], "adaptada": false},
  {"titulo": "Pão com ovo mexido", "culinaria": "brasileira do dia a dia", "refeicoes": ["cafe-da-manha"], "minutos": 10, "principalId": "ovo", "essenciais": ["pao", "manteiga"], "opcionais": [], "adaptada": false},
  {"titulo": "Vitamina de banana com aveia", "culinaria": "brasileira do dia a dia", "refeicoes": ["cafe-da-manha", "lanche"], "minutos": 8, "principalId": "banana", "essenciais": ["leite", "aveia", "mel"], "opcionais": [], "adaptada": false},
  {"titulo": "Arroz com ovo e tomate", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta"], "minutos": 18, "principalId": "ovo", "essenciais": ["arroz", "tomate", "cebola", "alho"], "opcionais": [], "adaptada": false},
  {"titulo": "Frango refogado com tomate", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "frango", "essenciais": ["tomate", "cebola", "alho", "arroz"], "opcionais": [], "adaptada": false},
  {"titulo": "Carne moída com batata", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "carne-moida", "essenciais": ["batata", "cebola", "alho", "tomate"], "opcionais": [], "adaptada": false},
  {"titulo": "Omelete de queijo e tomate", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta", "lanche"], "minutos": 12, "principalId": "ovo", "essenciais": ["queijo-mussarela", "tomate", "cheiro-verde"], "opcionais": [], "adaptada": false},
  {"titulo": "Arroz de forno de sobras adaptado", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta"], "minutos": 25, "principalId": "arroz-cozido", "essenciais": ["ovo", "queijo-mussarela", "cenoura", "ervilha"], "opcionais": [], "adaptada": false},
  {"titulo": "Sopa rápida de legumes e frango", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta"], "minutos": 28, "principalId": "frango", "essenciais": ["batata", "cenoura", "cebola", "alho"], "opcionais": [], "adaptada": false},
  {"titulo": "Escondidinho rápido de carne moída", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta"], "minutos": 30, "principalId": "carne-moida", "essenciais": ["mandioca", "queijo-mussarela", "cebola"], "opcionais": [], "adaptada": false},
  {"titulo": "Peixe grelhado com legumes", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta"], "minutos": 22, "principalId": "peixe", "essenciais": ["cenoura", "abobora", "limao", "alho"], "opcionais": [], "adaptada": false},
  {"titulo": "Salada de atum com grão-de-bico", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta", "lanche"], "minutos": 12, "principalId": "atum", "essenciais": ["grao-de-bico", "tomate", "cebola", "limao"], "opcionais": [], "adaptada": false},
  {"titulo": "Wrap de frango com alface", "culinaria": "brasileira do dia a dia", "refeicoes": ["lanche"], "minutos": 15, "principalId": "frango", "essenciais": ["tapioca", "alface", "tomate", "requeijao"], "opcionais": [], "adaptada": false},
  {"titulo": "Sanduíche de sardinha com tomate", "culinaria": "brasileira do dia a dia", "refeicoes": ["lanche"], "minutos": 10, "principalId": "sardinha", "essenciais": ["pao", "tomate", "alface", "limao"], "opcionais": [], "adaptada": false},
  {"titulo": "Bolinho rápido de arroz com queijo", "culinaria": "brasileira do dia a dia", "refeicoes": ["lanche"], "minutos": 20, "principalId": "arroz-cozido", "essenciais": ["ovo", "queijo-mussarela", "farinha-trigo", "cheiro-verde"], "opcionais": [], "adaptada": false},
  {"titulo": "Pipoca temperada de páprica", "culinaria": "brasileira do dia a dia", "refeicoes": ["lanche"], "minutos": 10, "principalId": "milho", "essenciais": ["azeite-oleo", "paprica-defumada", "sal"], "opcionais": [], "adaptada": false},
  {"titulo": "Bolo de caneca de chocolate", "culinaria": "brasileira do dia a dia", "refeicoes": ["doce", "lanche"], "minutos": 8, "principalId": "farinha-trigo", "essenciais": ["chocolate", "ovo", "leite", "acucar", "fermento"], "opcionais": [], "adaptada": false},
  {"titulo": "Brigadeiro de colher", "culinaria": "brasileira do dia a dia", "refeicoes": ["doce"], "minutos": 15, "principalId": "leite-condensado", "essenciais": ["chocolate", "manteiga"], "opcionais": [], "adaptada": false},
  {"titulo": "Doce de banana com canela", "culinaria": "brasileira do dia a dia", "refeicoes": ["doce"], "minutos": 12, "principalId": "banana", "essenciais": ["acucar", "canela", "limao"], "opcionais": [], "adaptada": false},
  {"titulo": "Mousse rápida de maracujá adaptada", "culinaria": "brasileira do dia a dia", "refeicoes": ["doce"], "minutos": 12, "principalId": "creme-de-leite", "essenciais": ["leite-condensado", "limao"], "opcionais": [], "adaptada": false},
  {"titulo": "Frango fitness com batata-doce", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta"], "minutos": 28, "principalId": "frango", "essenciais": ["batata-doce", "couve", "alho", "limao"], "opcionais": [], "adaptada": false},
  {"titulo": "Omelete proteica de atum", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta", "lanche"], "minutos": 14, "principalId": "atum", "essenciais": ["ovo", "tomate", "cheiro-verde"], "opcionais": [], "adaptada": false},
  {"titulo": "Salada proteica de frango e grão-de-bico", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta"], "minutos": 20, "principalId": "frango", "essenciais": ["grao-de-bico", "alface", "tomate", "limao"], "opcionais": [], "adaptada": false},
  {"titulo": "Peixe fitness com cuscuz e legumes", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta"], "minutos": 24, "principalId": "peixe", "essenciais": ["cuscuz", "cenoura", "abobora", "limao"], "opcionais": [], "adaptada": false},
  {"titulo": "Arroz integral de legumes com ovo", "culinaria": "brasileira do dia a dia", "refeicoes": ["almoco", "janta"], "minutos": 22, "principalId": "ovo", "essenciais": ["arroz", "cenoura", "ervilha", "couve"], "opcionais": [], "adaptada": false},
  {"titulo": "Panqueca de banana e aveia", "culinaria": "brasileira do dia a dia", "refeicoes": ["cafe-da-manha", "lanche"], "minutos": 12, "principalId": "banana", "essenciais": ["aveia", "ovo", "canela"], "opcionais": [], "adaptada": false},
  {"titulo": "Iogurte com frutas e castanha", "culinaria": "brasileira do dia a dia", "refeicoes": ["cafe-da-manha", "lanche"], "minutos": 8, "principalId": "iogurte", "essenciais": ["banana", "maca", "castanha", "mel"], "opcionais": [], "adaptada": false},
];

/** Todas as receitas disponíveis para busca e combinação. */
export const RECEITAS: Recipe[] = DEFINICOES.map(montar);
