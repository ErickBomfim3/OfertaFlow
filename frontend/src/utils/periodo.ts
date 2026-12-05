import { agoraFicticio } from '../dados/ficticios'

// Filtro de período (Hoje, 7 dias...) usado em Enviados e Recusados.
// Quantos dias para trás cada opção mostra. "Hoje" é tratado à parte.
export const PERIODOS = { Hoje: 0, '7 dias': 7, '30 dias': 30, '90 dias': 90 }
export type Periodo = keyof typeof PERIODOS

const UM_DIA_EM_MS = 24 * 60 * 60 * 1000

/** Diz se a data (ISO) cai dentro do período, contando a partir do "agora" dos dados fictícios. */
export function estaNoPeriodo(iso: string, periodo: Periodo): boolean {
  const data = new Date(iso)
  if (periodo === 'Hoje') return data.toDateString() === agoraFicticio.toDateString()
  return agoraFicticio.getTime() - data.getTime() <= PERIODOS[periodo] * UM_DIA_EM_MS
}
