/**
 * Expansão do catálogo: receitas do dia a dia brasileiro e combinações
 * comuns de geladeira (ovo, frango, arroz, feijão, macarrão, carne moída,
 * batata, cenoura, tomate, queijo, leite, farinha, cuscuz, tapioca,
 * banana...), com redação própria.
 *
 * Mesmo formato de recipes.ts: a definição curta guarda título,
 * ingredientes e tempo; passos, temperos, panelas e dificuldade próprios
 * de cada prato moram em detalhes-expansao.ts. Quantidades são para a base
 * de 2 porções e vêm do catálogo de ingredients.ts (quantidadeExemplo e
 * unidade de cada item), para nunca divergir da unidade que a interface
 * mostra. Calorias e proteína são estimativas por porção somadas dos
 * ingredientes essenciais, nunca promessa de resultado.
 *
 * Integração: somar RECEITAS_EXPANSAO à lista principal e acrescentar
 * FOTOS_PRATO_EXPANSAO ao conjunto de fotos próprias por prato.
 */
import type { Meal, Recipe, RecipeIngredient } from "../types.js";
import { INGREDIENTE_POR_ID } from "./ingredients.js";
import { DETALHES_EXPANSAO } from "./detalhes-expansao.js";

/**
 * Estimativa de energia e proteína da quantidade padrão de cada
 * ingrediente usado nesta expansão (total para 2 porções, antes de
 * dividir), nos mesmos valores aproximados da base principal: servem
 * para comparar receitas entre si, não para contar caloria com precisão.
 * Temperos secos entram com zero porque a quantidade não muda o total.
 */
const NUTRICAO_PADRAO: Record<string, [number, number]> = {
  frango: [520, 92], "carne-moida": [625, 65], carne: [625, 65],
  linguica: [450, 21], presunto: [145, 16], bacon: [450, 12],
  peixe: [360, 60], sardinha: [420, 48], atum: [360, 52], ovo: [280, 24],
  leite: [225, 12], "queijo-mussarela": [360, 26], "queijo-coalho": [384, 26],
  "queijo-parmesao": [210, 18], requeijao: [180, 6], "creme-de-leite": [460, 4],
  manteiga: [200, 0], iogurte: [210, 12], "leite-condensado": [1280, 32],
  acem: [760, 100], "peito-frango": [660, 124], "coxa-frango": [720, 84],
  sobrecoxa: [760, 80], "asa-frango": [800, 72], "frango-desfiado": [440, 70],
  tilapia: [384, 78], "queijo-minas": [318, 21], "queijo-prato": [420, 27],
  tomate: [44, 2], cebola: [44, 1], alho: [13, 1], batata: [350, 9],
  "batata-doce": [360, 6], cenoura: [50, 1], abobora: [120, 2],
  pimentao: [31, 1], "cheiro-verde": [10, 1], limao: [34, 1],
  banana: [210, 2], maca: [95, 0], alface: [15, 1], couve: [50, 4],
  milho: [260, 9], ervilha: [120, 8], abobrinha: [66, 5],
  berinjela: [60, 2], chuchu: [48, 2], vagem: [62, 4], brocolis: [85, 7],
  cebolinha: [10, 1], mamao: [170, 2],
  arroz: [666, 13], "arroz-cozido": [500, 10], macarrao: [700, 26],
  cuscuz: [430, 9], "farinha-trigo": [455, 12], "farinha-mandioca": [290, 1],
  tapioca: [280, 0], feijao: [460, 30], "feijao-fradinho": [440, 28],
  aveia: [180, 6], pao: [320, 12], acucar: [192, 0], mel: [128, 0],
  cafe: [0, 0], "molho-tomate": [120, 4], "azeite-oleo": [240, 0],
  chocolate: [200, 4], cacau: [90, 8], fermento: [0, 0],
  "feijao-preto": [454, 30], "feijao-carioca": [460, 30], fuba: [360, 7],
  polvilho: [340, 1], "amido-milho": [120, 0], "farinha-rosca": [420, 14],
  "macarrao-instantaneo": [760, 18], "milho-lata": [180, 5],
  azeitona: [80, 0], mostarda: [20, 1], "pasta-amendoim": [380, 16],
  "coco-ralado": [180, 2], cogumelo: [44, 6],
  sal: [0, 0], "pimenta-reino": [0, 0], colorau: [0, 0], cominho: [0, 0],
  oregano: [0, 0], manjericao: [2, 0], curcuma: [0, 0], canela: [0, 0],
  louro: [0, 0], alecrim: [0, 0], "paprica-doce": [0, 0],
  "noz-moscada": [0, 0], "lemon-pepper": [0, 0], baunilha: [0, 0],
};

