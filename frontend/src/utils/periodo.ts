import { agoraFicticio } from '../dados/ficticios'

export const PERIODOS = { Hoje: 0, '7 dias': 7, '30 dias': 30, '90 dias': 90 }
export type Periodo = keyof typeof PERIODOS

const UM_DIA_EM_MS = 24 * 60 * 60 * 1000

export function estaNoPeriodo(iso: string, periodo: Periodo): boolean {
  const data = new Date(iso)
  if (periodo === 'Hoje') return data.toDateString() === agoraFicticio.toDateString()
  return agoraFicticio.getTime() - data.getTime() <= PERIODOS[periodo] * UM_DIA_EM_MS
}
