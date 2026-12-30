/**
 * Imagem ilustrativa de cada receita: foto própria do prato quando existe,
 * foto da categoria coerente enquanto a própria não foi gerada.
 *
 * As fotos são editoriais geradas para o projeto. A foto própria
 * (assets/pratos/<id>.webp) retrata o prato da receita; a de categoria
 * (assets/receitas/<categoria>.webp) retrata só a categoria (frango, peixe,
 * massa italiana, doce...). Por isso o selo e o alt distinguem os dois
 * casos: "foto ilustrativa do prato" × "foto ilustrativa" — nunca apresentar
 * foto de categoria como se fosse do prato.
 */
import type { Recipe } from "../types.js";
import { FOTOS_PRATO_EXPANSAO } from "../data/receitas-expansao.js";
import { FOTOS_PRATO_BASE_ABERTA } from "../data/receitas-base-aberta.js";
import { FOTOS_PRATO_CAMADAS } from "../data/receitas-camadas.js";
import { FOTOS_PRATO_LOTES } from "../data/receitas-lotes.js";

/** Categorias de imagem disponíveis em assets/receitas/. */
export type RecipeImageCategory =
  | "frango" | "carne" | "peixe" | "camarao" | "massa-italiana"
  | "arroz-brasileiro" | "feijao" | "ovo" | "salada-vegetariano" | "sopa"
  | "cafe-da-manha" | "doce" | "lanche" | "japonesa" | "mexicana" | "arabe"
  | "curry-indiano" | "asiatica" | "europeia" | "peruana";

/** Todas as categorias, para testes de cobertura e distribuição. */
export const CATEGORIAS_IMAGEM: RecipeImageCategory[] = [
  "frango", "carne", "peixe", "camarao", "massa-italiana", "arroz-brasileiro",
  "feijao", "ovo", "salada-vegetariano", "sopa", "cafe-da-manha", "doce",
  "lanche", "japonesa", "mexicana", "arabe", "curry-indiano", "asiatica",
  "europeia", "peruana",
];

/** Descrição curta de cada categoria, usada no texto alternativo honesto. */
const DESCRICAO: Record<RecipeImageCategory, string> = {
  frango: "prato de frango refogado com tomate e cheiro-verde",
  carne: "carne grelhada fatiada com legumes",
  peixe: "filé de peixe grelhado com limão e ervas",
  camarao: "camarões salteados com alho e limão",
  "massa-italiana": "massa com molho de tomate e manjericão",
  "arroz-brasileiro": "arroz soltinho com legumes e cheiro-verde",
  feijao: "feijão cozido temperado com couve",
  ovo: "omelete dourada com tomate e ervas",
  "salada-vegetariano": "salada colorida de grão-de-bico e legumes",
  sopa: "sopa cremosa de legumes",
  "cafe-da-manha": "cuscuz com ovo e queijo coalho",
  doce: "sobremesa de chocolate em potinho",
  lanche: "sanduíche artesanal com salada",
  japonesa: "yakisoba de legumes",
  mexicana: "tacos com tomate, alface e limão",
  arabe: "homus com azeite e pão sírio",
  "curry-indiano": "curry dourado com arroz branco",
  asiatica: "arroz frito com legumes e ovo",
  europeia: "tortilla espanhola de batata",
  peruana: "ceviche de peixe com limão e cebola roxa",
};

/** Principais que são peixe/frutos do mar: nunca mostram frango ou carne. */
const PEIXES = new Set([
  "peixe", "atum", "sardinha", "bacalhau", "tambaqui", "pacu", "sururu",
  "tilapia", "pescada", "salmao", "pirarucu", "lula", "polvo", "marisco",
  "caranguejo",
]);
const CAMAROES = new Set(["camarao"]);
/** Cortes de frango e aves: a foto de frango serve para todos eles. */
const FRANGOS = new Set([
  "frango", "frango-inteiro", "peito-frango", "coxa-frango", "sobrecoxa",
  "asa-frango", "frango-desfiado", "peru", "pato",
]);
const CARNES = new Set([
  "carne", "carne-moida", "carne-de-sol", "linguica", "bacon", "acem",
  "contrafile", "alcatra", "patinho", "musculo", "costela-bovina",
  "fraldinha", "picanha", "file-mignon", "lombo-suino", "pernil",
  "costelinha-suina", "bisteca-suina", "paio", "cordeiro", "bode",
  "salsicha", "presunto", "mortadela",
]);
const DOCES = new Set(["leite-condensado", "creme-de-leite", "chocolate"]);

/**
 * Escolhe a categoria de imagem da receita de forma determinística:
 * primeiro refeição doce/café da manhã, depois culinária marcante,
 * depois o ingrediente principal e, por fim, o formato do prato.
 */
