/*
  DADOS FICTÍCIOS, só para ver as telas funcionando.

  Nada aqui veio da Shopee nem do Telegram: os produtos, preços, descontos e
  números foram copiados do desenho do Figma. Toda página que usar este
  arquivo mostra a faixa "Dados fictícios" (componente AvisoDadosFicticios).

  Na Fase 3 estes dados saem daqui e passam a vir do backend (banco de dados).
*/

export type StatusDaOferta = 'pendente' | 'aprovado' | 'publicado' | 'recusado'

export type Categoria = 'Áudio' | 'Informática' | 'Eletrônicos' | 'Acessórios' | 'Casa'

export type OfertaPendente = {
  id: number
  idShopee: string
  nome: string
  categoria: Categoria
  precoOriginal: number
  precoAtual: number
  descontoPercentual: number
  minutosNaFila: number
}

export type Atividade = {
  id: number
  titulo: string
  descricao: string
  status: StatusDaOferta
  horario: string
}

// Um envio ao Telegram. Só conta como "publicado" quando o Telegram confirma
// (devolve o número da mensagem). Se o Telegram recusou, o envio fica como
// "falha", com o motivo, e não entra no total de enviados.
export type StatusDoEnvio = 'publicado' | 'falha'

export type ErroDeEnvio = {
  titulo: string
  descricao: string
  codigo: string
  tentativa: number
  maximoDeTentativas: number
}

export type Envio = {
  id: number
  idShopee: string
  nome: string
  categoria: Categoria
  precoOriginal: number
  precoAtual: number
  descontoPercentual: number
  /** Data e hora da publicação (ou da última tentativa, se falhou), no formato ISO. */
  enviadoEm: string
  status: StatusDoEnvio
  canal: string
  linkShopee: string
  /** Só existe quando o Telegram confirmou a publicação. */
  linkNoCanal?: string
  visualizacoes?: number
  erro?: ErroDeEnvio
}

export type PontoDoGrafico = { dia: string; encontradas: number; publicadas: number }

export const indicadores = {
  ofertasEncontradas: 1284,
  aguardandoAprovacao: 24,
  enviados: 986,
  recusados: 274,
}

export const ofertasPendentes: OfertaPendente[] = [
  { id: 1, idShopee: '2381947', nome: 'Fone Bluetooth', categoria: 'Áudio', precoOriginal: 138.31, precoAtual: 89.9, descontoPercentual: 35, minutosNaFila: 12 },
  { id: 2, idShopee: '2379120', nome: 'Teclado Mecânico', categoria: 'Informática', precoOriginal: 199.87, precoAtual: 149.9, descontoPercentual: 25, minutosNaFila: 26 },
  { id: 3, idShopee: '2377455', nome: 'Smartwatch', categoria: 'Eletrônicos', precoOriginal: 199.83, precoAtual: 119.9, descontoPercentual: 40, minutosNaFila: 41 },
  { id: 4, idShopee: '2374018', nome: 'Mouse sem fio', categoria: 'Informática', precoOriginal: 79.9, precoAtual: 54.9, descontoPercentual: 31, minutosNaFila: 60 },
  { id: 5, idShopee: '2370862', nome: 'Caixa de som Bluetooth', categoria: 'Áudio', precoOriginal: 249.0, precoAtual: 169.9, descontoPercentual: 32, minutosNaFila: 75 },
  { id: 6, idShopee: '2368533', nome: 'Carregador USB-C 20W', categoria: 'Acessórios', precoOriginal: 89.9, precoAtual: 59.9, descontoPercentual: 33, minutosNaFila: 120 },
]

export const resumoDeHoje = { encontrados: 18, aprovados: 12, recusados: 4 }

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

// "Agora" de mentira, usado pelos filtros de período (Hoje, 7 dias...) da
// página de enviados. Se usássemos a data real do computador, os exemplos
// abaixo sumiriam do filtro "Hoje" a partir de amanhã.
export const agoraFicticio = new Date('2026-12-05T15:00:00')

export const resumoDeEnvios = { totalPublicados: 986, enviadosHoje: 12, aMaisQueOntem: 3, falhas: 3, aguardandoNovaTentativa: 2 }

