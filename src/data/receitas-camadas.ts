/**
 * Lote das camadas de expansão aprovadas pela Larissa:
 * regional de verdade com Ceará primeiro (peixada, cuscuz com ovo e
 * queijo coalho, mungunzá salgado) e um prato caseiro de cada outra
 * região, mais profundidade fitness/restrições (proteicas rápidas e
 * versões sem glúten/sem leite boas de verdade).
 *
 * Variações são reais (recheio, técnica ou prato), nunca a mesma
 * receita só trocando o tempero. Mesmo formato da expansão:
 * definição curta aqui, detalhes próprios em detalhes-camadas.ts,
 * quantidades do catálogo e estimativas somadas dos essenciais.
 */
import type { Meal, Recipe, RecipeIngredient } from "../types.js";
import { INGREDIENTE_POR_ID } from "./ingredients.js";
import { DETALHES_CAMADAS } from "./detalhes-camadas.js";

/**
 * Estimativa de energia e proteína da quantidade padrão de cada
 * ingrediente deste lote (total para 2 porções, antes de dividir),
 * nos mesmos valores aproximados da base principal.
 */
const NUTRICAO_PADRAO: Record<string, [number, number]> = {
  peixe: [390, 57], "leite-coco": [460, 4], tomate: [44, 2], cebola: [44, 1],
  pimentao: [31, 1], "cheiro-verde": [10, 1], cuscuz: [360, 8], ovo: [280, 24],
  "queijo-coalho": [420, 30], manteiga: [200, 0], milho: [260, 9],
  "carne-de-sol": [500, 65], "feijao-fradinho": [440, 28], dende: [240, 0],
  amendoim: [255, 11], camarao: [297, 62], "farinha-trigo": [200, 6],
  castanha: [230, 6], frango: [660, 85], "queijo-minas": [318, 21],
  palmito: [58, 4], fuba: [362, 7], sardinha: [416, 50], ervilha: [120, 8],
  alecrim: [0, 0], tapioca: [480, 1], "frango-desfiado": [330, 62],
  "peito-frango": [660, 124], "batata-doce": [430, 8], brocolis: [100, 8],
  "azeite-oleo": [240, 0], cenoura: [82, 2], acucar: [192, 0],
  polvilho: [480, 1], fermento: [0, 0], "amido-milho": [140, 0],
  tofu: [152, 16], curcuma: [0, 0], alho: [13, 1],
};

/** Estimativa por porção somando os essenciais, igual à base principal. */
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
 * Substitutos explícitos e coerentes, nos mesmos termos da base
 * principal: o substituto satisfaz o item genérico, e só ele.
 */
const SUBSTITUTOS: Record<string, string[]> = {
  peixe: ["tilapia", "pescada"],
  frango: ["frango-inteiro", "coxa-frango", "sobrecoxa"],
  "peito-frango": ["frango-desfiado"],
  milho: ["milho-lata"],
  "cheiro-verde": ["cebolinha"],
  cebola: ["cebola-po"],
  "queijo-minas": ["ricota"],
  "queijo-coalho": ["queijo-minas"],
};

interface ReceitaCurta {
  titulo: string; culinaria: string; uf?: string; refeicoes: Meal[];
  minutos: number; principalId: string; essenciais: string[];
  opcionais: string[]; adaptada: boolean; observacao?: string;
}

/** Expande a definição curta em uma receita completa e consistente. */
function montar(r: ReceitaCurta): Recipe {
  const detalhe = DETALHES_CAMADAS[r.titulo];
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
    ...(r.uf ? { uf: r.uf } : {}),
    refeicoes: r.refeicoes, minutos: r.minutos, porcoes,
    dificuldade: detalhe.dificuldade, panelas: detalhe.panelas,
    principalId: r.principalId, ingredientes, temperos: detalhe.temperos,
    passos: detalhe.passos,
    caloriasEstimadas: calorias, proteinaEstimadaGramas: proteina,
    versaoAdaptada: r.adaptada,
    ...(r.observacao ? { observacao: r.observacao } : {}),
  };
}

