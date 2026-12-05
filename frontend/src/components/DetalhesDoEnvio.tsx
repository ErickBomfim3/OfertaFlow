import { Copy, ExternalLink, Package, RefreshCw, Send, TriangleAlert, X } from 'lucide-react'
import { useEffect, useState } from 'react'

import type { Envio } from '../dados/ficticios'
import { formatarData, formatarHora, formatarNumero, formatarReais } from '../utils/formatar'
import StatusDeEnvio from './StatusDeEnvio'

// Monta o texto que vai (ou foi) para o Telegram, só com dados da oferta.
// É o modelo fixo do desenho. O modelo de verdade vai morar no backend
// (Fase 4); aqui serve para mostrar como a mensagem fica.
function mensagemDoTelegram(envio: Envio): string {
  return [
    'OFERTA RELÂMPAGO NA SHOPEE',
    '',
    envio.nome,
    `De ${formatarReais(envio.precoOriginal)} por apenas ${formatarReais(envio.precoAtual)} (−${envio.descontoPercentual}%)`,
    '',
    `Compre aqui: ${envio.linkShopee}`,
    '',
    'Preço e estoque sujeitos a alteração.',
  ].join('\n')
}

type Props = { envio: Envio; aoFechar: () => void }

// Painel que desliza da direita com tudo sobre um envio. Abre pelo botão
// "Detalhes" da lista e fecha no X, no Esc ou clicando fora dele.
function DetalhesDoEnvio({ envio, aoFechar }: Props) {
  const [copiado, setCopiado] = useState(false)
  const mensagem = mensagemDoTelegram(envio)
  const publicado = envio.status === 'publicado'
  const quando = `${formatarData(envio.enviadoEm)} às ${formatarHora(envio.enviadoEm)}`

  // Fecha com a tecla Esc. O useEffect liga o "ouvinte" de teclado quando o
  // painel abre e o desliga (return) quando ele fecha.
  useEffect(() => {
    function aoApertarTecla(evento: KeyboardEvent) {
      if (evento.key === 'Escape') aoFechar()
    }
    window.addEventListener('keydown', aoApertarTecla)
    return () => window.removeEventListener('keydown', aoApertarTecla)
  }, [aoFechar])

  async function copiarMensagem() {
    await navigator.clipboard.writeText(mensagem)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  return (
    <div className="fixed inset-0 z-20 flex justify-end">
      {/* Fundo escurecido: clicar nele fecha o painel. */}
      <div className="absolute inset-0 bg-[#05080f]/55" onClick={aoFechar} aria-hidden />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-detalhes"
        className="relative flex h-full w-115 flex-col border-l border-borda bg-lateral shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-borda px-6 py-5">
          <div className="flex flex-col gap-0.5">
            <h2 id="titulo-detalhes" className="text-[17px] font-semibold">
              Detalhes do envio
            </h2>
            <span className="text-[11px] text-texto-sec">Envio #{envio.id}</span>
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

        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-6 py-6">
          <div className="flex items-center gap-4">
            <span className="flex size-21 shrink-0 items-center justify-center rounded-[10px] bg-menu-ativo text-link">
              <Package size={32} aria-hidden />
            </span>
            <div className="flex flex-col items-start gap-1.5">
              <span className="text-base font-semibold">{envio.nome}</span>
              <span className="text-[11px] text-texto-sec">
                {envio.categoria} • ID {envio.idShopee}
              </span>
              <StatusDeEnvio status={envio.status} />
            </div>
          </div>

          {envio.erro && (
            <div role="alert" className="flex gap-3 rounded-[10px] border border-[#5b2a35] bg-[#2a1c25] p-4">
              <TriangleAlert size={16} className="mt-0.5 shrink-0 text-erro-texto" aria-hidden />
              <div className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-erro-texto">{envio.erro.titulo}</span>
                <span className="text-xs text-[#e5e9f0]">{envio.erro.descricao}</span>
                <span className="text-[11px] text-texto-sec">
                  Código {envio.erro.codigo} • Tentativa {envio.erro.tentativa} de {envio.erro.maximoDeTentativas}
                </span>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2 rounded-xl border border-borda bg-cartao p-4">
            <span className="text-[11px] font-medium text-texto-sec">Preço promocional</span>
            <div className="flex items-center gap-2.5">
              <span className="text-[26px] font-bold">{formatarReais(envio.precoAtual)}</span>
              <span className="rounded-[5px] bg-sucesso-fundo px-2 py-0.75 text-[11px] font-semibold text-sucesso-texto">
                −{envio.descontoPercentual}%
              </span>
            </div>
            <span className="text-xs text-texto-sec">
              De {formatarReais(envio.precoOriginal)}{' '}
              <span className="font-medium text-sucesso-texto">
                • Economia de {formatarReais(envio.precoOriginal - envio.precoAtual)}
              </span>
            </span>
          </div>

          <dl className="text-xs">
            <LinhaDeInformacao rotulo={publicado ? 'Publicado em' : 'Última tentativa'} valor={quando} />
            <LinhaDeInformacao rotulo="Canal" valor={envio.canal} />
            <LinhaDeInformacao rotulo="Link original da Shopee" valor={envio.linkShopee} link />
            {envio.linkNoCanal && <LinhaDeInformacao rotulo="Publicação no canal" valor={envio.linkNoCanal} link />}
          </dl>

          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold">
                {publicado ? 'Mensagem enviada ao Telegram' : 'Mensagem preparada para o Telegram'}
              </span>
              <button
                type="button"
                onClick={copiarMensagem}
                className="flex items-center gap-1.5 text-xs font-semibold text-link hover:underline"
              >
                <Copy size={13} aria-hidden /> {copiado ? 'Copiada!' : 'Copiar'}
              </button>
            </div>
            <div className="flex flex-col gap-3 rounded-xl border border-borda bg-[#182533] p-3.5">
              <p className="text-xs leading-relaxed whitespace-pre-line">{mensagem}</p>
              <span className="text-right text-[10px] text-texto-sec">
                {publicado
                  ? `Enviada em ${quando}${envio.visualizacoes ? ` • ${formatarNumero(envio.visualizacoes)} visualizações` : ''}`
                  : 'Não enviada'}
              </span>
            </div>
          </div>
        </div>

        {/* Ações: desativadas por enquanto. Os links acima são de exemplo e
            reenviar ao Telegram só existe a partir da Fase 4. */}
        <footer className="flex gap-3 border-t border-borda px-6 py-5">
          {publicado ? (
            <BotaoDesativado principal Icone={Send} texto="Ver publicação no canal" dica="Disponível quando houver publicações reais (Fase 4)" />
          ) : (
            <BotaoDesativado principal Icone={RefreshCw} texto="Tentar publicar novamente" dica="Disponível na Fase 4" />
          )}
          <BotaoDesativado Icone={ExternalLink} texto="Abrir na Shopee" dica="Disponível quando houver ofertas reais (Fase 5)" />
        </footer>
      </aside>
    </div>
  )
}

function LinhaDeInformacao({ rotulo, valor, link = false }: { rotulo: string; valor: string; link?: boolean }) {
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

type PropsDoBotao = { Icone: typeof Send; texto: string; dica: string; principal?: boolean }

function BotaoDesativado({ Icone, texto, dica, principal = false }: PropsDoBotao) {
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

export default DetalhesDoEnvio
