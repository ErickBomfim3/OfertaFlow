import type { LucideIcon } from 'lucide-react'
import { ChevronDown, Search } from 'lucide-react'
import type { ReactNode } from 'react'

// Peças da barra de filtros, usadas em Enviados e Recusados.

// Botões lado a lado em que só um fica ativo (período e ordenação).
type PropsDoGrupo<T extends string> = { rotulo: string; opcoes: T[]; valor: T; aoEscolher: (opcao: T) => void }

export function GrupoDeOpcoes<T extends string>({ rotulo, opcoes, valor, aoEscolher }: PropsDoGrupo<T>) {
  return (
    <div className="flex gap-0.75 rounded-[7px] bg-campo p-0.75" role="group" aria-label={rotulo}>
      {opcoes.map((opcao) => {
        const ativo = opcao === valor
        return (
          <button
            key={opcao}
            type="button"
            onClick={() => aoEscolher(opcao)}
            aria-pressed={ativo}
            className={`rounded-[5px] px-2.25 py-1.5 text-[11px] whitespace-nowrap ${ativo ? 'bg-[#2b3d59] font-semibold' : 'font-medium text-texto-sec hover:text-texto'}`}
          >
            {opcao}
          </button>
        )
      })}
    </div>
  )
}

// Caixa "Categoria: Todas ▾" do desenho. Por baixo é um <select> comum,
// com a seta do navegador escondida e a seta do Lucide no lugar.
type PropsDoSeletor = {
  Icone: LucideIcon
  rotulo: string
  valor: string
  aoMudar: (valor: string) => void
  children: ReactNode
}

export function Seletor({ Icone, rotulo, valor, aoMudar, children }: PropsDoSeletor) {
  return (
    <label className="relative flex shrink-0 items-center gap-1.5 rounded-[10px] border border-borda bg-cartao px-3 py-2.5 text-xs focus-within:border-primaria">
      <Icone size={14} className="text-texto-sec" aria-hidden />
      <span className="text-texto-sec">{rotulo}:</span>
      <select
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        aria-label={rotulo}
        className="max-w-28 appearance-none truncate bg-transparent pr-5 font-medium outline-none [&>option]:bg-cartao"
      >
        {children}
      </select>
      <ChevronDown size={14} className="pointer-events-none absolute right-3 text-texto-sec" aria-hidden />
    </label>
  )
}

// Campo de busca com a lupa.
export function CampoDeBusca({ valor, aoMudar, texto }: { valor: string; aoMudar: (valor: string) => void; texto: string }) {
  return (
    <label className="flex w-56 min-w-0 shrink items-center gap-2 rounded-[10px] border border-borda bg-cartao px-3.5 py-2.5 focus-within:border-primaria">
      <Search size={15} className="text-texto-sec" aria-hidden />
      <input
        type="search"
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        placeholder={`${texto}…`}
        aria-label={texto}
        className="w-full bg-transparent text-xs outline-none placeholder:text-apagado"
      />
    </label>
  )
}
