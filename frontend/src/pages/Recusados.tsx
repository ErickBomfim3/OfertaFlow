import { Ban, CalendarX, CircleX, Package, PieChart, Tag } from 'lucide-react'
import { useState } from 'react'

import AvisoDadosFicticios from '../components/AvisoDadosFicticios'
import CabecalhoDaPagina from '../components/CabecalhoDaPagina'
import BotaoDetalhes from '../components/BotaoDetalhes'
import Cartao from '../components/Cartao'
import DetalhesDoRecusado from '../components/DetalhesDoRecusado'
import { CampoDeBusca, GrupoDeOpcoes, Seletor } from '../components/Filtros'
import Indicador from '../components/Indicador'
import MotivoDeRecusa from '../components/MotivoDeRecusa'
import { type Recusado, recusados, resumoDeRecusas } from '../dados/ficticios'
import { formatarData, formatarHora, formatarReais } from '../utils/formatar'
import { PERIODOS, type Periodo, estaNoPeriodo } from '../utils/periodo'

const ORDENACOES = {
  'Mais recentes': (a: Recusado, b: Recusado) => b.recusadoEm.localeCompare(a.recusadoEm),
  'Maior desconto': (a: Recusado, b: Recusado) => b.descontoPercentual - a.descontoPercentual,
}
type Ordenacao = keyof typeof ORDENACOES

// As opções dos filtros saem dos próprios dados, sem repetição.
const CATEGORIAS = [...new Set(recusados.map((r) => r.categoria))].sort()
const MOTIVOS = [...new Set(recusados.map((r) => r.motivo))].sort()