const DEFINICOES: ReceitaCurta[] = [
  // Regional: Ceará primeiro, sem duplicar baião e carne de sol que já existem.
  {
    titulo: "Peixada cearense com leite de coco", culinaria: "brasileira", uf: "CE",
    refeicoes: ["almoco", "janta"], minutos: 35, principalId: "peixe",
    essenciais: ["leite-coco", "tomate", "cebola", "pimentao", "cheiro-verde"],
    opcionais: ["camarao", "limao", "arroz"], adaptada: false,
  },
  {
    titulo: "Cuscuz com ovo e queijo coalho", culinaria: "brasileira", uf: "CE",
    refeicoes: ["cafe-da-manha", "lanche", "janta"], minutos: 15, principalId: "cuscuz",
    essenciais: ["ovo", "queijo-coalho", "manteiga"],
    opcionais: ["cafe", "leite"], adaptada: false,
  },
  {
    titulo: "Mungunzá salgado com carne de sol", culinaria: "brasileira", uf: "CE",
    refeicoes: ["almoco", "janta"], minutos: 40, principalId: "milho",
    essenciais: ["carne-de-sol", "queijo-coalho", "cebola", "cheiro-verde"],
    opcionais: ["leite", "manteiga"], adaptada: false,
    observacao: "O milho precisa de molho de véspera; o tempo aqui é o de preparo no dia.",
  },
  {
    titulo: "Acarajé caseiro com vatapá rápido", culinaria: "brasileira", uf: "BA",
    refeicoes: ["lanche", "almoco", "janta"], minutos: 40, principalId: "feijao-fradinho",
    essenciais: ["cebola", "dende", "leite-coco", "amendoim"],
    opcionais: ["camarao", "cheiro-verde", "pimenta-dedo-de-moca"], adaptada: true,
    observacao: "Versão caseira adaptada: feijão já cozido e vatapá rápido, sem perder o dendê.",
  },
  {
    titulo: "Vatapá paraense adaptado", culinaria: "brasileira", uf: "PA",
    refeicoes: ["almoco", "janta"], minutos: 30, principalId: "camarao",
    essenciais: ["leite-coco", "dende", "farinha-trigo", "amendoim", "castanha"],
    opcionais: ["cheiro-verde", "pimenta-dedo-de-moca", "arroz"], adaptada: true,
  },
  {
    titulo: "Empadão goiano adaptado", culinaria: "brasileira", uf: "GO",
    refeicoes: ["almoco", "janta", "lanche"], minutos: 50, principalId: "frango",
    essenciais: ["farinha-trigo", "manteiga", "ovo", "queijo-minas", "palmito"],
    opcionais: ["milho", "azeitona", "linguica"], adaptada: true,
  },
  {
    titulo: "Cuscuz paulista", culinaria: "brasileira", uf: "SP",
    refeicoes: ["almoco", "janta", "lanche"], minutos: 35, principalId: "fuba",
    essenciais: ["sardinha", "tomate", "ovo", "ervilha", "milho"],
    opcionais: ["azeitona", "palmito", "cheiro-verde"], adaptada: false,
  },
  {
    titulo: "Galeto assado com polenta", culinaria: "brasileira", uf: "RS",
    refeicoes: ["almoco", "janta"], minutos: 50, principalId: "frango",
    essenciais: ["fuba", "manteiga", "alho", "alecrim"],
    opcionais: ["queijo-parmesao", "limao"], adaptada: false,
  },
  // Fitness e restrições: proteicas rápidas e versões boas sem glúten/leite.
  {
    titulo: "Crepioca proteica de frango desfiado", culinaria: "brasileira do dia a dia",
    refeicoes: ["cafe-da-manha", "lanche", "janta"], minutos: 15, principalId: "tapioca",
    essenciais: ["ovo", "frango-desfiado", "queijo-minas"],
    opcionais: ["tomate", "cheiro-verde"], adaptada: false,
    observacao: "Sem glúten naturalmente: a massa é ovo e goma de tapioca.",
  },
  {
    titulo: "Marmita proteica de frango, batata-doce e brócolis", culinaria: "brasileira do dia a dia",
    refeicoes: ["almoco", "janta"], minutos: 25, principalId: "peito-frango",
    essenciais: ["batata-doce", "brocolis", "azeite-oleo"],
    opcionais: ["alho", "limao"], adaptada: false,
    observacao: "Sem glúten e sem leite, pensada para marmita da semana.",
  },
  {
    titulo: "Bolo de cenoura sem glúten e sem leite", culinaria: "brasileira do dia a dia",
    refeicoes: ["doce", "lanche", "cafe-da-manha"], minutos: 45, principalId: "cenoura",
    essenciais: ["ovo", "acucar", "azeite-oleo", "polvilho", "amido-milho", "fermento"],
    opcionais: ["cacau", "canela"], adaptada: false,
    observacao: "Versão sem glúten e sem leite de verdade: polvilho e amido no lugar da farinha, óleo no lugar da manteiga.",
  },
  {
    titulo: "Tofu mexido proteico com legumes", culinaria: "brasileira do dia a dia",
    refeicoes: ["cafe-da-manha", "almoco", "janta"], minutos: 15, principalId: "tofu",
    essenciais: ["curcuma", "tomate", "cebola", "cheiro-verde", "azeite-oleo"],
    opcionais: ["cogumelo", "espinafre"], adaptada: false,
    observacao: "Vegano, sem glúten, sem leite e sem ovo, com proteína do tofu.",
  },
];

/** Receitas do lote das camadas, prontas para somar à lista principal. */
export const RECEITAS_CAMADAS: Recipe[] = DEFINICOES.map(montar);

/**
 * Ids deste lote que já têm foto própria do prato em
 * assets/pratos/<id>.webp, gerada para o projeto no estilo editorial
 * aprovado.
 * Cobertura fechada: todas as receitas do lote têm foto própria.
 */
export const FOTOS_PRATO_CAMADAS: string[] = [
  "peixada-cearense-com-leite-de-coco",
  "cuscuz-com-ovo-e-queijo-coalho",
  "mungunza-salgado-com-carne-de-sol",
  "acaraje-caseiro-com-vatapa-rapido",
  "vatapa-paraense-adaptado",
  "empadao-goiano-adaptado",
  "cuscuz-paulista",
  "galeto-assado-com-polenta",
  "crepioca-proteica-de-frango-desfiado",
  "marmita-proteica-de-frango-batata-doce-e-brocolis",
  "bolo-de-cenoura-sem-gluten-e-sem-leite",
  "tofu-mexido-proteico-com-legumes",
];
