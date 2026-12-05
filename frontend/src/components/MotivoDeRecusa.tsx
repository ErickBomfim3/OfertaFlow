import { Ban } from 'lucide-react'

// Etiqueta cinza com o ícone "proibido" e o motivo da recusa.
function MotivoDeRecusa({ motivo, grande = false }: { motivo: string; grande?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[5px] border border-[#2c3a52] bg-[#1d293b] font-medium whitespace-nowrap text-[#d6dce6] ${grande ? 'px-2.5 py-1 text-[11px]' : 'px-2 py-0.75 text-[10px]'}`}
    >
      <Ban size={grande ? 12 : 11} aria-hidden />
      {motivo}
    </span>
  )
}

export default MotivoDeRecusa
