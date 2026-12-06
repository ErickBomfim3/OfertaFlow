const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const numero = new Intl.NumberFormat('pt-BR')

export function formatarReais(valor: number): string {
  return reais.format(valor)
}

export function formatarNumero(valor: number): string {
  return numero.format(valor)
}

export function formatarTempoNaFila(minutos: number): string {
  if (minutos < 60) return `há ${minutos} min`
  return `há ${Math.floor(minutos / 60)} h`
}

const data = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
const hora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })

export function formatarData(iso: string): string {
  return data.format(new Date(iso))
}

export function formatarHora(iso: string): string {
  return hora.format(new Date(iso))
}

const percentual = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export function formatarPercentual(valor: number): string {
  return `${percentual.format(valor)}%`
}
