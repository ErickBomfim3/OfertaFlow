import { CalendarCheck, CircleDot, Package, Send, Tag, TriangleAlert } from 'lucide-react'
import { useState } from 'react'

import AvisoDadosFicticios from '../components/AvisoDadosFicticios'
import CabecalhoDaPagina from '../components/CabecalhoDaPagina'
import BotaoDetalhes from '../components/BotaoDetalhes'
import Cartao from '../components/Cartao'
import DetalhesDoEnvio from '../components/DetalhesDoEnvio'
import { CampoDeBusca, GrupoDeOpcoes, Seletor } from '../components/Filtros'
import Indicador from '../components/Indicador'
import StatusDeEnvio from '../components/StatusDeEnvio'
import { type Envio, type StatusDoEnvio, envios, resumoDeEnvios } from '../dados/ficticios'
import { formatarData, formatarHora, formatarReais } from '../utils/formatar'
import { PERIODOS, type Periodo, estaNoPeriodo } from '../utils/periodo'

const ORDENACOES = {
  'Mais recentes': (a: Envio, b: Envio) => b.enviadoEm.localeCompare(a.enviadoEm),
  'Maior desconto': (a: Envio, b: Envio) => b.descontoPercentual - a.descontoPercentual,
}
type Ordenacao = keyof typeof ORDENACOES

// As categorias do filtro saem dos próprios envios, sem repetição.
const CATEGORIAS = [...new Set(envios.map((e) => e.categoria))].sort()

// Página de produtos enviados: o histórico do que foi para o Telegram.
function Enviados() {
  const [busca, setBusca] = useState('')
  const [periodo, setPeriodo] = useState<Periodo>('7 dias')
  const [categoria, setCategoria] = useState('Todas')
  const [status, setStatus] = useState<StatusDoEnvio | 'todos'>('todos')
  const [ordenacao, setOrdenacao] = useState<Ordenacao>('Mais recentes')
  // O envio aberto no painel de detalhes (null = painel fechado).
  const [aberto, setAberto] = useState<Envio | null>(null)

  const termo = busca.trim().toLowerCase()
  const visiveis = envios
    .filter((e) => estaNoPeriodo(e.enviadoEm, periodo))
    .filter((e) => categoria === 'Todas' || e.categoria === categoria)
    .filter((e) => status === 'todos' || e.status === status)
    .filter((e) => !termo || e.nome.toLowerCase().includes(termo))
    .sort(ORDENACOES[ordenacao])

  const publicados = visiveis.filter((e) => e.status === 'publicado').length
  const comFalha = visiveis.length - publicados

  return (
    <>
      <CabecalhoDaPagina
        titulo="Produtos enviados"
        descricao="Histórico das ofertas publicadas no canal do Telegram. Ofertas aprovadas que ainda aguardam publicação não aparecem aqui."
      />

      <AvisoDadosFicticios />

      <div className="grid grid-cols-3 gap-4">
        <Indicador rotulo="Total de enviados" valor={resumoDeEnvios.totalPublicados} contexto="Publicados no Telegram" Icone={Send} cor="verde" />
        <Indicador rotulo="Enviados hoje" valor={resumoDeEnvios.enviadosHoje} contexto={`${resumoDeEnvios.aMaisQueOntem} a mais que ontem`} Icone={CalendarCheck} cor="azul" />
        <Indicador rotulo="Falhas de publicação" valor={resumoDeEnvios.falhas} contexto={`${resumoDeEnvios.aguardandoNovaTentativa} aguardando nova tentativa`} Icone={TriangleAlert} cor="vermelho" />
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

        <Seletor Icone={CircleDot} rotulo="Status" valor={status} aoMudar={(v) => setStatus(v as StatusDoEnvio | 'todos')}>
          <option value="todos">Todos</option>
          <option value="publicado">Publicado</option>
          <option value="falha">Falha no envio</option>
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
              <th className="py-2.5 pr-4">Publicado em</th>
              <th className="py-2.5 pr-4">Status</th>
              <th className="py-2.5 pr-4.5">Ações</th>
            </tr>
          </thead>
          <tbody>
            {visiveis.map((envio) => (
              <LinhaDoEnvio key={envio.id} envio={envio} aberto={aberto?.id === envio.id} aoAbrir={() => setAberto(envio)} />
            ))}
          </tbody>
        </table>

        {visiveis.length === 0 && (
          <p className="p-8 text-center text-[13px] text-texto-sec">Nenhum envio encontrado com esses filtros.</p>
        )}

        <p className="px-4.5 py-4 text-xs text-texto-sec">
          Mostrando {visiveis.length} de {envios.length} envios • {publicados} publicados, {comFalha} com falha
        </p>
      </Cartao>

      {aberto && <DetalhesDoEnvio envio={aberto} aoFechar={() => setAberto(null)} />}
    </>
  )
}

function LinhaDoEnvio({ envio, aberto, aoAbrir }: { envio: Envio; aberto: boolean; aoAbrir: () => void }) {
  return (
    <tr className={`border-b border-borda last:border-b-0 ${aberto ? 'bg-[#1a2740]' : ''}`}>
      <td className="py-3 pr-4 pl-4.5">
        <div className="flex items-center gap-3">
          <span className="flex size-13 shrink-0 items-center justify-center rounded-lg bg-menu-ativo text-link">
            <Package size={22} aria-hidden />
          </span>
          <span className="flex flex-col gap-0.75">
            <span className="text-[13px] font-semibold">{envio.nome}</span>
            <span className="text-[11px] text-texto-sec">
              {envio.categoria} • ID {envio.idShopee}
            </span>
          </span>
        </div>
      </td>
      <td className="py-3 pr-4 text-xs text-texto-sec">{formatarReais(envio.precoOriginal)}</td>
      <td className="py-3 pr-4 text-[15px] font-bold">{formatarReais(envio.precoAtual)}</td>
      <td className="py-3 pr-4">
        <span className="rounded-[5px] bg-sucesso-fundo px-2 py-0.75 text-[11px] font-semibold text-sucesso-texto">
          −{envio.descontoPercentual}%
        </span>
      </td>
      <td className="py-3 pr-4">
        <span className="flex flex-col gap-0.5">
          <span className="text-xs font-medium">{formatarData(envio.enviadoEm)}</span>
          <span className="text-[11px] text-texto-sec">às {formatarHora(envio.enviadoEm)}</span>
        </span>
      </td>
      <td className="py-3 pr-4">
        <StatusDeEnvio status={envio.status} />
      </td>
      <td className="py-3 pr-4.5">
        <BotaoDetalhes nome={envio.nome} aberto={aberto} aoAbrir={aoAbrir} />
      </td>
    </tr>
  )
}

export default Enviados