// Página de produtos recusados: tudo o que você recusou, guardado para consulta.
function Recusados() {
  const [busca, setBusca] = useState('')
  const [periodo, setPeriodo] = useState<Periodo>('7 dias')
  const [categoria, setCategoria] = useState('Todas')
  const [motivo, setMotivo] = useState('Todos')
  const [ordenacao, setOrdenacao] = useState<Ordenacao>('Mais recentes')
  const [aberto, setAberto] = useState<Recusado | null>(null)

  const termo = busca.trim().toLowerCase()
  const visiveis = recusados
    .filter((r) => estaNoPeriodo(r.recusadoEm, periodo))
    .filter((r) => categoria === 'Todas' || r.categoria === categoria)
    .filter((r) => motivo === 'Todos' || r.motivo === motivo)
    .filter((r) => !termo || r.nome.toLowerCase().includes(termo))
    .sort(ORDENACOES[ordenacao])

  const diferenca = resumoDeRecusas.diferencaParaOntem
  const contextoDeHoje =
    diferenca === 0 ? 'Igual a ontem' : `${Math.abs(diferenca)} a ${diferenca > 0 ? 'mais' : 'menos'} que ontem`

  return (
    <>
      <CabecalhoDaPagina
        titulo="Produtos recusados"
        descricao="Histórico das ofertas que você analisou e recusou. Nenhum produto recusado é publicado, a menos que você o reavalie e aprove novamente."
      />

      <AvisoDadosFicticios />

      <div className="grid grid-cols-[1fr_1fr_1.7fr] gap-4">
        <Indicador rotulo="Total de recusados" valor={resumoDeRecusas.total} contexto="Desde o início do monitoramento" Icone={CircleX} cor="vermelho" />
        <Indicador rotulo="Recusados hoje" valor={resumoDeRecusas.hoje} contexto={contextoDeHoje} Icone={CalendarX} cor="azul" />
        <Cartao className="flex flex-col gap-2.25 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-texto-sec">Principais motivos de recusa</span>
            <span className="rounded-[7px] bg-[#3a2f20] p-1.25 text-atencao">
              <PieChart size={16} aria-hidden />
            </span>
          </div>
          <div className="flex justify-between gap-4">
            {resumoDeRecusas.principaisMotivos.map(({ motivo, percentual }) => (
              <div key={motivo} className="flex flex-col">
                <span className="text-xl font-semibold">{percentual}%</span>
                <span className="text-[10px] text-texto-sec">{motivo}</span>
              </div>
            ))}
          </div>
        </Cartao>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <CampoDeBusca valor={busca} aoMudar={setBusca} texto="Buscar pelo nome" />

        <GrupoDeOpcoes rotulo="Período" opcoes={Object.keys(PERIODOS) as Periodo[]} valor={periodo} aoEscolher={setPeriodo} />

        <Seletor Icone={Tag} rotulo="Categoria" valor={categoria} aoMudar={setCategoria}>
          <option value="Todas">Todas</option>
          {CATEGORIAS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Seletor>

        <Seletor Icone={Ban} rotulo="Motivo" valor={motivo} aoMudar={setMotivo}>
          <option value="Todos">Todos</option>
          {MOTIVOS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </Seletor>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <span className="text-[11px] font-medium text-texto-sec">Ordenar</span>
          <GrupoDeOpcoes rotulo="Ordenar" opcoes={Object.keys(ORDENACOES) as Ordenacao[]} valor={ordenacao} aoEscolher={setOrdenacao} />
        </div>
      </div>

      <Cartao className="overflow-hidden">
        <table className="w-full text-left">
          <thead className="border-b border-borda bg-cartao-interno text-[10px] font-semibold text-texto-sec uppercase">
            <tr>
              <th className="py-2.5 pr-4 pl-4.5">Produto</th>
              <th className="py-2.5 pr-4">Preço original</th>
              <th className="py-2.5 pr-4">Preço promocional</th>
              <th className="py-2.5 pr-4">Desconto</th>
              <th className="py-2.5 pr-4">Recusado em</th>
              <th className="py-2.5 pr-4">Motivo</th>
              <th className="py-2.5 pr-4.5">Ações</th>
            </tr>
          </thead>
          <tbody>
            {visiveis.map((produto) => (
              <LinhaDoRecusado key={produto.id} produto={produto} aberto={aberto?.id === produto.id} aoAbrir={() => setAberto(produto)} />
            ))}
          </tbody>
        </table>

        {visiveis.length === 0 && (
          <p className="p-8 text-center text-[13px] text-texto-sec">Nenhum produto recusado com esses filtros.</p>
        )}

        <p className="px-4.5 py-4 text-xs text-texto-sec">
          Mostrando {visiveis.length} de {recusados.length} produtos recusados
        </p>
      </Cartao>

      {aberto && <DetalhesDoRecusado produto={aberto} aoFechar={() => setAberto(null)} />}
    </>
  )
}

function LinhaDoRecusado({ produto, aberto, aoAbrir }: { produto: Recusado; aberto: boolean; aoAbrir: () => void }) {
  return (
    <tr className={`border-b border-borda last:border-b-0 ${aberto ? 'bg-[#1a2740]' : ''}`}>
      <td className="py-3 pr-4 pl-4.5">
        <div className="flex items-center gap-3">
          <span className="flex size-13 shrink-0 items-center justify-center rounded-lg bg-menu-ativo text-link">
            <Package size={22} aria-hidden />
          </span>
          <span className="flex flex-col gap-0.75">
            <span className="text-[13px] font-semibold">{produto.nome}</span>
            <span className="text-[11px] text-texto-sec">
              {produto.categoria} • ID {produto.idShopee}
            </span>
          </span>
        </div>
      </td>
      <td className="py-3 pr-4 text-xs text-texto-sec">{formatarReais(produto.precoOriginal)}</td>
      <td className="py-3 pr-4 text-[15px] font-bold">{formatarReais(produto.precoAtual)}</td>
      <td className="py-3 pr-4">
        <span className="rounded-[5px] bg-sucesso-fundo px-2 py-0.75 text-[11px] font-semibold text-sucesso-texto">
          −{produto.descontoPercentual}%
        </span>
      </td>
      <td className="py-3 pr-4">
        <span className="flex flex-col gap-0.5">
          <span className="text-xs font-medium">{formatarData(produto.recusadoEm)}</span>
          <span className="text-[11px] text-texto-sec">às {formatarHora(produto.recusadoEm)}</span>
        </span>
      </td>
      <td className="py-3 pr-4">
        <MotivoDeRecusa motivo={produto.motivo} />
      </td>
      <td className="py-3 pr-4.5">
        <BotaoDetalhes nome={produto.nome} aberto={aberto} aoAbrir={aoAbrir} />
      </td>
    </tr>
  )
}

export default Recusados
