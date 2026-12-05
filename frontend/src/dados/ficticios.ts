/*
  DADOS FICTÍCIOS, só para ver as telas funcionando.

  Nada aqui veio da Shopee nem do Telegram: os produtos, preços, descontos e
  números foram copiados do desenho do Figma. Toda página que usar este
  arquivo mostra a faixa "Dados fictícios" (componente AvisoDadosFicticios).

  Na Fase 3 estes dados saem daqui e passam a vir do backend (banco de dados).
*/

export type StatusDaOferta = 'pendente' | 'aprovado' | 'publicado' | 'recusado'

export type OfertaPendente = {
  id: number
  nome: string
  precoOriginal: number
  precoAtual: number
  descontoPercentual: number
}

export type Atividade = {
  id: number
  titulo: string
  descricao: string
  status: StatusDaOferta
  horario: string
}

export type PontoDoGrafico = { dia: string; encontradas: number; publicadas: number }

export const indicadores = {
  ofertasEncontradas: 1284,
  aguardandoAprovacao: 24,
  enviados: 986,
  recusados: 274,
}

export const ofertasPendentes: OfertaPendente[] = [
  { id: 1, nome: 'Fone Bluetooth', precoOriginal: 138.31, precoAtual: 89.9, descontoPercentual: 35 },
  { id: 2, nome: 'Teclado Mecânico', precoOriginal: 199.87, precoAtual: 149.9, descontoPercentual: 25 },
  { id: 3, nome: 'Smartwatch', precoOriginal: 199.83, precoAtual: 119.9, descontoPercentual: 40 },
]

export const desempenhoDaSemana: PontoDoGrafico[] = [
  { dia: 'Seg', encontradas: 140, publicadas: 112 },
  { dia: 'Ter', encontradas: 172, publicadas: 132 },
  { dia: 'Qua', encontradas: 155, publicadas: 120 },
  { dia: 'Qui', encontradas: 212, publicadas: 168 },
  { dia: 'Sex', encontradas: 180, publicadas: 138 },
  { dia: 'Sáb', encontradas: 196, publicadas: 152 },
  { dia: 'Dom', encontradas: 232, publicadas: 172 },
]

export const integracoes = {
  shopee: { conectado: true, descricao: 'Captura de ofertas ativa' },
  telegram: { conectado: true, descricao: 'Canal de ofertas conectado' },
}

export const atividadesRecentes: Atividade[] = [
  { id: 1, titulo: 'Fone Bluetooth encontrado', descricao: 'Nova oferta adicionada à fila', status: 'pendente', horario: '14:42' },
  { id: 2, titulo: 'Mouse sem fio aprovado', descricao: 'Aprovado pelo administrador', status: 'aprovado', horario: '14:38' },
  { id: 3, titulo: 'Caixa de som publicada', descricao: 'Enviada para o canal do Telegram', status: 'publicado', horario: '14:37' },
  { id: 4, titulo: 'Carregador USB-C recusado', descricao: 'Removido da fila de aprovação', status: 'recusado', horario: '14:31' },
]
