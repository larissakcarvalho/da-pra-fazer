/**
 * Lote da base aberta: 5 receitas adaptadas do Based Cooking.
 *
 * Fonte e licença: Based Cooking (https://based.cooking), projeto que
 * declara site e conteúdo em domínio público (The Unlicense; quem
 * submete renuncia à titularidade). Da fonte vieram só os dados
 * factuais (ingredientes e quantidades, ajustados à base de 2 porções
 * do app); passos e temperos foram reescritos com redação própria em
 * detalhes-base-aberta.ts e nenhuma foto de terceiros foi importada.
 * A pesquisa completa, com links por receita, está em
 * docs/importacao-base-aberta.md; o registro de licença fica em
 * THIRD_PARTY_LICENSES.md e NOTICE.md.
 *
 * Mesmo formato da expansão: definição curta aqui, detalhes próprios
 * ao lado, quantidades do catálogo de ingredients.ts e estimativas
 * por porção somadas dos ingredientes essenciais.
 */
import type { Meal, Recipe, RecipeIngredient } from "../types.js";
import { INGREDIENTE_POR_ID } from "./ingredients.js";
import { DETALHES_BASE_ABERTA } from "./detalhes-base-aberta.js";

/**
 * Estimativa de energia e proteína da quantidade padrão de cada
 * ingrediente deste lote (total para 2 porções, antes de dividir),
 * nos mesmos valores aproximados da base principal.
 */
const NUTRICAO_PADRAO: Record<string, [number, number]> = {
  ovo: [280, 24], atum: [360, 52], "queijo-mussarela": [360, 26],
  manteiga: [200, 0], tomate: [44, 2], cebola: [44, 1], alho: [13, 1],
  batata: [350, 9], espinafre: [40, 5], milho: [260, 9], ervilha: [120, 8],
  berinjela: [60, 2], cebolinha: [10, 1], "cheiro-verde": [10, 1],
  arroz: [666, 13], feijao: [460, 30], "feijao-preto": [454, 30],
  "azeite-oleo": [240, 0], azeitona: [80, 0], "extrato-tomate": [60, 3],
  cominho: [0, 0], "paprica-doce": [0, 0], "pimenta-calabresa": [0, 0],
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
  feijao: ["feijao-preto", "feijao-carioca"],
  milho: ["milho-lata"],
  "cheiro-verde": ["cebolinha"],
  "queijo-mussarela": ["queijo-prato"],
  arroz: ["arroz-integral"],
  cebola: ["cebola-po"],
  alho: ["alho-po"],
};

interface ReceitaCurta {
  titulo: string; culinaria: string; refeicoes: Meal[]; minutos: number;
  principalId: string; essenciais: string[]; opcionais: string[];
  adaptada: boolean;
  /** Link da receita na fonte, para crédito de cortesia na observação. */
  fonte: string;
}

/** Expande a definição curta em uma receita completa e consistente. */
function montar(r: ReceitaCurta): Recipe {
  const detalhe = DETALHES_BASE_ABERTA[r.titulo];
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
    dificuldade: detalhe.dificuldade, panelas: detalhe.panelas,
    principalId: r.principalId, ingredientes, temperos: detalhe.temperos,
    passos: detalhe.passos,
    caloriasEstimadas: calorias, proteinaEstimadaGramas: proteina,
    versaoAdaptada: r.adaptada,
    // Crédito de cortesia e rastreabilidade: a Unlicense não exige,
    // mas a pessoa tem o direito de saber de onde veio o prato.
    observacao:
      `Dados factuais adaptados do Based Cooking (domínio público / The Unlicense), ` +
      `com passos reescritos pelo projeto. Fonte: ${r.fonte}` +
      (r.adaptada
        ? " Versão adaptada: o chipotle da receita original vira pimenta calabresa opcional."
        : ""),
  };
}

const DEFINICOES: ReceitaCurta[] = [
  {
    titulo: "Shakshouka de tomate e ovo", culinaria: "norte-africana",
    refeicoes: ["almoco", "janta"], minutos: 20, principalId: "ovo",
    essenciais: ["tomate", "cebola", "cebolinha", "cominho", "paprica-doce", "azeite-oleo"],
    opcionais: [], adaptada: false,
    fonte: "https://based.cooking/shakshouka/",
  },
  {
    titulo: "Zarangollo de berinjela e cebola", culinaria: "espanhola",
    refeicoes: ["almoco", "janta", "lanche"], minutos: 20, principalId: "berinjela",
    essenciais: ["cebola", "azeite-oleo"],
    opcionais: ["ovo"], adaptada: false,
    fonte: "https://based.cooking/zarangollo/",
  },
  {
    titulo: "Feijão refogado amassado estilo mexicano", culinaria: "mexicana",
    refeicoes: ["almoco", "janta"], minutos: 20, principalId: "feijao",
    essenciais: ["cebola", "alho", "cominho", "paprica-doce", "manteiga", "azeite-oleo"],
    opcionais: [], adaptada: false,
    fonte: "https://based.cooking/refried-beans/",
  },
  {
    titulo: "Tajine tunisiano de batata, ovo e atum", culinaria: "tunisiana",
    refeicoes: ["almoco", "janta"], minutos: 40, principalId: "atum",
    essenciais: ["batata", "cebola", "queijo-mussarela", "azeitona", "ovo", "espinafre", "azeite-oleo"],
    opcionais: ["cheiro-verde"], adaptada: false,
    fonte: "https://based.cooking/tunisian-tajine/",
  },
  {
    titulo: "Arroz mexicano com feijão, milho e ervilha", culinaria: "mexicana",
    refeicoes: ["almoco", "janta"], minutos: 25, principalId: "arroz",
    essenciais: ["ervilha", "milho", "extrato-tomate", "feijao-preto"],
    opcionais: ["carne-moida", "cebola", "pimenta-calabresa", "cheiro-verde"],
    adaptada: true,
    fonte: "https://based.cooking/loaded-mexican-rice/",
  },
];

/** Receitas da base aberta, prontas para somar à lista principal. */
export const RECEITAS_BASE_ABERTA: Recipe[] = DEFINICOES.map(montar);

/**
 * Ids deste lote que já têm foto própria do prato em
 * assets/pratos/<id>.webp, gerada para o projeto no estilo editorial
 * aprovado (nunca foto da fonte).
 */
export const FOTOS_PRATO_BASE_ABERTA: string[] = [
  "shakshouka-de-tomate-e-ovo",
  "zarangollo-de-berinjela-e-cebola",
  "feijao-refogado-amassado-estilo-mexicano",
  "tajine-tunisiano-de-batata-ovo-e-atum",
  "arroz-mexicano-com-feijao-milho-e-ervilha",
];
