// Formata valores do jeito brasileiro, usando o próprio navegador (Intl).

const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const numero = new Intl.NumberFormat('pt-BR')

/** 89.9 → "R$ 89,90" */
export function formatarReais(valor: number): string {
  return reais.format(valor)
}

/** 1284 → "1.284" */
export function formatarNumero(valor: number): string {
  return numero.format(valor)
}

/** 12 → "há 12 min", 60 → "há 1 h", 130 → "há 2 h" */
export function formatarTempoNaFila(minutos: number): string {
  if (minutos < 60) return `há ${minutos} min`
  return `há ${Math.floor(minutos / 60)} h`
}

const data = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
const hora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })

/** "2026-12-05T14:37:00" → "05/12/2026" */
export function formatarData(iso: string): string {
  return data.format(new Date(iso))
}

/** "2026-12-05T14:37:00" → "14:37" */
export function formatarHora(iso: string): string {
  return hora.format(new Date(iso))
}

const percentual = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

/** 78.86 → "78,9%" (uma casa decimal) */
export function formatarPercentual(valor: number): string {
  return `${percentual.format(valor)}%`
}
