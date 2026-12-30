/**
 * Tipos centrais do Dá pra Fazer.
 *
 * A regra de produto mais importante mora nestes tipos: uma receita só entra
 * em "dá pra fazer agora" quando o ingrediente principal foi marcado pela
 * pessoa e nenhum ingrediente essencial está faltando.
 */

/** Refeições atendidas pelo aplicativo, em todos os horários do dia. */
export type Meal = "cafe-da-manha" | "almoco" | "lanche" | "janta" | "doce";

/** Objetivos da categoria fitness. */
export type FitnessGoal = "emagrecer" | "ganhar-massa" | "comer-melhor";

/** Dietas selecionáveis na etapa de filtros. */
export type Diet = "vegetariano" | "vegano" | "pescetariano";

/** Restrições selecionáveis, combináveis com a dieta. */
export type Restriction =
  | "sem-gluten"
  | "sem-leite"
  | "sem-lactose"
  | "sem-ovo"
  | "sem-acucar";

/** Camadas de resultado apresentadas para a pessoa. */
export type MatchLayer = "agora" | "quase-la" | "vale-comprar";

/** Categorias usadas para organizar os chips de ingredientes. */
export type IngredientCategory =
  | "geladeira-e-freezer"
  | "hortifruti"
  | "despensa"
  | "temperos";

/** Marcações nutricionais usadas pelos filtros de dieta e restrição. */
export interface IngredientFlags {
  /** Origem animal em geral: carne, peixe, ovo, leite, mel e derivados. */
  animal?: boolean;
  /** Carne de boi, porco, frango e embutidos de carne. */
  carne?: boolean;
  /** Peixes e frutos do mar. */
  peixe?: boolean;
  ovo?: boolean;
  /** Leite e derivados, mesmo sem lactose. */
  leite?: boolean;
  lactose?: boolean;
  gluten?: boolean;
  /** Açúcar adicionado, mel, leite condensado e similares. */
  acucarAdicionado?: boolean;
}

/** Um ingrediente do catálogo completo de seleção. */
export interface Ingredient {
  id: string;
  nome: string;
  categoria: IngredientCategory;
  flags: IngredientFlags;
  /** Termos alternativos aceitos na busca e na entrada por voz. */
  sinonimos: string[];
  /** Unidade realista do item (g, unidade, xícara, maço...). */
  unidade: string;
  /** Quantidade típica de uma receita para 2 porções, nessa unidade. */
  quantidadeExemplo: number;
}

/** Ingrediente exigido por uma receita, com quantidade aproximada. */
export interface RecipeIngredient {
  ingredienteId: string;
  quantidade: number;
  unidade: string;
  /** Essencial bloqueia a camada "agora" quando falta. */
  essencial: boolean;
  /**
   * Substitutos explícitos e coerentes deste item genérico (ex.: patinho
   * satisfaz "carne", peito satisfaz "frango", tilápia satisfaz "peixe").
   * Nunca é equivalência automática entre cortes/espécies distintos:
   * patinho não satisfaz "carne moída" e tilápia não satisfaz "sardinha".
   */
  substitutos?: string[];
}

/** Tempero indicado no espaço próprio de temperos da receita. */
export interface Seasoning {
  nome: string;
  quantidade: string;
  momento: string;
  essencial: boolean;
  substituicao: string;
}

/** Receita completa, com redação própria e estimativas rotuladas. */
export interface Recipe {
  id: string;
  titulo: string;
  culinaria: string;
  /** Unidade federativa, quando a receita representa um estado ou o DF. */
  uf?: string | undefined;
  refeicoes: Meal[];
  minutos: number;
  porcoes: number;
  dificuldade: "facil" | "media";
  panelas: number;
  /** Ingrediente principal: sem ele marcado, nunca entra em "agora". */
  principalId: string;
  ingredientes: RecipeIngredient[];
  temperos: Seasoning[];
  passos: string[];
  /** Estimativas por porção, nunca promessa de resultado. */
  caloriasEstimadas: number;
  proteinaEstimadaGramas: number;
  /** Verdadeiro quando é uma versão rápida adaptada de um prato tradicional. */
  versaoAdaptada: boolean;
  observacao?: string;
}

/**
 * Preparo em que o item está em casa, quando muda o que ele satisfaz.
 * "Moído" nasceu de um caso real: quem compra patinho e pede para moer
 * no açougue tem um item só — "patinho, moído" —, não patinho mais
 * carne moída (marcar os dois duplicaria a quantidade). O preparo é
 * atributo da seleção, nunca um segundo ingrediente.
 */
export type Preparo = "moido" | "desfiado";