/**
 * Estimativa por porção somando os ingredientes essenciais (principal e
 * acompanhamentos; opcionais ficam fora porque nem sempre entram) e
 * dividindo pelas porções base, igual à base principal.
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
 * Substitutos explícitos e coerentes por ingrediente genérico, nos mesmos
 * termos da base principal: marcar o substituto (peito de frango,
 * tilápia) satisfaz o item genérico (frango, peixe) — e só ele. Nada de
 * equivalência automática entre cortes ou espécies distintos.
 */
const SUBSTITUTOS: Record<string, string[]> = {
  carne: ["contrafile", "alcatra", "patinho", "acem", "musculo", "costela-bovina", "fraldinha", "picanha", "file-mignon"],
  frango: ["frango-inteiro", "peito-frango", "coxa-frango", "sobrecoxa", "asa-frango"],
  peixe: ["tilapia", "pescada", "salmao", "pirarucu"],
  presunto: ["peito-peru-fatiado", "mortadela"],
  linguica: ["paio"],
  "queijo-mussarela": ["queijo-prato"],
  "queijo-coalho": ["queijo-minas"],
  leite: ["leite-sem-lactose"],
  abobrinha: ["abobora"],
  milho: ["milho-lata"],
  feijao: ["feijao-preto", "feijao-carioca"],
  arroz: ["arroz-integral"],
  "molho-tomate": ["extrato-tomate"],
  "cheiro-verde": ["cebolinha"],
  couve: ["repolho"],
  chocolate: ["achocolatado", "cacau"],
  alho: ["alho-po"],
  cebola: ["cebola-po"],
};

interface ReceitaCurta {
  titulo: string; culinaria: string; refeicoes: Meal[]; minutos: number;
  principalId: string; essenciais: string[]; opcionais: string[]; adaptada: boolean;
}

/** Expande a definição curta em uma receita completa e consistente. */
function montar(r: ReceitaCurta): Recipe {
  const detalhe = DETALHES_EXPANSAO[r.titulo];
  if (!detalhe) throw new Error(`Receita sem detalhes próprios: ${r.titulo}`);
  const ids = [r.principalId, ...r.essenciais.filter((id) => id !== r.principalId)];
  const comQuantidade = (id: string, essencial: boolean): RecipeIngredient => {
    const ingrediente = INGREDIENTE_POR_ID.get(id);
    if (!ingrediente) throw new Error(`Ingrediente fora do catálogo: ${id}`);
    const substitutos = SUBSTITUTOS[id];
    return {
      ingredienteId: id,
      quantidade: ingrediente.quantidadeExemplo,
      unidade: ingrediente.unidade,
      essencial,
      ...(substitutos ? { substitutos } : {}),
    };
  };
  const ingredientes: RecipeIngredient[] = [
    ...ids.map((id) => comQuantidade(id, true)),
    ...r.opcionais.map((id) => comQuantidade(id, false)),
  ];
  const porcoes = 2;
  const [calorias, proteina] = estimativas(ingredientes, porcoes);
  return {
    id: r.titulo.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-"),
    titulo: r.titulo, culinaria: r.culinaria,
    refeicoes: r.refeicoes, minutos: r.minutos, porcoes,
    // Dificuldade e panelas são dado real do preparo (detalhes-expansao.ts),
    // não conta derivada dos minutos.
    dificuldade: detalhe.dificuldade, panelas: detalhe.panelas,
    principalId: r.principalId, ingredientes, temperos: detalhe.temperos,
    passos: detalhe.passos,
    caloriasEstimadas: calorias, proteinaEstimadaGramas: proteina,
    versaoAdaptada: r.adaptada,
    ...(r.adaptada ? { observacao: "Versão rápida adaptada para o dia a dia; o preparo tradicional pode ser diferente e mais demorado." } : {}),
  };
}

