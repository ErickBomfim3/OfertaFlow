import type { LucideIcon } from 'lucide-react'
import { ExternalLink, X } from 'lucide-react'
import { type ReactNode, useEffect } from 'react'

import { formatarReais } from '../utils/formatar'

// Painel que desliza da direita, por cima da página (detalhes de um envio ou
// de um produto recusado). Fecha no X, no Esc ou clicando fora dele.
type Props = { titulo: string; subtitulo: string; aoFechar: () => void; children: ReactNode; rodape: ReactNode }

function PainelLateral({ titulo, subtitulo, aoFechar, children, rodape }: Props) {
  // Fecha com a tecla Esc. O useEffect liga o "ouvinte" de teclado quando o
  // painel abre e o desliga (return) quando ele fecha.
  useEffect(() => {
    function aoApertarTecla(evento: KeyboardEvent) {
      if (evento.key === 'Escape') aoFechar()
    }
    window.addEventListener('keydown', aoApertarTecla)
    return () => window.removeEventListener('keydown', aoApertarTecla)
  }, [aoFechar])

  return (
    <div className="fixed inset-0 z-20 flex justify-end">
      {/* Fundo escurecido: clicar nele fecha o painel. */}
      <div className="absolute inset-0 bg-[#05080f]/55" onClick={aoFechar} aria-hidden />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-do-painel"
        className="relative flex h-full w-115 flex-col border-l border-borda bg-lateral shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-borda px-6 py-5">
          <div className="flex flex-col gap-0.5">
            <h2 id="titulo-do-painel" className="text-[17px] font-semibold">
              {titulo}
            </h2>
            <span className="text-[11px] text-texto-sec">{subtitulo}</span>
          </div>
          <button
            type="button"
            onClick={aoFechar}
            aria-label="Fechar detalhes"
            autoFocus
            className="flex size-8 items-center justify-center rounded-lg border border-borda bg-cartao hover:border-borda-destaque"
          >
            <X size={16} aria-hidden />
          </button>
        </header>

        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-6 py-6">{children}</div>

        <footer className="flex gap-3 border-t border-borda px-6 py-5">{rodape}</footer>
      </aside>
    </div>
  )
}

// Caixa com o preço grande, o desconto e quanto se economiza.
export function CaixaDePreco({ precoOriginal, precoAtual, desconto }: { precoOriginal: number; precoAtual: number; desconto: number }) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-borda bg-cartao p-4">
      <span className="text-[11px] font-medium text-texto-sec">Preço promocional</span>
      <div className="flex items-center gap-2.5">
        <span className="text-[26px] font-bold">{formatarReais(precoAtual)}</span>
        <span className="rounded-[5px] bg-sucesso-fundo px-2 py-0.75 text-[11px] font-semibold text-sucesso-texto">
          −{desconto}%
        </span>
      </div>
      <span className="text-xs text-texto-sec">
        De {formatarReais(precoOriginal)}{' '}
        <span className="font-medium text-sucesso-texto">• Economia de {formatarReais(precoOriginal - precoAtual)}</span>
      </span>
    </div>
  )
}

// Uma linha "rótulo ........ valor". Vai dentro de um <dl>.
export function LinhaDeInformacao({ rotulo, valor, link = false }: { rotulo: string; valor: string; link?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-borda py-2.5 last:border-b-0">
      <dt className="text-texto-sec">{rotulo}</dt>
      {/* Links de exemplo aparecem como texto (não clicável) para não levar a
          um produto ou canal de verdade por engano. */}
      <dd className={`flex items-center gap-1.5 font-medium ${link ? 'text-link' : ''}`}>
        {valor}
        {link && <ExternalLink size={13} aria-hidden />}
      </dd>
    </div>
  )
}

// Botão do rodapé do painel que ainda não funciona (mostra a dica ao passar o mouse).
type PropsDoBotao = { Icone: LucideIcon; texto: string; dica: string; principal?: boolean }

export function BotaoDesativado({ Icone, texto, dica, principal = false }: PropsDoBotao) {
  const cores = principal ? 'flex-1 bg-primaria text-white' : 'border border-borda-destaque bg-[#1d293b]'
  return (
    <button
      type="button"
      disabled
      title={dica}
      className={`flex cursor-not-allowed items-center justify-center gap-2 rounded-md px-4 py-2.5 text-xs font-semibold opacity-80 ${cores}`}
    >
      <Icone size={15} aria-hidden /> {texto}
    </button>
  )
}

export default PainelLateral
