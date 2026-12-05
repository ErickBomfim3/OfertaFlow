import type { LucideIcon } from 'lucide-react'

import { formatarNumero } from '../utils/formatar'
import Cartao from './Cartao'

// Cartão de número grande ("1.284 ofertas encontradas"), usado no topo das páginas.
const CORES_DO_ICONE = {
  azul: 'bg-menu-ativo text-[#7cb0ff]',
  amarelo: 'bg-[#3a2f20] text-atencao',
  verde: 'bg-sucesso-fundo text-sucesso',
  vermelho: 'bg-erro-fundo text-erro',
  roxo: 'bg-[#2a2550] text-[#a78bfa]',
}

type PropsDoIndicador = {
  rotulo: string
  valor: number
  contexto: string
  Icone: LucideIcon
  cor: keyof typeof CORES_DO_ICONE
  destaque?: boolean
}

function Indicador({ rotulo, valor, contexto, Icone, cor, destaque = false }: PropsDoIndicador) {
  return (
    <Cartao className={`flex flex-col gap-2.25 p-4 ${destaque ? 'border-[#6b5428]' : ''}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-texto-sec">{rotulo}</span>
        <span className={`rounded-[7px] p-1.25 ${CORES_DO_ICONE[cor]}`}>
          <Icone size={16} aria-hidden />
        </span>
      </div>
      <div className="flex items-baseline gap-2.5">
        <span className="text-[28px] font-semibold">{formatarNumero(valor)}</span>
        <span className={`text-[10px] ${destaque ? 'text-atencao-texto' : 'text-texto-sec'}`}>{contexto}</span>
      </div>
    </Cartao>
  )
}

export default Indicador
