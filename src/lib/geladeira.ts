/**
 * Tipos e regras puras do reconhecimento de foto da geladeira.
 *
 * Este módulo não faz rede nem toca no DOM: ele só valida e organiza o que
 * volta do servidor, para poder ser testado sem navegador. Quem reduz a foto
 * e chama a rota é `geladeira-cliente.ts`; quem fala com o modelo de visão
 * é a função serverless em `api/reconhecer-geladeira.mjs`.
 *
 * Regra de produto que vale aqui também: nada é marcado sozinho. O
 * reconhecimento devolve sugestões para a pessoa confirmar item a item.
 */

/** Rota da função serverless que reconhece a foto. */
export const ROTA_RECONHECER_GELADEIRA = "/api/reconhecer-geladeira";

/** Tamanho máximo da foto já reduzida, em bytes (1,5 MiB). */
export const TAMANHO_MAXIMO_FOTO_BYTES = Math.floor(1.5 * 1024 * 1024);

/** Lado maior da foto reduzida no aparelho, em pixels. */
export const LADO_MAIOR_FOTO_PX = 1024;

/** Reconhecimentos por dia e por IP, aplicados no servidor. */
export const LIMITE_DIARIO_POR_IP = 10;

/** Um item sugerido pelo reconhecimento, já conferido contra o catálogo. */
export interface ItemReconhecido {
  /** Identificador do catálogo de ingredientes (ex.: "ovo"). */
  id: string;
  /** Nome vindo do catálogo, nunca o texto livre que o modelo devolveu. */
  nome: string;
  /** Confiança entre 0 e 1. É estimativa do modelo, não certeza. */
  confianca: number;
}

/** Motivos de falha que a interface precisa distinguir para responder bem. */
export type CodigoErroGeladeira =
  /** Servidor sem chave ou modelo fora do ar: cair na conferência manual. */
  | "indisponivel"
  /** Limite de 10 reconhecimentos por dia atingido neste IP. */
  | "limite-diario"
  /** Foto maior que o máximo aceito, mesmo depois de reduzir. */
  | "foto-grande"
  /** Arquivo que não é imagem válida ou corpo malformado. */
  | "foto-invalida"
  /** Sem rede ou resposta inesperada. */
  | "erro-rede";

/** Resultado organizado do reconhecimento, pronto para a interface. */
export type ResultadoReconhecimento =
  | {
      ok: true;
      /** Sugestões ordenadas da maior para a menor confiança. */
      itens: ItemReconhecido[];
      /** Quantos reconhecimentos ainda restam hoje, se o servidor informou. */
      restantesHoje?: number;
    }
  | {
      ok: false;
      codigo: CodigoErroGeladeira;
      /** Mensagem curta em pt-BR, pronta para mostrar à pessoa. */
      mensagem: string;
    };

/** Item preparado para a tela de confirmação, um a um. */
export interface ItemParaConfirmacao extends ItemReconhecido {
  /** Verdadeiro se a pessoa já tinha marcado este item antes da foto. */
  jaMarcado: boolean;
  /**
   * Sugestão de caixa já marcada na tela de confirmação (confiança alta e
   * item ainda não marcado). É só o estado inicial da caixa: quem decide é
   * a pessoa, e nada entra na seleção sem ela confirmar.
   */
  sugeridoConfirmado: boolean;
}

/** Confiança mínima para a caixa de confirmação nascer marcada. */
export const CONFIANCA_PARA_SUGERIR_CONFIRMACAO = 0.7;

/** Forma mínima de um item do catálogo para a filtragem. */
export interface ItemCatalogoMinimo {
  id: string;
  nome: string;
}

/**
 * Normaliza a confiança para a faixa de 0 a 1.
 * O modelo é instruído a responder de 0 a 1, mas às vezes responde em
 * porcentagem (0 a 100); valores acima de 1 são tratados como porcentagem.
 */
export function normalizarConfianca(valor: unknown): number {
  if (typeof valor !== "number" || !Number.isFinite(valor)) return 0;
  const fracao = valor > 1 ? valor / 100 : valor;
  return Math.min(1, Math.max(0, fracao));
}

/**
 * Filtra itens brutos (do modelo ou do servidor) contra o catálogo:
 * descarta id fora do catálogo, usa o nome do catálogo, junta duplicados
 * ficando com a maior confiança e ordena da maior para a menor.
 */
export function filtrarItensReconhecidos(
  brutos: unknown,
  catalogo: readonly ItemCatalogoMinimo[],
): ItemReconhecido[] {
  if (!Array.isArray(brutos)) return [];
  const nomePorId = new Map(catalogo.map((item) => [item.id, item.nome]));
  const melhorPorId = new Map<string, ItemReconhecido>();

  for (const bruto of brutos) {
    if (typeof bruto !== "object" || bruto === null) continue;
    const { id, confianca } = bruto as { id?: unknown; confianca?: unknown };
    if (typeof id !== "string") continue;
    const nome = nomePorId.get(id);
    if (nome === undefined) continue; // Fora do catálogo: nunca entra.
    const item: ItemReconhecido = {
      id,
      nome,
      confianca: normalizarConfianca(confianca),
    };
    const anterior = melhorPorId.get(id);
    if (!anterior || item.confianca > anterior.confianca) {
      melhorPorId.set(id, item);
    }
  }

  return [...melhorPorId.values()].sort(
    (a, b) => b.confianca - a.confianca || a.nome.localeCompare(b.nome, "pt-BR"),
  );
}

