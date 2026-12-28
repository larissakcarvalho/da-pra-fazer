/**
 * Lado do aparelho do reconhecimento de foto da geladeira.
 *
 * Fluxo: a foto é reduzida aqui mesmo (lado maior de ~1024px, JPEG), só a
 * versão reduzida sai do aparelho para a nossa rota, e a resposta volta como
 * sugestões para confirmação item a item. A foto original nunca é enviada.
 *
 * Sem chave no servidor, com limite diário estourado ou sem rede, o retorno
 * é um erro organizado com mensagem pronta: a interface cai na conferência
 * manual em vez de travar.
 */
import { INGREDIENTES } from "../data/ingredients.js";
import {
  LADO_MAIOR_FOTO_PX,
  ROTA_RECONHECER_GELADEIRA,
  TAMANHO_MAXIMO_FOTO_BYTES,
  calcularDimensoesReduzidas,
  interpretarRespostaServidor,
  validarFotoBase64,
  type ItemCatalogoMinimo,
  type ResultadoReconhecimento,
} from "./geladeira.js";

/** Foto já reduzida, pronta para enviar. */
export interface FotoReduzida {
  /** JPEG em base64 puro, sem o prefixo "data:...;base64,". */
  base64: string;
  mimeType: "image/jpeg";
  largura: number;
  altura: number;
  /** Tamanho do JPEG reduzido, em bytes. */
  bytes: number;
}

/** Opções do envio, com pontos de injeção para teste. */
export interface OpcoesReconhecimento {
  /** Catálogo usado para filtrar a resposta. Padrão: catálogo do app. */
  catalogo?: readonly ItemCatalogoMinimo[];
  /** Rota do servidor. Padrão: {@link ROTA_RECONHECER_GELADEIRA}. */
  rota?: string;
  /** `fetch` alternativo, usado nos testes. */
  fetchImpl?: typeof fetch;
  /** Sinal para cancelar o envio (ex.: a pessoa fechou a tela). */
  sinal?: AbortSignal;
}

/**
 * Reduz a foto no aparelho: decodifica, desenha num canvas com o lado
 * maior de ~1024px e exporta JPEG. Se ainda passar do tamanho máximo,
 * tenta de novo com qualidade e lado menores antes de desistir.
 *
 * Lança erro se o arquivo não for uma imagem legível; quem chama trata.
 */
export async function reduzirFoto(arquivo: Blob): Promise<FotoReduzida> {
  const bitmap = await decodificarImagem(arquivo);
  try {
    // Da melhor qualidade para a menor; a primeira que couber no limite vence.
    const tentativas = [
      { ladoMaior: LADO_MAIOR_FOTO_PX, qualidade: 0.82 },
      { ladoMaior: LADO_MAIOR_FOTO_PX, qualidade: 0.65 },
      { ladoMaior: 768, qualidade: 0.6 },
    ];
    let ultima: FotoReduzida | undefined;
    for (const tentativa of tentativas) {
      const { largura, altura } = calcularDimensoesReduzidas(
        bitmap.width,
        bitmap.height,
        tentativa.ladoMaior,
      );
      const blob = await desenharJpeg(bitmap, largura, altura, tentativa.qualidade);
      ultima = {
        base64: await blobParaBase64(blob),
        mimeType: "image/jpeg",
        largura,
        altura,
        bytes: blob.size,
      };
      if (ultima.bytes <= TAMANHO_MAXIMO_FOTO_BYTES) return ultima;
    }
    // Devolve a menor tentativa mesmo assim: a validação de tamanho no
    // envio transforma isso em mensagem clara, sem perder o caminho manual.
    return ultima as FotoReduzida;
  } finally {
    bitmap.close?.();
  }
}

/** Decodifica a imagem respeitando a orientação da foto do celular. */
async function decodificarImagem(arquivo: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(arquivo, { imageOrientation: "from-image" });
  } catch {
    // Navegadores antigos podem recusar a opção de orientação.
    return createImageBitmap(arquivo);
  }
}

/** Desenha o bitmap num canvas do tamanho pedido e exporta JPEG. */
function desenharJpeg(
  bitmap: ImageBitmap,
  largura: number,
  altura: number,
  qualidade: number,
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = largura;
  canvas.height = altura;
  const contexto = canvas.getContext("2d");
  if (!contexto) return Promise.reject(new Error("Canvas indisponível neste navegador."));
  contexto.drawImage(bitmap, 0, 0, largura, altura);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Não deu para reduzir a foto.")),
      "image/jpeg",
      qualidade,
    );
  });
}

/** Converte um Blob em base64 puro, em pedaços para não estourar a pilha. */
async function blobParaBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binario = "";
  const tamanhoPedaco = 0x8000;
  for (let i = 0; i < bytes.length; i += tamanhoPedaco) {
    binario += String.fromCharCode(...bytes.subarray(i, i + tamanhoPedaco));
  }
  return btoa(binario);
}

/**
 * Envia uma foto já reduzida para a rota de reconhecimento e organiza a
 * resposta. Nunca lança por erro do servidor ou de rede: devolve o erro
 * com código e mensagem para a interface cair na conferência manual.
 */
export async function enviarFotoParaReconhecimento(
  foto: Pick<FotoReduzida, "base64" | "mimeType">,
  opcoes: OpcoesReconhecimento = {},
): Promise<ResultadoReconhecimento> {
  const catalogo = opcoes.catalogo ?? INGREDIENTES;

  // Valida antes de gastar rede (e de gastar o limite diário no servidor).
  const validacao = validarFotoBase64(foto.base64);
  if (!validacao.ok) {
    return {
      ok: false,
      codigo: validacao.codigo ?? "foto-invalida",
      mensagem: validacao.mensagem ?? "Não deu para ler essa foto.",
    };
  }

  const buscar = opcoes.fetchImpl ?? fetch;
  let resposta: Response;
  try {
    resposta = await buscar(opcoes.rota ?? ROTA_RECONHECER_GELADEIRA, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fotoBase64: foto.base64, mimeType: foto.mimeType }),
      ...(opcoes.sinal ? { signal: opcoes.sinal } : {}),
    });
  } catch {
    return {
      ok: false,
      codigo: "erro-rede",
      mensagem:
        "Sem conexão para reconhecer a foto agora. Confere e marca os itens na mão.",
    };
  }

  let corpo: unknown;
  try {
    corpo = await resposta.json();
  } catch {
    corpo = undefined; // Corpo não-JSON vira "indisponível" na interpretação.
  }
  return interpretarRespostaServidor(resposta.status, corpo, catalogo);
}

/**
 * Caminho completo a partir do arquivo escolhido ou fotografado:
 * reduz no aparelho e envia. Arquivo que não é imagem legível vira o
 * erro "foto-invalida", também sem lançar.
 */
export async function reconhecerFotoGeladeira(
  arquivo: Blob,
  opcoes: OpcoesReconhecimento = {},
): Promise<ResultadoReconhecimento> {
  let foto: FotoReduzida;
  try {
    foto = await reduzirFoto(arquivo);
  } catch {
    return {
      ok: false,
      codigo: "foto-invalida",
      mensagem:
        "Não deu para abrir essa imagem. Tenta outra foto ou marca os itens na mão.",
    };
  }
  return enviarFotoParaReconhecimento(foto, opcoes);
}