export const envios: Envio[] = [
  { id: 48215, idShopee: '2374018', nome: 'Mouse sem fio', categoria: 'Informática', precoOriginal: 79.9, precoAtual: 54.9, descontoPercentual: 31, enviadoEm: '2026-12-05T14:39:00', status: 'publicado', canal: '@ofertaflow_ofertas', linkShopee: 'shopee.com.br/product/38291/2374018', linkNoCanal: 't.me/ofertaflow_ofertas/4822', visualizacoes: 1102 },
  { id: 48213, idShopee: '2370862', nome: 'Caixa de som Bluetooth', categoria: 'Áudio', precoOriginal: 249.0, precoAtual: 169.9, descontoPercentual: 32, enviadoEm: '2026-12-05T14:37:00', status: 'publicado', canal: '@ofertaflow_ofertas', linkShopee: 'shopee.com.br/product/38291/2370862', linkNoCanal: 't.me/ofertaflow_ofertas/4821', visualizacoes: 1284 },
  {
    id: 48207, idShopee: '2365210', nome: 'Fone TWS com estojo de carga', categoria: 'Áudio', precoOriginal: 119.9, precoAtual: 69.9, descontoPercentual: 42, enviadoEm: '2026-12-05T13:52:00', status: 'falha', canal: '@ofertaflow_ofertas', linkShopee: 'shopee.com.br/product/38291/2365210',
    erro: { titulo: 'Falha no envio ao Telegram', descricao: 'O bot não tem permissão para publicar no canal @ofertaflow_ofertas. Verifique se ele ainda é administrador do canal e tente novamente.', codigo: '403 – Forbidden', tentativa: 2, maximoDeTentativas: 3 },
  },
  { id: 48198, idShopee: '2361774', nome: 'Lâmpada inteligente Wi-Fi', categoria: 'Casa', precoOriginal: 59.9, precoAtual: 39.9, descontoPercentual: 33, enviadoEm: '2026-12-05T11:20:00', status: 'publicado', canal: '@ofertaflow_ofertas', linkShopee: 'shopee.com.br/product/38291/2361774', linkNoCanal: 't.me/ofertaflow_ofertas/4818', visualizacoes: 2310 },
  { id: 48190, idShopee: '2358096', nome: 'Garrafa térmica 500 ml', categoria: 'Casa', precoOriginal: 89.9, precoAtual: 49.9, descontoPercentual: 44, enviadoEm: '2026-12-05T09:05:00', status: 'publicado', canal: '@ofertaflow_ofertas', linkShopee: 'shopee.com.br/product/38291/2358096', linkNoCanal: 't.me/ofertaflow_ofertas/4815', visualizacoes: 2875 },
  {
    id: 48176, idShopee: '2352448', nome: 'Hub USB-C 7 em 1', categoria: 'Acessórios', precoOriginal: 159.9, precoAtual: 99.9, descontoPercentual: 38, enviadoEm: '2026-12-04T21:48:00', status: 'falha', canal: '@ofertaflow_ofertas', linkShopee: 'shopee.com.br/product/38291/2352448',
    erro: { titulo: 'Telegram pediu para esperar', descricao: 'O canal recebeu muitas mensagens em pouco tempo e o Telegram pediu uma pausa antes do próximo envio. Uma nova tentativa será feita automaticamente.', codigo: '429 – Too Many Requests', tentativa: 1, maximoDeTentativas: 3 },
  },
  { id: 48169, idShopee: '2349931', nome: 'Webcam Full HD 1080p', categoria: 'Informática', precoOriginal: 229.0, precoAtual: 149.9, descontoPercentual: 35, enviadoEm: '2026-12-04T18:12:00', status: 'publicado', canal: '@ofertaflow_ofertas', linkShopee: 'shopee.com.br/product/38291/2349931', linkNoCanal: 't.me/ofertaflow_ofertas/4806', visualizacoes: 3940 },
]

// Motivos de recusa que o desenho mostra. Na Fase 3 você escolhe um deles
// (ou nenhum, o motivo é opcional) ao recusar uma oferta.
export type MotivoDeRecusa =
  | 'Desconto pouco atrativo'
  | 'Preço acima do histórico'
  | 'Vendedor com baixa avaliação'
  | 'Fora do público do canal'
  | 'Produto duplicado'

// Um produto recusado. Nunca é apagado: pode ser reavaliado e voltar para
// os pendentes (só volta a ser publicado com uma nova aprovação).
export type Recusado = {
  /** Número da análise (a decisão de recusar). */
  id: number
  idShopee: string
  nome: string
  categoria: Categoria
  precoOriginal: number
  precoAtual: number
  descontoPercentual: number
  recusadoEm: string
  motivo: MotivoDeRecusa
  observacao?: string
  descricao?: string
  linkShopee: string
}