const DIA_A_DIA = "brasileira do dia a dia";

const DEFINICOES: ReceitaCurta[] = [
  // Café da manhã, lanches e doces de geladeira.
  { titulo: "Cuscuz com leite e queijo coalho", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha"], minutos: 15, principalId: "cuscuz", essenciais: ["leite", "queijo-coalho", "manteiga"], opcionais: ["cafe"], adaptada: false },
  { titulo: "Tapioca de banana com canela", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche"], minutos: 10, principalId: "tapioca", essenciais: ["banana", "canela", "pasta-amendoim"], opcionais: ["mel"], adaptada: false },
  { titulo: "Tapioca de frango desfiado com tomate", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche", "janta"], minutos: 12, principalId: "tapioca", essenciais: ["frango-desfiado", "tomate"], opcionais: ["requeijao", "cheiro-verde"], adaptada: false },
  { titulo: "Pão de queijo de frigideira", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche"], minutos: 15, principalId: "polvilho", essenciais: ["ovo", "queijo-mussarela", "leite"], opcionais: ["queijo-parmesao"], adaptada: false },
  { titulo: "Bolo de cenoura com cobertura de chocolate", culinaria: DIA_A_DIA, refeicoes: ["lanche", "doce"], minutos: 40, principalId: "cenoura", essenciais: ["farinha-trigo", "ovo", "acucar", "chocolate", "azeite-oleo", "fermento"], opcionais: ["leite"], adaptada: false },
  { titulo: "Panqueca fofinha com banana e mel", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche"], minutos: 18, principalId: "farinha-trigo", essenciais: ["leite", "ovo", "banana", "mel", "fermento"], opcionais: ["canela"], adaptada: false },
  { titulo: "Ovos mexidos cremosos com queijo", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche"], minutos: 10, principalId: "ovo", essenciais: ["queijo-mussarela", "manteiga", "leite"], opcionais: ["cebolinha"], adaptada: false },
  { titulo: "Sanduíche de frango desfiado com cenoura", culinaria: DIA_A_DIA, refeicoes: ["lanche", "janta"], minutos: 12, principalId: "frango-desfiado", essenciais: ["pao", "cenoura", "alface"], opcionais: ["requeijao", "tomate"], adaptada: false },
  { titulo: "Sanduíche natural de atum com alface", culinaria: DIA_A_DIA, refeicoes: ["lanche", "janta"], minutos: 10, principalId: "atum", essenciais: ["pao", "alface", "tomate"], opcionais: ["cenoura", "requeijao"], adaptada: false },
  { titulo: "Vitamina de mamão com aveia", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche"], minutos: 8, principalId: "mamao", essenciais: ["leite", "aveia"], opcionais: ["mel", "banana"], adaptada: false },
  { titulo: "Bolo de fubá com queijo", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche"], minutos: 40, principalId: "fuba", essenciais: ["leite", "ovo", "queijo-minas", "acucar", "fermento"], opcionais: ["coco-ralado"], adaptada: false },
  { titulo: "Arroz-doce com canela", culinaria: DIA_A_DIA, refeicoes: ["lanche", "doce"], minutos: 30, principalId: "arroz", essenciais: ["leite", "acucar", "canela"], opcionais: ["leite-condensado", "coco-ralado"], adaptada: false },
  { titulo: "Mousse de limão com leite condensado", culinaria: DIA_A_DIA, refeicoes: ["doce"], minutos: 15, principalId: "leite-condensado", essenciais: ["creme-de-leite", "limao"], opcionais: [], adaptada: false },
  { titulo: "Sorvete caseiro de banana com pasta de amendoim", culinaria: DIA_A_DIA, refeicoes: ["lanche", "doce"], minutos: 15, principalId: "banana", essenciais: ["pasta-amendoim", "leite"], opcionais: ["cacau", "mel"], adaptada: false },
  { titulo: "Maçã assada com aveia e canela", culinaria: DIA_A_DIA, refeicoes: ["lanche", "doce"], minutos: 25, principalId: "maca", essenciais: ["aveia", "canela", "manteiga"], opcionais: ["mel"], adaptada: false },
  { titulo: "Crepioca de presunto e queijo", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche", "janta"], minutos: 12, principalId: "tapioca", essenciais: ["ovo", "presunto", "queijo-mussarela"], opcionais: ["tomate", "oregano"], adaptada: false },
  // Ovo, frango e arroz do almoço e da janta.
  { titulo: "Ovos cozidos no molho de tomate", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 20, principalId: "ovo", essenciais: ["molho-tomate", "cebola", "alho", "cheiro-verde"], opcionais: ["arroz"], adaptada: false },
  { titulo: "Fritada de batata com ovo e cebola", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta", "lanche"], minutos: 25, principalId: "batata", essenciais: ["ovo", "cebola"], opcionais: ["queijo-mussarela", "cheiro-verde"], adaptada: false },
  { titulo: "Arroz com frango desfiado e milho", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 18, principalId: "frango-desfiado", essenciais: ["arroz-cozido", "milho-lata", "cenoura"], opcionais: ["ervilha", "cheiro-verde"], adaptada: false },
  { titulo: "Frango desfiado refogado com pimentão", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 15, principalId: "frango-desfiado", essenciais: ["pimentao", "cebola", "tomate"], opcionais: ["arroz", "cheiro-verde"], adaptada: false },
  { titulo: "Peito de frango grelhado com limão e ervas", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 20, principalId: "peito-frango", essenciais: ["limao", "alho"], opcionais: ["alecrim", "arroz"], adaptada: false },
  { titulo: "Coxa de frango assada com batata", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 45, principalId: "coxa-frango", essenciais: ["batata", "alho", "cebola"], opcionais: ["alecrim", "limao"], adaptada: false },
  { titulo: "Sobrecoxa na panela com molho de tomate", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 35, principalId: "sobrecoxa", essenciais: ["molho-tomate", "cebola", "alho"], opcionais: ["arroz", "cheiro-verde"], adaptada: false },
  { titulo: "Asinha de frango crocante de forno", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta", "lanche"], minutos: 40, principalId: "asa-frango", essenciais: ["farinha-rosca", "ovo"], opcionais: ["limao"], adaptada: false },
  { titulo: "Frango com creme de milho", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 28, principalId: "frango", essenciais: ["milho-lata", "leite", "amido-milho"], opcionais: ["queijo-mussarela", "arroz"], adaptada: false },
  { titulo: "Estrogonofe rápido de frango", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 25, principalId: "frango", essenciais: ["creme-de-leite", "molho-tomate", "arroz"], opcionais: ["cogumelo", "batata"], adaptada: true },
  { titulo: "Arroz com cenoura e ervilha", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 22, principalId: "arroz", essenciais: ["cenoura", "ervilha", "cebola", "alho"], opcionais: ["cheiro-verde"], adaptada: false },
  { titulo: "Arroz com brócolis e alho dourado", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 22, principalId: "arroz", essenciais: ["brocolis", "alho"], opcionais: ["cebola", "queijo-parmesao"], adaptada: false },
  { titulo: "Arroz com linguiça e couve", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 28, principalId: "linguica", essenciais: ["arroz", "couve", "cebola"], opcionais: ["alho", "cheiro-verde"], adaptada: false },
  { titulo: "Risoto rápido de frango com queijo", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 30, principalId: "arroz", essenciais: ["frango-desfiado", "queijo-parmesao", "manteiga", "cebola"], opcionais: ["ervilha"], adaptada: true },
  { titulo: "Canja de galinha com arroz e cenoura", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 35, principalId: "frango", essenciais: ["arroz", "cenoura", "batata", "cebola"], opcionais: ["cheiro-verde", "alho"], adaptada: false },
  { titulo: "Sopa de frango com macarrão e legumes", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 30, principalId: "frango", essenciais: ["macarrao", "cenoura", "chuchu"], opcionais: ["vagem", "cebolinha"], adaptada: false },
  // Carne, feijão, farofa e macarrão.
  { titulo: "Carne moída refogada com cenoura e vagem", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 22, principalId: "carne-moida", essenciais: ["cenoura", "vagem", "cebola", "alho"], opcionais: ["arroz"], adaptada: false },
  { titulo: "Almôndegas rápidas ao molho de tomate", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 30, principalId: "carne-moida", essenciais: ["farinha-rosca", "ovo", "molho-tomate"], opcionais: ["macarrao", "queijo-parmesao"], adaptada: false },
  { titulo: "Hambúrguer caseiro de carne moída", culinaria: DIA_A_DIA, refeicoes: ["lanche", "janta"], minutos: 20, principalId: "carne-moida", essenciais: ["pao", "alface", "tomate"], opcionais: ["queijo-prato", "cebola"], adaptada: false },
  { titulo: "Bife acebolado com arroz branco", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 25, principalId: "carne", essenciais: ["cebola", "arroz", "alho"], opcionais: ["feijao"], adaptada: false },
  { titulo: "Carne de panela com batata e cenoura", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 50, principalId: "acem", essenciais: ["batata", "cenoura", "cebola", "molho-tomate"], opcionais: ["arroz", "cheiro-verde"], adaptada: false },
  { titulo: "Feijão carioca temperado com bacon", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 20, principalId: "feijao-carioca", essenciais: ["bacon", "alho", "cebola", "louro"], opcionais: ["couve", "arroz"], adaptada: false },
  { titulo: "Feijão preto com linguiça e couve", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 25, principalId: "feijao-preto", essenciais: ["linguica", "couve", "alho"], opcionais: ["arroz", "laranja"], adaptada: false },
  { titulo: "Tutu de feijão com farinha de mandioca", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 20, principalId: "feijao", essenciais: ["farinha-mandioca", "bacon", "cebola", "ovo"], opcionais: ["couve"], adaptada: false },
  { titulo: "Farofa de banana com bacon", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 15, principalId: "farinha-mandioca", essenciais: ["banana", "bacon", "cebola"], opcionais: ["cheiro-verde"], adaptada: false },
  { titulo: "Farofa de cenoura com ovo", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 15, principalId: "farinha-mandioca", essenciais: ["cenoura", "ovo", "cebola"], opcionais: ["cheiro-verde", "manteiga"], adaptada: false },
  { titulo: "Macarrão com carne moída e milho", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 25, principalId: "macarrao", essenciais: ["carne-moida", "milho-lata", "molho-tomate"], opcionais: ["queijo-parmesao", "ervilha"], adaptada: false },
  { titulo: "Macarrão com sardinha e tomate", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 20, principalId: "macarrao", essenciais: ["sardinha", "tomate", "cebola", "alho"], opcionais: ["azeitona", "cheiro-verde"], adaptada: false },
  { titulo: "Macarrão com frango desfiado e requeijão", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 22, principalId: "macarrao", essenciais: ["frango-desfiado", "requeijao", "leite"], opcionais: ["milho-lata", "queijo-parmesao"], adaptada: false },
  { titulo: "Macarrão com linguiça, couve e alho", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 22, principalId: "macarrao", essenciais: ["linguica", "couve", "alho"], opcionais: ["queijo-parmesao"], adaptada: false },
  { titulo: "Macarrão instantâneo com ovo e legumes", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta", "lanche"], minutos: 12, principalId: "macarrao-instantaneo", essenciais: ["ovo", "cenoura", "cebolinha"], opcionais: ["ervilha", "frango-desfiado"], adaptada: false },
  { titulo: "Nhoque de batata com molho de tomate", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 40, principalId: "batata", essenciais: ["farinha-trigo", "ovo", "molho-tomate", "queijo-parmesao"], opcionais: ["manjericao"], adaptada: false },
  // Legumes, saladas, peixe e sopas.
  { titulo: "Batata assada com queijo e bacon", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta", "lanche"], minutos: 45, principalId: "batata", essenciais: ["queijo-mussarela", "bacon", "requeijao"], opcionais: ["cebolinha"], adaptada: false },
  { titulo: "Purê de batata cremoso com leite", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 25, principalId: "batata", essenciais: ["leite", "manteiga"], opcionais: ["queijo-parmesao", "noz-moscada"], adaptada: false },
  { titulo: "Batata-doce assada com canela", culinaria: DIA_A_DIA, refeicoes: ["cafe-da-manha", "lanche", "almoco"], minutos: 40, principalId: "batata-doce", essenciais: ["canela", "manteiga"], opcionais: ["mel"], adaptada: false },
  { titulo: "Abóbora refogada com cheiro-verde", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 20, principalId: "abobora", essenciais: ["cebola", "alho", "cheiro-verde"], opcionais: ["arroz", "feijao"], adaptada: false },
  { titulo: "Chuchu refogado com ovo", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 18, principalId: "chuchu", essenciais: ["ovo", "cebola", "tomate"], opcionais: ["cheiro-verde"], adaptada: false },
  { titulo: "Abobrinha grelhada com queijo e tomate", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta", "lanche"], minutos: 18, principalId: "abobrinha", essenciais: ["queijo-mussarela", "alho", "tomate"], opcionais: ["oregano"], adaptada: false },
  { titulo: "Berinjela refogada com tomate e pimentão", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 22, principalId: "berinjela", essenciais: ["tomate", "pimentao", "cebola"], opcionais: ["arroz", "cheiro-verde"], adaptada: false },
  { titulo: "Salada de batata com ovo e cenoura", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 25, principalId: "batata", essenciais: ["ovo", "cenoura", "ervilha", "mostarda", "iogurte"], opcionais: ["cebolinha"], adaptada: false },
  { titulo: "Salada de macarrão com atum e milho", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 20, principalId: "macarrao", essenciais: ["atum", "milho-lata", "cenoura", "ervilha"], opcionais: ["iogurte", "cheiro-verde"], adaptada: false },
  { titulo: "Salada de feijão fradinho com tomate e cebola", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 15, principalId: "feijao-fradinho", essenciais: ["tomate", "cebola", "cheiro-verde", "limao"], opcionais: ["pimentao"], adaptada: false },
  { titulo: "Tilápia grelhada com legumes", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 22, principalId: "tilapia", essenciais: ["abobrinha", "cenoura", "limao"], opcionais: ["arroz", "alho"], adaptada: false },
  { titulo: "Peixe empanado crocante de frigideira", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 25, principalId: "peixe", essenciais: ["farinha-rosca", "ovo", "limao"], opcionais: ["arroz", "alface"], adaptada: false },
  { titulo: "Sardinha refogada com tomate e pimentão", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 18, principalId: "sardinha", essenciais: ["tomate", "pimentao", "cebola"], opcionais: ["arroz", "cheiro-verde"], adaptada: false },
  { titulo: "Sopa de abóbora com frango desfiado", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 28, principalId: "abobora", essenciais: ["frango-desfiado", "cebola", "alho"], opcionais: ["creme-de-leite", "cheiro-verde"], adaptada: false },
  { titulo: "Caldo verde rápido com linguiça", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 30, principalId: "batata", essenciais: ["couve", "linguica", "cebola", "alho"], opcionais: ["azeite-oleo"], adaptada: true },
  { titulo: "Sopa de feijão com macarrão", culinaria: DIA_A_DIA, refeicoes: ["almoco", "janta"], minutos: 25, principalId: "feijao", essenciais: ["macarrao", "cenoura", "cebola", "alho"], opcionais: ["couve", "cheiro-verde"], adaptada: false },
];

/** Receitas novas da expansão, prontas para somar à lista principal. */
export const RECEITAS_EXPANSAO: Recipe[] = DEFINICOES.map(montar);

/**
 * Ids das receitas da expansão que já têm foto própria do prato em
 * assets/pratos/<id>.webp (versionada também como .webp.b64). Na
 * integração, acrescentar estes ids ao conjunto de fotos próprias para
 * a interface mostrar a foto do prato em vez da foto da categoria.
 */
export const FOTOS_PRATO_EXPANSAO: string[] = RECEITAS_EXPANSAO.map((r) => r.id);
