import type { StatusDoEnvio } from '../dados/ficticios'

// Etiqueta com bolinha: "Publicado" (verde) ou "Falha no envio" (vermelho).
// É o componente "Status de envio" do desenho.
const ESTILOS: Record<StatusDoEnvio, { texto: string; fundo: string; bolinha: string }> = {
  publicado: { texto: 'Publicado', fundo: 'bg-sucesso-fundo text-sucesso-texto', bolinha: 'bg-sucesso' },
  falha: { texto: 'Falha no envio', fundo: 'bg-erro-fundo text-erro-texto', bolinha: 'bg-erro' },
}

function StatusDeEnvio({ status }: { status: StatusDoEnvio }) {
  const { texto, fundo, bolinha } = ESTILOS[status]
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-[5px] px-2 py-0.75 text-[10px] font-medium whitespace-nowrap ${fundo}`}>
      <span className={`size-1.5 rounded-full ${bolinha}`} aria-hidden />
      {texto}
    </span>
  )
}

export default StatusDeEnvio