export const resumoDeRecusas = {
  total: 274,
  hoje: 4,
  diferencaParaOntem: -1,
  principaisMotivos: [
    { motivo: 'Desconto pouco atrativo', percentual: 38 },
    { motivo: 'Preço acima do histórico', percentual: 27 },
    { motivo: 'Vendedor com baixa avaliação', percentual: 19 },
  ],
}

export const recusados: Recusado[] = [
  { id: 31902, idShopee: '2383310', nome: 'Ring light 26 cm com tripé', categoria: 'Acessórios', precoOriginal: 89.9, precoAtual: 74.9, descontoPercentual: 17, recusadoEm: '2026-12-05T14:31:00', motivo: 'Desconto pouco atrativo', linkShopee: 'shopee.com.br/product/41057/2383310' },
  { id: 31890, idShopee: '2381142', nome: 'Power bank 10.000 mAh', categoria: 'Acessórios', precoOriginal: 129.9, precoAtual: 99.9, descontoPercentual: 23, recusadoEm: '2026-12-05T12:08:00', motivo: 'Vendedor com baixa avaliação', linkShopee: 'shopee.com.br/product/41057/2381142' },
  {
    id: 31877, idShopee: '2378605', nome: 'Headphone Bluetooth com ANC', categoria: 'Áudio', precoOriginal: 399.0, precoAtual: 279.9, descontoPercentual: 30, recusadoEm: '2026-12-05T10:45:00', motivo: 'Preço acima do histórico', linkShopee: 'shopee.com.br/product/41057/2378605',
    descricao: 'Headphone over-ear com cancelamento ativo de ruído, até 40 h de bateria, Bluetooth 5.3 e microfone para chamadas. Vendido por Loja Áudio Prime (avaliação 4,8).',
    observacao: 'Esse modelo já saiu por R$ 249,90 no mês passado. Vale esperar uma oferta melhor antes de publicar.',
  },
  { id: 31869, idShopee: '2376918', nome: 'Cadeira gamer reclinável', categoria: 'Casa', precoOriginal: 1299.0, precoAtual: 899.9, descontoPercentual: 31, recusadoEm: '2026-12-05T09:12:00', motivo: 'Fora do público do canal', linkShopee: 'shopee.com.br/product/41057/2376918' },
  { id: 31845, idShopee: '2369477', nome: 'Teclado sem fio compacto', categoria: 'Informática', precoOriginal: 149.9, precoAtual: 119.9, descontoPercentual: 20, recusadoEm: '2026-12-04T20:40:00', motivo: 'Desconto pouco atrativo', linkShopee: 'shopee.com.br/product/41057/2369477' },
  { id: 31833, idShopee: '2366253', nome: 'TV box 4K com controle', categoria: 'Eletrônicos', precoOriginal: 289.9, precoAtual: 199.9, descontoPercentual: 31, recusadoEm: '2026-12-04T17:25:00', motivo: 'Produto duplicado', linkShopee: 'shopee.com.br/product/41057/2366253' },
  { id: 31820, idShopee: '2362704', nome: 'Mousepad gamer XL', categoria: 'Informática', precoOriginal: 69.9, precoAtual: 49.9, descontoPercentual: 29, recusadoEm: '2026-12-04T15:03:00', motivo: 'Preço acima do histórico', linkShopee: 'shopee.com.br/product/41057/2362704' },
]

// ---------- Estatísticas (últimos 30 dias) ----------
// Os totais e os valores que aparecem no desenho batem com estes dados:
// encontrados somam 1.140, publicados 861, aprovados 880 e recusados 236.
// As porcentagens e os destaques da página são calculados a partir daqui.

export const estatisticas = {
  encontrados: 1140,
  variacaoDeEncontrados: 6.2,
  aprovados: 880,
  recusados: 236,
  aguardandoAnalise: 24,
  publicados: 861,
  falhas: 3,
  aguardandoPublicacao: 16,
  variacaoDaTaxaDeAprovacao: 2.4,
  variacaoDaTaxaDeSucesso: 0.3,
}

export type PontoPorIntervalo = { intervalo: string; encontrados: number; publicados: number; aprovados: number; recusados: number }

