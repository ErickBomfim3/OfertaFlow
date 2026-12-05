import { Copy, ExternalLink, Package, RefreshCw, Send, TriangleAlert } from 'lucide-react'
import { useState } from 'react'

import type { Envio } from '../dados/ficticios'
import { formatarData, formatarHora, formatarNumero, formatarReais } from '../utils/formatar'
import PainelLateral, { BotaoDesativado, CaixaDePreco, LinhaDeInformacao } from './PainelLateral'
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

// Conteúdo do painel lateral de um envio (publicado ou com falha).
function DetalhesDoEnvio({ envio, aoFechar }: { envio: Envio; aoFechar: () => void }) {
  const [copiado, setCopiado] = useState(false)
  const mensagem = mensagemDoTelegram(envio)
  const publicado = envio.status === 'publicado'
  const quando = `${formatarData(envio.enviadoEm)} às ${formatarHora(envio.enviadoEm)}`

  async function copiarMensagem() {
    await navigator.clipboard.writeText(mensagem)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  // Ações desativadas por enquanto: os links são de exemplo e reenviar ao
  // Telegram só existe a partir da Fase 4.
  const rodape = (
    <>
      {publicado ? (
        <BotaoDesativado principal Icone={Send} texto="Ver publicação no canal" dica="Disponível quando houver publicações reais (Fase 4)" />
      ) : (
        <BotaoDesativado principal Icone={RefreshCw} texto="Tentar publicar novamente" dica="Disponível na Fase 4" />
      )}
      <BotaoDesativado Icone={ExternalLink} texto="Abrir na Shopee" dica="Disponível quando houver ofertas reais (Fase 5)" />
    </>
  )

  return (
    <PainelLateral titulo="Detalhes do envio" subtitulo={`Envio #${envio.id}`} aoFechar={aoFechar} rodape={rodape}>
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

      <CaixaDePreco precoOriginal={envio.precoOriginal} precoAtual={envio.precoAtual} desconto={envio.descontoPercentual} />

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
    </PainelLateral>
  )
}

export default DetalhesDoEnvio
