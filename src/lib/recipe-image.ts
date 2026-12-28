/**
 * Imagem ilustrativa de cada receita, por categoria coerente.
 *
 * As fotos são editoriais geradas para o projeto e representam a categoria
 * do prato (frango, peixe, massa italiana, doce...), não o prato exato.
 * Por isso o texto alternativo diz "Foto ilustrativa de ..." e o selo na
 * interface diz "foto ilustrativa".
 */
import type { Recipe } from "../types.js";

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
const PEIXES = new Set(["peixe", "atum", "sardinha", "bacalhau", "tambaqui", "pacu", "sururu"]);
const CAMAROES = new Set(["camarao"]);
const CARNES = new Set(["carne", "carne-moida", "carne-de-sol", "linguica", "bacon"]);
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
  if (r.principalId === "frango") {
    return r.refeicoes.includes("lanche") && !r.refeicoes.includes("almoco") ? "lanche" : "frango";
  }
  if (CARNES.has(r.principalId)) return "carne";
  if (["feijao", "feijao-fradinho", "lentilha", "grao-de-bico"].includes(r.principalId)) return "feijao";
  if (r.principalId === "ovo") return "ovo";
  if (["arroz", "arroz-cozido"].includes(r.principalId)) return "arroz-brasileiro";
  if (r.principalId === "macarrao") return "massa-italiana";
  if (["cuscuz", "tapioca", "aveia", "banana", "iogurte"].includes(r.principalId)) return "cafe-da-manha";
  if (r.refeicoes.includes("lanche") && !r.refeicoes.includes("almoco")) return "lanche";
  return "salada-vegetariano";
}

/** Caminho e texto alternativo da imagem ilustrativa da receita. */
export function imagemReceita(r: Recipe): { src: string; alt: string; categoria: RecipeImageCategory } {
  const categoria = categoriaImagemReceita(r);
  return {
    src: `./assets/receitas/${categoria}.webp`,
    alt: `Foto ilustrativa de ${DESCRICAO[categoria]}`,
    categoria,
  };
}