/** Resultado da validação de uma foto em base64. */
export interface ValidacaoFoto {
  ok: boolean;
  /** Tamanho estimado do arquivo decodificado, em bytes. */
  bytes: number;
  codigo?: CodigoErroGeladeira;
  mensagem?: string;
}

/**
 * Valida uma foto em base64 puro (sem o prefixo "data:...;base64,"):
 * formato do texto e tamanho máximo. Não decodifica a imagem.
 */
export function validarFotoBase64(
  base64: unknown,
  tamanhoMaximoBytes: number = TAMANHO_MAXIMO_FOTO_BYTES,
): ValidacaoFoto {
  if (typeof base64 !== "string" || base64.length === 0) {
    return {
      ok: false,
      bytes: 0,
      codigo: "foto-invalida",
      mensagem: "Nenhuma foto foi enviada. Tenta de novo ou marca os itens na mão.",
    };
  }
  // Base64 válido: só o alfabeto padrão, com no máximo dois "=" no fim e
  // comprimento múltiplo de 4. Espaços e quebras de linha não são aceitos
  // porque o cliente sempre envia o texto limpo.
  if (base64.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
    return {
      ok: false,
      bytes: 0,
      codigo: "foto-invalida",
      mensagem: "A foto chegou num formato que não deu para ler. Tenta outra foto.",
    };
  }
  const preenchimento = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  const bytes = Math.floor((base64.length * 3) / 4) - preenchimento;
  if (bytes > tamanhoMaximoBytes) {
    return {
      ok: false,
      bytes,
      codigo: "foto-grande",
      mensagem: "A foto ficou grande demais. Tenta uma foto mais de perto ou marca os itens na mão.",
    };
  }
  return { ok: true, bytes };
}

/**
 * Calcula as dimensões da foto reduzida: o lado maior vira no máximo
 * `ladoMaiorPx`, mantendo a proporção e nunca ampliando foto pequena.
 */
export function calcularDimensoesReduzidas(
  largura: number,
  altura: number,
  ladoMaiorPx: number = LADO_MAIOR_FOTO_PX,
): { largura: number; altura: number } {
  if (!(largura > 0) || !(altura > 0)) return { largura: 0, altura: 0 };
  const maior = Math.max(largura, altura);
  if (maior <= ladoMaiorPx) return { largura, altura };
  const escala = ladoMaiorPx / maior;
  return {
    largura: Math.max(1, Math.round(largura * escala)),
    altura: Math.max(1, Math.round(altura * escala)),
  };
}

/**
 * Prepara os itens reconhecidos para a confirmação um a um, sabendo o que
 * a pessoa já tinha marcado. Não marca nada: só organiza a tela.
 */
export function itensParaConfirmacao(
  itens: readonly ItemReconhecido[],
  idsJaMarcados: ReadonlySet<string>,
): ItemParaConfirmacao[] {
  return itens.map((item) => {
    const jaMarcado = idsJaMarcados.has(item.id);
    return {
      ...item,
      jaMarcado,
      sugeridoConfirmado:
        !jaMarcado && item.confianca >= CONFIANCA_PARA_SUGERIR_CONFIRMACAO,
    };
  });
}

/**
 * Interpreta a resposta HTTP do servidor e devolve o resultado organizado,
 * já filtrando os itens contra o catálogo (defesa extra: mesmo que o
 * servidor mude, id fora do catálogo não chega à tela).
 */
export function interpretarRespostaServidor(
  statusHttp: number,
  corpo: unknown,
  catalogo: readonly ItemCatalogoMinimo[],
): ResultadoReconhecimento {
  const dados =
    typeof corpo === "object" && corpo !== null
      ? (corpo as Record<string, unknown>)
      : {};

  if (statusHttp >= 200 && statusHttp < 300) {
    const resultado: ResultadoReconhecimento = {
      ok: true,
      itens: filtrarItensReconhecidos(dados.itens, catalogo),
    };
    if (typeof dados.restantesHoje === "number") {
      resultado.restantesHoje = dados.restantesHoje;
    }
    return resultado;
  }

  const mensagemServidor =
    typeof dados.mensagem === "string" && dados.mensagem.length > 0
      ? dados.mensagem
      : undefined;

  if (statusHttp === 429 || dados.erro === "limite-diario") {
    return {
      ok: false,
      codigo: "limite-diario",
      mensagem:
        mensagemServidor ??
        `Você já usou os ${LIMITE_DIARIO_POR_IP} reconhecimentos de foto de hoje. Marca os itens na mão por enquanto.`,
    };
  }
  if (statusHttp === 413 || dados.erro === "foto-grande") {
    return {
      ok: false,
      codigo: "foto-grande",
      mensagem:
        mensagemServidor ??
        "A foto ficou grande demais. Tenta uma foto mais de perto ou marca os itens na mão.",
    };
  }
  if (statusHttp === 400 || dados.erro === "foto-invalida") {
    return {
      ok: false,
      codigo: "foto-invalida",
      mensagem:
        mensagemServidor ??
        "Não deu para ler essa foto. Tenta outra ou marca os itens na mão.",
    };
  }
  // 503 (sem chave), 502 (modelo falhou) e qualquer outro erro do servidor:
  // a saída honesta é a conferência manual, sem travar a pessoa.
  return {
    ok: false,
    codigo: "indisponivel",
    mensagem:
      mensagemServidor ??
      "O reconhecimento por foto está indisponível agora. Confere e marca os itens na mão.",
  };
}