export const evolucaoEm30Dias: PontoPorIntervalo[] = [
  { intervalo: '06–10/11', encontrados: 172, publicados: 128, aprovados: 132, recusados: 36 },
  { intervalo: '11–15/11', encontrados: 185, publicados: 140, aprovados: 141, recusados: 38 },
  { intervalo: '16–20/11', encontrados: 205, publicados: 152, aprovados: 151, recusados: 42 },
  { intervalo: '21–25/11', encontrados: 190, publicados: 145, aprovados: 158, recusados: 44 },
  { intervalo: '26–30/11', encontrados: 190, publicados: 146, aprovados: 147, recusados: 38 },
  { intervalo: '01–05/12', encontrados: 198, publicados: 150, aprovados: 151, recusados: 38 },
]

export const motivosDeRecusaEm30Dias: { motivo: MotivoDeRecusa; quantidade: number }[] = [
  { motivo: 'Desconto pouco atrativo', quantidade: 90 },
  { motivo: 'Preço acima do histórico', quantidade: 64 },
  { motivo: 'Vendedor com baixa avaliação', quantidade: 45 },
  { motivo: 'Fora do público do canal', quantidade: 23 },
  { motivo: 'Produto duplicado', quantidade: 14 },
]

export const FAIXAS_DE_HORARIO = ['08–10h', '10–12h', '12–14h', '14–16h', '16–18h', '18–20h', '20–22h', '22–24h']

// Publicações por dia da semana e faixa de horário (uma coluna por faixa acima).
export const publicacoesPorHorario: { dia: string; nomeCompleto: string; valores: number[] }[] = [
  { dia: 'Seg', nomeCompleto: 'Segunda-feira', valores: [8, 13, 20, 15, 14, 25, 22, 11] },
  { dia: 'Ter', nomeCompleto: 'Terça-feira', valores: [8, 12, 19, 15, 13, 24, 21, 11] },
  { dia: 'Qua', nomeCompleto: 'Quarta-feira', valores: [8, 13, 20, 15, 14, 25, 22, 11] },
  { dia: 'Qui', nomeCompleto: 'Quinta-feira', valores: [10, 14, 22, 18, 16, 26, 26, 13] },
  { dia: 'Sex', nomeCompleto: 'Sexta-feira', valores: [9, 14, 22, 17, 15, 28, 25, 12] },
  { dia: 'Sáb', nomeCompleto: 'Sábado', valores: [7, 10, 16, 12, 11, 20, 18, 9] },
  { dia: 'Dom', nomeCompleto: 'Domingo', valores: [6, 9, 14, 11, 10, 18, 16, 8] },
]

// ---------- Configurações ----------
// Valores de exemplo do desenho. Nada aqui é salvo: o botão "Salvar" chega
// na Fase 3. As credenciais NUNCA vêm para o navegador; o que aparece na tela
// é só a versão mascarada (ex.: "84 •••• •••• 19").

export const TODAS_AS_CATEGORIAS = ['Áudio', 'Informática', 'Eletrônicos', 'Acessórios', 'Casa', 'Moda', 'Beleza', 'Esportes']

export const configuracoesIniciais = {
  // Telegram
  canal: '@ofertaflow_ofertas',
  // Monitoramento
  intervaloDeBusca: '15 min',
  descontoMinimo: 25,
  precoMaximo: 1500,
  avaliacaoMinima: 4.5,
  categorias: ['Áudio', 'Informática', 'Eletrônicos', 'Acessórios', 'Casa'],
  ignorarRepetidos: true,
  // Aprovação
  ordenarPorDesconto: true,
  exigirMotivo: true,
  destacarExpirando: true,
  mostrarPrevia: false,
  avisarNovasOfertas: true,
  avisarFalhas: true,
  avisarFilaCheia: true,
  resumoDiario: false,
  // Conta e sistema
  tema: 'Escuro',
  encerrarPorInatividade: true,
}

export type Configuracoes = typeof configuracoesIniciais

export const integracoesDetalhadas = {
  shopee: {
    perfil: 'ofertaflow',
    conectadaEm: '28/11/2026',
    ultimaSincronizacao: 'Hoje às 14:50',
    appIdMascarado: '84 •••• •••• 19',
    autorizacaoVenceEm: '17/12/2026',
    diasParaVencer: 12,
    ofertasEm30Dias: 1140,
  },
  telegram: {
    tokenSalvoEm: '20/11/2026',
    nomeDoBot: '@OfertaFlowBot',
    idDoCanal: '-1001874339201',
    ultimoTeste: 'hoje às 14:52',
    ultimaPublicacao: 'hoje às 14:39',
  },
}
