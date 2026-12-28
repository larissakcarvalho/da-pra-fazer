/**
 * Lotes 1 e 2 da expansão do catálogo (+110 receitas, 190 → 300),
 * aprovados a partir da auditoria de cobertura de 28/12/2026: o
 * catálogo era forte em almoço/janta de frango e fraco em café, lanche,
 * doce, embutidos, porco, sobras, legumes da feira e vegano — geladeira
 * de presunto, queijo, pão e tomate rendia zero ideias.
 *
 * As definições curtas e os detalhes (passos, temperos, panelas,
 * dificuldade) moram nos arquivos lote-parte-1..5.ts, agrupados por
 * tema. Aqui fica só a montagem: quantidades vêm do catálogo de
 * ingredients.ts, calorias/proteína são estimativas por porção somadas
 * dos ingredientes essenciais e substitutos são explícitos e coerentes
 * (corte específico satisfaz o genérico; o contrário, nunca).
 *
 * Regra de desenho dos lotes: no máximo 4 ingredientes essenciais sem
 * contar básicos de cozinha (meta 3), guarnição nunca essencial e
 * variação por técnica, base ou principal — nunca troca de tempero.
 */
import type { Meal, Recipe, RecipeIngredient } from "../types.js";
import { INGREDIENTE_POR_ID } from "./ingredients.js";
import type { DetalheReceita } from "./detalhes-receitas.js";
import { DEFINICOES_PARTE_1, DETALHES_PARTE_1 } from "./lote-parte-1.js";
import { DEFINICOES_PARTE_2, DETALHES_PARTE_2 } from "./lote-parte-2.js";
import { DEFINICOES_PARTE_3, DETALHES_PARTE_3 } from "./lote-parte-3.js";
import { DEFINICOES_PARTE_4, DETALHES_PARTE_4 } from "./lote-parte-4.js";
import { DEFINICOES_PARTE_5, DETALHES_PARTE_5 } from "./lote-parte-5.js";

