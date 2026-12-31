/**
 * Retenção "segunda noite" sem rastrear ninguém.
 *
 * Pergunta dos feedbacks: a pessoa volta outro dia ou usa uma vez só?
 * Para responder sem conta e sem identificador, guardamos NESTE aparelho
 * só duas datas (primeira e última visita, formato AAAA-MM-DD). Ao abrir
 * num dia diferente do último, sai um evento anônimo com a faixa de
 * distância ("dia_seguinte", "2_7_dias"...) — nunca a data, nunca um id,
 * nunca ingrediente ou nome. Quem apaga os dados do navegador recomeça
 * como primeira visita; é uma contagem aproximada, assumida como tal.
 */

export type FaixaRetorno =
  | "primeira_vez"
  | "mesmo_dia"
  | "dia_seguinte"
  | "2_7_dias"
  | "8_30_dias"
  | "31_mais_dias";

export interface VisitasGuardadas {
  primeira: string;
  ultima: string;
}

const DATA_VALIDA = /^\d{4}-\d{2}-\d{2}$/;

/** Dia local de hoje como AAAA-MM-DD (fuso da pessoa, não UTC). */
export function diaLocal(agora: Date = new Date()): string {
  const dois = (n: number) => String(n).padStart(2, "0");
  return `${agora.getFullYear()}-${dois(agora.getMonth() + 1)}-${dois(agora.getDate())}`;
}

/** Dias inteiros entre duas datas AAAA-MM-DD; null se alguma for inválida. */
export function diasEntre(de: string, ate: string): number | null {
  if (!DATA_VALIDA.test(de) || !DATA_VALIDA.test(ate)) return null;
  const ms = Date.parse(`${ate}T00:00:00Z`) - Date.parse(`${de}T00:00:00Z`);
  if (!Number.isFinite(ms)) return null;
  return Math.round(ms / 86_400_000);
}

/** Faixa de retorno a partir da distância em dias desde a última visita. */
export function faixaDeRetorno(diasDesdeUltima: number | null): FaixaRetorno {
  if (diasDesdeUltima === null) return "primeira_vez";
  if (diasDesdeUltima <= 0) return "mesmo_dia";
  if (diasDesdeUltima === 1) return "dia_seguinte";
  if (diasDesdeUltima <= 7) return "2_7_dias";
  if (diasDesdeUltima <= 30) return "8_30_dias";
  return "31_mais_dias";
}

/**
 * Decide a faixa desta abertura e o novo registro a guardar.
 * `guardadas` é o que estava salvo (pode vir corrompido: vira primeira vez).
 */
export function registrarVisita(
  guardadas: unknown,
  hoje: string,
): { faixa: FaixaRetorno; guardar: VisitasGuardadas } {
  const anterior = (guardadas ?? {}) as Partial<VisitasGuardadas>;
  const primeiraValida =
    typeof anterior.primeira === "string" && DATA_VALIDA.test(anterior.primeira)
      ? anterior.primeira
      : hoje;
  const ultimaValida =
    typeof anterior.ultima === "string" && DATA_VALIDA.test(anterior.ultima)
      ? anterior.ultima
      : null;
  return {
    faixa: faixaDeRetorno(ultimaValida ? diasEntre(ultimaValida, hoje) : null),
    guardar: { primeira: primeiraValida, ultima: hoje },
  };
}
