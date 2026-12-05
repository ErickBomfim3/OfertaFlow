import type { StatusDaOferta } from '../dados/ficticios'

// Etiqueta colorida com o status de uma oferta (Pendente, Aprovado...).
const ESTILOS: Record<StatusDaOferta, { texto: string; classes: string }> = {
  pendente: { texto: 'Pendente', classes: 'bg-atencao-fundo text-atencao-texto' },
  aprovado: { texto: 'Aprovado', classes: 'bg-sucesso-fundo text-sucesso-texto' },
  publicado: { texto: 'Publicado', classes: 'bg-menu-ativo text-[#8ebcff]' },
  recusado: { texto: 'Recusado', classes: 'bg-erro-fundo text-erro-texto' },
}

function SeloDeStatus({ status }: { status: StatusDaOferta }) {
  const { texto, classes } = ESTILOS[status]
  return <span className={`rounded-[5px] px-1.5 py-0.75 text-[9px] font-medium ${classes}`}>{texto}</span>
}

export default SeloDeStatus