/** Definição curta de uma receita dos lotes, antes da montagem. */
export interface ReceitaCurtaLote {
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

/**
 * Estimativa de energia e proteína da quantidade padrão de cada
 * ingrediente usado nos lotes (total para 2 porções, antes de dividir),
 * nos mesmos valores aproximados das outras expansões: servem para
 * comparar receitas entre si, não para contar caloria com precisão.
 */
const NUTRICAO_PADRAO: Record<string, [number, number]> = {
  frango: [520, 92], "frango-desfiado": [440, 70], "carne-moida": [625, 65],
  "carne-de-sol": [600, 80], linguica: [450, 21], presunto: [145, 16],
  mortadela: [300, 14], salsicha: [280, 12], bacon: [450, 12],
  "lombo-suino": [500, 80], pernil: [650, 75], "costelinha-suina": [800, 60],
  "bisteca-suina": [550, 65], peixe: [360, 60], tilapia: [384, 78],
  sardinha: [420, 48], atum: [360, 52], camarao: [300, 60], ovo: [280, 24],
  leite: [225, 12], "leite-coco": [460, 4], "queijo-mussarela": [360, 26],
  "queijo-coalho": [384, 26], ricota: [260, 22], requeijao: [180, 6],
  "creme-de-leite": [460, 4], manteiga: [200, 0], iogurte: [210, 12],
  "leite-condensado": [1280, 32], tofu: [240, 24],
  tomate: [44, 2], cebola: [44, 1], alho: [13, 1], batata: [350, 9],
  "batata-doce": [360, 6], cenoura: [50, 1], abobora: [120, 2],
  mandioca: [480, 4], inhame: [340, 5], quiabo: [66, 4], pimentao: [31, 1],
  "cheiro-verde": [10, 1], limao: [34, 1], banana: [210, 2], maca: [95, 0],
  abacate: [320, 4], alface: [15, 1], pepino: [30, 1], couve: [50, 4],
  espinafre: [46, 6], milho: [260, 9], ervilha: [120, 8],
  abobrinha: [66, 5], berinjela: [60, 2], chuchu: [48, 2],
  beterraba: [86, 3], vagem: [62, 4], brocolis: [85, 7],
  "couve-flor": [50, 4], repolho: [50, 3], maxixe: [40, 2],
  cebolinha: [10, 1], gengibre: [16, 0], laranja: [124, 2],
  maracuja: [110, 2], manga: [180, 2], mamao: [170, 2], morango: [64, 1],
  pequi: [300, 4], cuxa: [40, 3],
  arroz: [666, 13], "arroz-cozido": [500, 10], macarrao: [700, 26],
  cuscuz: [430, 9], "farinha-trigo": [455, 12], "farinha-mandioca": [290, 1],
  tapioca: [280, 0], feijao: [460, 30], "feijao-preto": [454, 30],
  "feijao-carioca": [460, 30], lentilha: [460, 36], "grao-de-bico": [580, 30],
  aveia: [180, 6], pao: [320, 12], acucar: [192, 0], cafe: [0, 0],
  "molho-tomate": [120, 4], "azeite-oleo": [240, 0], cacau: [90, 8],
  fermento: [0, 0], fuba: [360, 7], "farinha-rosca": [420, 14],
  "milho-lata": [180, 5], "milho-pipoca": [380, 12], mostarda: [20, 1],
  "pasta-amendoim": [380, 16], amendoim: [260, 12], "coco-ralado": [180, 2],
  shoyu: [30, 2], dende: [240, 0],
  sal: [0, 0], canela: [0, 0], cravo: [0, 0], curcuma: [0, 0],
  curry: [0, 0], alecrim: [0, 0],
};

/** Substitutos explícitos, nos mesmos termos das outras expansões. */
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

/** Estimativa por porção somando os essenciais e dividindo pelas porções. */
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

/** Expande a definição curta em uma receita completa e consistente. */
function montar(r: ReceitaCurtaLote, detalhes: Record<string, DetalheReceita>): Recipe {
  const detalhe = detalhes[r.titulo];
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
    id: r.titulo.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    titulo: r.titulo,
    culinaria: r.culinaria,
    ...(r.uf ? { uf: r.uf } : {}),
    refeicoes: r.refeicoes,
    minutos: r.minutos,
    porcoes,
    dificuldade: detalhe.dificuldade,
    panelas: detalhe.panelas,
    principalId: r.principalId,
    ingredientes,
    temperos: detalhe.temperos,
    passos: detalhe.passos,
    caloriasEstimadas: calorias,
    proteinaEstimadaGramas: proteina,
    versaoAdaptada: r.adaptada,
    ...(r.adaptada
      ? { observacao: "Versão rápida adaptada para o dia a dia; o preparo tradicional pode ser diferente e mais demorado." }
      : {}),
  };
}

/** As 110 receitas dos lotes 1 e 2, prontas para somar à lista principal. */
export const RECEITAS_LOTES: Recipe[] = [
  ...DEFINICOES_PARTE_1.map((r) => montar(r, DETALHES_PARTE_1)),
  ...DEFINICOES_PARTE_2.map((r) => montar(r, DETALHES_PARTE_2)),
  ...DEFINICOES_PARTE_3.map((r) => montar(r, DETALHES_PARTE_3)),
  ...DEFINICOES_PARTE_4.map((r) => montar(r, DETALHES_PARTE_4)),
  ...DEFINICOES_PARTE_5.map((r) => montar(r, DETALHES_PARTE_5)),
];

/** Detalhes dos lotes reunidos, para os testes de cobertura de dados. */
export const DETALHES_LOTES: Record<string, DetalheReceita> = {
  ...DETALHES_PARTE_1,
  ...DETALHES_PARTE_2,
  ...DETALHES_PARTE_3,
  ...DETALHES_PARTE_4,
  ...DETALHES_PARTE_5,
};

/** Ids com foto própria do prato em assets/pratos/<id>.webp. */
export const FOTOS_PRATO_LOTES: string[] = RECEITAS_LOTES.map((r) => r.id);
