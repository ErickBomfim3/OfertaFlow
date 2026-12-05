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
