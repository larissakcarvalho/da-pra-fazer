/**
 * Analytics mínimo e respeitoso do Dá pra Fazer.
 *
 * O que é medido: só contagens de uso (visita, quantidade de ingredientes
 * marcados, chegada aos resultados, abertura de receita, favoritar, pôr na
 * lista e feedback). Nunca são enviados nome, e-mail, texto livre nem quais
 * ingredientes a pessoa marcou.
 *
 * Como funciona: usa o Vercel Web Analytics, que só passa a coletar depois
 * de habilitar "Web Analytics" no painel do projeto na Vercel (o script
 * oficial já está no index.html). Sem habilitar, nada é enviado e o app
 * funciona igual. Nenhuma chave é necessária no código.
 *
 * O arquivo se chama eventos.ts de propósito: bloqueadores de anúncios
 * barram qualquer módulo chamado analytics.js pelo nome, e como o main.ts
 * importa registrarEvento daqui, o app inteiro abria em branco para quem
 * usa bloqueador (relato real em 2026-12-29). Não renomeie de volta.
 */

type ValorEvento = string | number | boolean;

type JanelaComAnalytics = Window & {
  va?: (acao: string, dados?: { name: string; data?: Record<string, ValorEvento> }) => void;
  vaq?: unknown[];
};

/** Eventos permitidos: lista fechada para nenhum dado novo vazar sem revisão. */
export type EventoProduto =
  | "marcou_ingredientes"
  | "chegou_resultados"
  | "abriu_receita"
  | "favoritou"
  | "adicionou_lista"
  | "feedback"
  // Retenção: voltou outro dia (só a faixa de distância, sem data nem id).
  | "voltou_outro_dia"
  // "Quase lá": abriu pra cozinhar mesmo faltando item ou pôs na lista
  // pra amanhã (só a escolha e a camada, nunca o ingrediente).
  | "quase_la_escolha";

/**
 * Registra um evento de uso. Só aceita números, booleanos e rótulos curtos
 * de uma lista conhecida (ex.: origem "manual" ou "receita"); qualquer
 * texto livre é descartado aqui, antes de sair do navegador.
 */
export function registrarEvento(nome: EventoProduto, dados: Record<string, ValorEvento> = {}): void {
  try {
    const janela = window as JanelaComAnalytics;
    const seguros: Record<string, ValorEvento> = {};
    for (const [chave, valor] of Object.entries(dados)) {
      if (typeof valor === "number" && Number.isFinite(valor)) seguros[chave] = valor;
      else if (typeof valor === "boolean") seguros[chave] = valor;
      else if (typeof valor === "string" && /^[a-z0-9_-]{1,32}$/.test(valor)) seguros[chave] = valor;
    }
    if (typeof janela.va === "function") {
      janela.va("event", { name: nome, data: seguros });
    }
    // Sem o script da Vercel (analytics não habilitado), o evento é
    // simplesmente descartado: nada fica guardado nem é enviado depois.
  } catch {
    // Analytics nunca pode quebrar o app.
  }
}
