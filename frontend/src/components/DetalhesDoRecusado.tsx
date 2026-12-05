import { ExternalLink, Info, Package, RotateCcw } from 'lucide-react'

import type { Recusado } from '../dados/ficticios'
import { formatarData, formatarHora } from '../utils/formatar'
import MotivoDeRecusa from './MotivoDeRecusa'
import PainelLateral, { BotaoDesativado, CaixaDePreco, LinhaDeInformacao } from './PainelLateral'

// Conteúdo do painel lateral de um produto recusado.
function DetalhesDoRecusado({ produto, aoFechar }: { produto: Recusado; aoFechar: () => void }) {
  const rodape = (
    <>
      {/* "Reavaliar" vai mandar o produto de volta para os pendentes. Precisa
          do banco de dados, que chega na Fase 3. */}
      <BotaoDesativado principal Icone={RotateCcw} texto="Reavaliar produto" dica="Disponível na Fase 3" />
      <BotaoDesativado Icone={ExternalLink} texto="Abrir na Shopee" dica="Disponível quando houver ofertas reais (Fase 5)" />
    </>
  )

  return (
    <PainelLateral titulo="Detalhes do produto recusado" subtitulo={`Análise #${produto.id}`} aoFechar={aoFechar} rodape={rodape}>
      <div className="flex items-center gap-4">
        <span className="flex size-21 shrink-0 items-center justify-center rounded-[10px] bg-menu-ativo text-link">
          <Package size={32} aria-hidden />
        </span>
        <div className="flex flex-col items-start gap-1.5">
          <span className="text-base font-semibold">{produto.nome}</span>
          <div className="flex gap-1.5">
            <span className="rounded-[5px] bg-menu-ativo px-2 py-0.75 text-[10px] font-medium text-menu-ativo-texto">
              {produto.categoria}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-[5px] bg-erro-fundo px-2 py-0.75 text-[10px] font-medium text-erro-texto">
              <span className="size-1.5 rounded-full bg-erro" aria-hidden />
              Recusado
            </span>
          </div>
          <span className="text-[11px] text-texto-sec">ID {produto.idShopee}</span>
        </div>
      </div>

      {produto.descricao && (
        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-semibold">Descrição</span>
          <p className="text-xs text-texto-sec">{produto.descricao}</p>
        </div>
      )}

      <CaixaDePreco precoOriginal={produto.precoOriginal} precoAtual={produto.precoAtual} desconto={produto.descontoPercentual} />

      <dl className="text-xs">
        <LinhaDeInformacao rotulo="Categoria" valor={produto.categoria} />
        <LinhaDeInformacao rotulo="Data da recusa" valor={`${formatarData(produto.recusadoEm)} às ${formatarHora(produto.recusadoEm)}`} />
        {/* Só existe um usuário no painel, então quem recusa é sempre o administrador. */}
        <LinhaDeInformacao rotulo="Recusado por" valor="Administrador" />
        <LinhaDeInformacao rotulo="Link original da Shopee" valor={produto.linkShopee} link />
      </dl>

      <div className="flex flex-col items-start gap-3 rounded-xl border border-borda bg-cartao p-4">
        <span className="text-[13px] font-semibold">Motivo informado por você</span>
        <MotivoDeRecusa motivo={produto.motivo} grande />
        {produto.observacao ? (
          <blockquote className="border-l-3 border-borda-destaque pl-2.5 text-xs text-rotulo">“{produto.observacao}”</blockquote>
        ) : (
          <span className="text-xs text-apagado">Nenhuma observação.</span>
        )}
      </div>

      <div className="flex gap-3 rounded-[10px] border border-[#24406b] bg-[#152440] p-4">
        <Info size={16} className="mt-0.5 shrink-0 text-link" aria-hidden />
        <p className="text-xs text-[#c3d6f5]">
          Ao reavaliar, o produto volta para Produtos pendentes e só será publicado depois de uma nova aprovação manual.
          Nada é enviado ao Telegram automaticamente.
        </p>
      </div>
    </PainelLateral>
  )
}

export default DetalhesDoRecusado