export function categoriaImagemReceita(r: Recipe): RecipeImageCategory {
  const titulo = r.titulo.toLowerCase();
  // Doce nunca mostra sopa nem prato salgado.
  if (r.refeicoes.includes("doce") && !r.refeicoes.includes("almoco")) return "doce";
  if (DOCES.has(r.principalId)) return "doce";
  // Café da manhã brasileiro tem cara própria.
  if (r.refeicoes.length === 1 && r.refeicoes[0] === "cafe-da-manha") return "cafe-da-manha";
  if (titulo.startsWith("sopa") || titulo.includes("missoshiro")) return "sopa";
  if (titulo.includes("salada") || titulo.includes("guacamole") || titulo.includes("tabule")) {
    return "salada-vegetariano";
  }
  // Culinárias com identidade visual forte.
  switch (r.culinaria) {
    case "italiana": return "massa-italiana";
    case "japonesa": return "japonesa";
    case "mexicana": return "mexicana";
    case "árabe/libanesa": return "arabe";
    case "indiana": return "curry-indiano";
    case "tailandesa": case "chinesa": case "coreana": return "asiatica";
    case "francesa": case "espanhola": case "portuguesa": return "europeia";
    case "peruana": return "peruana";
  }
  // Brasileira e dia a dia: pelo ingrediente principal.
  if (CAMAROES.has(r.principalId)) return "camarao";
  if (PEIXES.has(r.principalId)) return "peixe";
  if (FRANGOS.has(r.principalId)) {
    return r.refeicoes.includes("lanche") && !r.refeicoes.includes("almoco") ? "lanche" : "frango";
  }
  if (CARNES.has(r.principalId)) return "carne";
  if (["feijao", "feijao-fradinho", "feijao-preto", "feijao-carioca", "lentilha", "grao-de-bico"].includes(r.principalId)) return "feijao";
  if (r.principalId === "ovo") return "ovo";
  // Farofa é acompanhamento brasileiro: a foto do arroz soltinho
  // combina mais que a do feijão escuro.
  if (["arroz", "arroz-cozido", "farinha-mandioca", "farofa-pronta"].includes(r.principalId)) return "arroz-brasileiro";
  if (["macarrao", "macarrao-instantaneo"].includes(r.principalId)) return "massa-italiana";
  // Batata e raízes: a foto da tortilla espanhola de batata é a mais
  // próxima entre as categorias existentes.
  if (["batata", "batata-doce", "mandioca", "mandioquinha", "inhame", "cara", "banana-da-terra"].includes(r.principalId)) return "europeia";
  if (["cuscuz", "tapioca", "aveia", "banana", "iogurte", "farinha-trigo", "fuba", "polvilho", "maca", "mamao", "mexerica", "margarina"].includes(r.principalId)) return "cafe-da-manha";
  if (r.refeicoes.includes("lanche") && !r.refeicoes.includes("almoco")) return "lanche";
  return "salada-vegetariano";
}

/**
 * Receitas que já têm foto própria do prato em assets/pratos/<id>.webp
 * (versionada também como .webp.b64; o build restaura o WebP em dist/).
 * Geradas em lotes por culinária — ao gerar um lote novo, salvar os arquivos
 * e acrescentar os ids aqui. tests/foto-prato.test.ts confere arquivo × id
 * nos dois sentidos e lista as receitas ainda sem foto própria.
 */