/** Seleção feita pela pessoa na busca atual. Nada vem pré-marcado. */
export interface SelectedIngredient {
  ingredienteId: string;
  /** Quantidade aproximada disponível, na mesma unidade da receita. */
  quantidadeAproximada?: number | undefined;
  /**
   * Item que a pessoa quer usar logo (aproveitar primeiro). É declaração
   * dela, sem data nem validade inventada pelo app: só sobe no ranking
   * as receitas que usam o item, nomeando isso no card.
   */
  usarPrimeiro?: boolean;
  /**
   * Preparo declarado pela pessoa (ex.: patinho moído no açougue).
   * Só vale para cortes elegíveis e nunca é presumido: patinho sem
   * "moído" continua não contando como carne moída.
   */
  preparo?: Preparo | undefined;
}

/** Filtros escolhidos nas etapas do fluxo. */
export interface SearchFilters {
  refeicao?: Meal | undefined;
  minutosMaximos?: number | undefined;
  /** Máximo de ingredientes essenciais faltando (0 = só "agora"). */
  faltantesMaximos?: number | undefined;
  umaPanelaSo?: boolean;
  culinaria?: string | undefined;
  uf?: string | undefined;
  dieta?: Diet | undefined;
  restricoes: Restriction[];
  fitness?: FitnessGoal | undefined;
  metaProteinaGramas?: number | undefined;
  /**
   * Assumir básicos universais de cozinha (sal, óleo/azeite, alho e
   * cebola) como se estivessem em casa. Nunca é silencioso: a tela diz
   * o que está assumindo, com interruptor para desligar, e cada card
   * lista os básicos assumidos. Desligado, básico faltando é faltante
   * leve: não esvazia o resultado, mas também não finge que existe.
   */
  assumirBasicosCozinha?: boolean;
  /**
   * Itens que a pessoa excluiu ("não tenho / não quero X"): receita que
   * contém qualquer um deles sai dos resultados, seja o item essencial
   * ou opcional. Excluir vence básico assumido e substituição: item
   * excluído nunca entra na receita por nenhuma ponte.
   */
  excluidos?: string[];
}

/**
 * Substituição dirigida usada num resultado: o item da receita faltava,
 * a pessoa tinha marcado o substituto seguro da lista dirigida e o card
 * nomeia a troca ("trocando X por Y"), com a nota de preparo quando a
 * troca muda o cozimento. Substituição silenciosa, nunca; e ela nunca
 * satisfaz o ingrediente principal.
 */
export interface SubstituicaoUsada {
  /** Item da receita que faltava (ex.: creme-de-leite). */
  deId: string;
  /** Item marcado que entrou no lugar (ex.: iogurte). */
  paraId: string;
  /** Nota curta de preparo, quando a troca muda o cozimento. */
  nota?: string;
}

/**
 * Uso explícito de preparo num resultado: o item marcado entrou na
 * receita pelo preparo declarado (patinho moído como carne moída).
 * Existe para o card nomear a troca — substituto silencioso, nunca.
 */
export interface PreparoUsado {
  /** Item que a pessoa marcou (ex.: patinho). */
  ingredienteId: string;
  preparo: Preparo;
  /** Item da receita que ele satisfez (ex.: carne-moida). */
  satisfazId: string;
}

/**
 * Item marcado, mas em quantidade menor do que a receita pede (ex.:
 * marcou 1 ovo e a receita pede 4). Não satisfaz o item — a receita
 * não entra em "agora" por ele —, mas o card avisa a quantidade curta
 * em vez de dizer só "falta ovo", porque a pessoa tem ovo, só não o
 * bastante: dá para reduzir a porção ou completar.
 */
export interface QuantidadeInsuficiente {
  /** Item da receita que ficou curto (ex.: ovo). */
  ingredienteId: string;
  /** Item marcado que entrou curto (pode ser substituto/preparo). */
  marcadoId: string;
  /** Quantidade aproximada que a pessoa marcou. */
  tem: number;
  /** Quantidade que a receita pede, na mesma unidade. */
  precisa: number;
  unidade: string;
  essencial: boolean;
}

/** Resultado do motor de combinação, com explicação para a interface. */
export interface MatchResult {
  receita: Recipe;
  camada: MatchLayer;
  pontuacao: number;
  aproveitados: string[];
  faltantesEssenciais: string[];
  faltantesOpcionais: string[];
  /** Básicos de cozinha assumidos (não marcados) que a receita usa. */
  basicosAssumidos: string[];
  /** Preparos declarados que entraram na receita, para o card nomear. */
  preparosUsados: PreparoUsado[];
  /** Substituições dirigidas usadas, para o card nomear cada troca. */
  substituicoesUsadas: SubstituicaoUsada[];
  principalFaltando: boolean;
  /** Verdadeiro quando a receita usa item marcado "usar logo". */
  salvaItemQueVaiVencer: boolean;
  /** Itens "usar logo" aproveitados nesta receita, para o card nomear. */
  itensUsarLogo: string[];
  /** Itens marcados em quantidade menor que a pedida, para o aviso. */
  quantidadesInsuficientes: QuantidadeInsuficiente[];
  explicacao: string;
}
