import { Eye } from 'lucide-react'

// "Botão / Detalhes" do desenho: abre o painel lateral de uma linha da lista.
// Fica destacado enquanto o painel daquela linha está aberto.
function BotaoDetalhes({ nome, aberto, aoAbrir }: { nome: string; aberto: boolean; aoAbrir: () => void }) {
  return (
    <button
      type="button"
      onClick={aoAbrir}
      aria-label={`Ver detalhes de ${nome}`}
      className={`flex items-center gap-1.5 rounded-md border border-borda-destaque px-3 py-2 text-xs font-semibold hover:bg-[#2b3d59] ${aberto ? 'bg-[#2b3d59]' : 'bg-[#1d293b]'}`}
    >
      <Eye size={14} aria-hidden /> Detalhes
    </button>
  )
}

export default BotaoDetalhes