export const FOTOS_PRATO: ReadonlySet<string> = new Set([
  "arroz-chaufa-de-frango",
  "arroz-chop-suey-de-legumes",
  "arroz-com-ovo-e-tomate",
  "arroz-coreano-com-atum-e-ovo",
  "arroz-de-carreteiro",
  "arroz-de-cuxa-com-camarao",
  "arroz-de-forno-de-sobras-adaptado",
  "arroz-de-polvo-adaptado-com-camarao",
  "arroz-espanhol-de-legumes",
  "arroz-frito-japones-com-ovo",
  "arroz-frito-tailandes-com-abacaxi",
  "arroz-integral-de-legumes-com-ovo",
  "bacalhau-a-bras-adaptado",
  "baiao-de-dois-rapido",
  "barreado-rapido-de-panela",
  "bibimbap-rapido-de-carne-moida",
  "bolinho-rapido-de-arroz-com-queijo",
  "bolo-de-caneca-de-chocolate",
  "brigadeiro-de-colher",
  "caldeirada-de-tambaqui",
  "camarao-ao-alho-espanhol",
  "camarao-no-bafo",
  "carbonara-adaptada-sem-creme",
  "carne-moida-com-batata",
  "causa-adaptada-de-atum",
  "ceviche-de-peixe-com-limao",
  "chambari-rapido",
  "chili-rapido-de-feijao-e-carne",
  "curry-verde-rapido-de-camarao",
  "cuscuz-com-ovo",
  "doce-de-banana-com-canela",
  "escondidinho-rapido-de-carne-moida",
  "esfiha-aberta-rapida-de-carne",
  "espaguete-alho-e-oleo",
  "feijoada-rapida-de-frigideira",
  "frango-a-portuguesa-de-frigideira",
  "frango-ao-curry-rapido",
  "frango-ao-molho-de-mostarda-adaptado",
  "frango-com-arroz-de-lentilha",
  "frango-com-quiabo",
  "frango-coreano-apimentado",
  "frango-fitness-com-batata-doce",
  "frango-refogado-com-tomate",
  "frango-xadrez-rapido",
  "galinhada-brasiliense",
  "galinhada-com-pequi",
  "ginga-com-tapioca",
  "grao-de-bico-ao-curry",
  "guacamole-com-torradas",
  "homus-de-grao-de-bico",
  "iogurte-com-frutas-e-castanha",
  "lentilha-temperada-com-arroz",
  "lomo-saltado-rapido",
  "macarrao-a-bolonhesa-rapida",
  "macarrao-ao-molho-de-tomate-e-manjericao",
  "macarrao-chines-de-carne-e-couve",
  "macarrao-com-abobrinha-e-limao",
  "macarrao-com-atum-e-limao",
  "macarrao-cremoso-de-cogumelos",
  "macaxeira-com-carne-de-sol",
  "maria-isabel-piauiense",
  "mingau-de-aveia-com-banana",
  "missoshiro-adaptado-de-legumes",
  "moqueca-baiana-de-peixe",
  "moqueca-capixaba",
  "moqueca-sergipana-de-camarao",
  "mousse-rapida-de-maracuja-adaptada",
  "omelete-chines-de-cebolinha",
  "omelete-de-queijo-e-tomate",
  "omelete-francesa-de-ervas",
  "omelete-proteica-de-atum",
  "ovos-ao-curry-com-tomate",
  "pacoca-de-carne-seca-com-banana",
  "pacu-assado-na-brasa-de-frigideira",
  "pad-thai-adaptado-de-frango",
  "paella-rapida-de-frango",
  "panqueca-coreana-de-legumes",
  "panqueca-de-banana-e-aveia",
  "pao-com-ovo-mexido",
  "pato-no-tucupi-adaptado-com-frango",
  "peixe-fitness-com-cuscuz-e-legumes",
  "peixe-grelhado-com-legumes",
  "penne-com-frango-e-tomate",
  "pipoca-temperada-de-paprica",
  "pirao-de-peixe-catarinense",
  "puttanesca-de-sardinha",
  "quesadilla-de-frango",
  "ratatouille-rapido-de-frigideira",
  "rubacao-paraibano",
  "salada-de-atum-com-grao-de-bico",
  "salada-de-pepino-e-amendoim",
  "salada-proteica-de-frango-e-grao-de-bico",
  "salmao-de-frigideira-com-shoyu-e-limao",
  "sanduiche-de-sardinha-com-tomate",
  "soba-de-campo-grande",
  "sopa-cremosa-de-batata-e-alho",
  "sopa-portuguesa-de-legumes",
  "sopa-rapida-de-legumes-e-frango",
  "sururu-no-leite-de-coco",
  "tabule-de-cuscuz",
  "tacaca-rapido",
  "tacos-rapidos-de-carne-moida",
  "tambaqui-assado-com-vinagrete",
  "tapioca-de-queijo-coalho",
  "tortilla-espanhola-de-batata",
  "virado-paulista-rapido",
  "vitamina-de-banana-com-aveia",
  "wrap-de-frango-com-alface",
  "yakisoba-de-frango",
  // Expansão do dia a dia (64), base aberta (5), camadas
  // regional/fitness (12) e lotes 1 e 2 de cobertura (110).
  // As 10 receitas dos ingredientes novos ainda não têm foto
  // própria: caem no fallback honesto de categoria.
  ...FOTOS_PRATO_EXPANSAO,
  ...FOTOS_PRATO_BASE_ABERTA,
  ...FOTOS_PRATO_CAMADAS,
  ...FOTOS_PRATO_LOTES,
]);

/**
 * Caminho, texto alternativo e selo da imagem ilustrativa da receita.
 * Com foto própria: assets/pratos/<id>.webp, selo "foto ilustrativa do
 * prato" e alt com o título da receita. Sem foto própria ainda: fallback
 * para a foto da categoria, selo "foto ilustrativa" e alt da categoria.
 */
export function imagemReceita(r: Recipe): {
  src: string;
  alt: string;
  categoria: RecipeImageCategory;
  selo: string;
  propria: boolean;
} {
  const categoria = categoriaImagemReceita(r);
  if (FOTOS_PRATO.has(r.id)) {
    return {
      src: `./assets/pratos/${r.id}.webp`,
      alt: `Foto ilustrativa de ${r.titulo.toLowerCase()}`,
      categoria,
      selo: "foto ilustrativa do prato",
      propria: true,
    };
  }
  return {
    src: `./assets/receitas/${categoria}.webp`,
    alt: `Foto ilustrativa de ${DESCRICAO[categoria]}`,
    categoria,
    selo: "foto ilustrativa",
    propria: false,
  };
}
