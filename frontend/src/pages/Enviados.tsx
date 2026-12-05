import { CalendarCheck, ChevronDown, CircleDot, Eye, Package, Search, Send, Tag, TriangleAlert } from 'lucide-react'
import { type ReactNode, useState } from 'react'

import AvisoDadosFicticios from '../components/AvisoDadosFicticios'
import CabecalhoDaPagina from '../components/CabecalhoDaPagina'
import Cartao from '../components/Cartao'
import DetalhesDoEnvio from '../components/DetalhesDoEnvio'
import Indicador from '../components/Indicador'
import StatusDeEnvio from '../components/StatusDeEnvio'
import { type Envio, type StatusDoEnvio, agoraFicticio, envios, resumoDeEnvios } from '../dados/ficticios'
import { formatarData, formatarHora, formatarReais } from '../utils/formatar'

// Quantos dias para trás cada botão de período mostra. "Hoje" é tratado à parte.
const PERIODOS = { Hoje: 0, '7 dias': 7, '30 dias': 30, '90 dias': 90 }
type Periodo = keyof typeof PERIODOS

const ORDENACOES = {
  'Mais recentes': (a: Envio, b: Envio) => b.enviadoEm.localeCompare(a.enviadoEm),
  'Maior desconto': (a: Envio, b: Envio) => b.descontoPercentual - a.descontoPercentual,
}
type Ordenacao = keyof typeof ORDENACOES

// As categorias do filtro saem dos próprios envios, sem repetição.
const CATEGORIAS = [...new Set(envios.map((e) => e.categoria))].sort()

const UM_DIA_EM_MS = 24 * 60 * 60 * 1000

function estaNoPeriodo(envio: Envio, periodo: Periodo): boolean {
  const data = new Date(envio.enviadoEm)
  if (periodo === 'Hoje') return data.toDateString() === agoraFicticio.toDateString()
  return agoraFicticio.getTime() - data.getTime() <= PERIODOS[periodo] * UM_DIA_EM_MS
}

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
    .filter((e) => estaNoPeriodo(e, periodo))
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

      <div className="flex items-center gap-3">
        <label className="flex min-w-44 flex-1 items-center gap-2 rounded-[10px] border border-borda bg-cartao px-3.5 py-2.5 focus-within:border-primaria">
          <Search size={15} className="text-texto-sec" aria-hidden />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar pelo nome do produto…"
            aria-label="Buscar pelo nome do produto"
            className="w-full bg-transparent text-xs outline-none placeholder:text-apagado"
          />
        </label>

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

        <div className="flex shrink-0 items-center gap-2">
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
        {/* Botão / Detalhes do desenho: abre o painel lateral. */}
        <button
          type="button"
          onClick={aoAbrir}
          aria-label={`Ver detalhes de ${envio.nome}`}
          className={`flex items-center gap-1.5 rounded-md border border-borda-destaque px-3 py-2 text-xs font-semibold hover:bg-[#2b3d59] ${aberto ? 'bg-[#2b3d59]' : 'bg-[#1d293b]'}`}
        >
          <Eye size={14} aria-hidden /> Detalhes
        </button>
      </td>
    </tr>
  )
}

// Botões lado a lado em que só um fica ativo (período e ordenação).
type PropsDoGrupo<T extends string> = { rotulo: string; opcoes: T[]; valor: T; aoEscolher: (opcao: T) => void }

function GrupoDeOpcoes<T extends string>({ rotulo, opcoes, valor, aoEscolher }: PropsDoGrupo<T>) {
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
            className={`rounded-[5px] px-2.25 py-1.5 text-[11px] ${ativo ? 'bg-[#2b3d59] font-semibold' : 'font-medium text-texto-sec hover:text-texto'}`}
          >
            {opcao}
          </button>
        )
      })}
    </div>
  )
}

// Caixa "Categoria: Todas ▾" do desenho. Por baixo é um <select> comum,
// esticado por cima da caixa e invisível, para abrir a lista do navegador.
type PropsDoSeletor = {
  Icone: typeof Tag
  rotulo: string
  valor: string
  aoMudar: (valor: string) => void
  children: ReactNode
}

function Seletor({ Icone, rotulo, valor, aoMudar, children }: PropsDoSeletor) {
  return (
    <label className="relative flex items-center gap-1.5 rounded-[10px] border border-borda bg-cartao px-3 py-2.5 text-xs focus-within:border-primaria">
      <Icone size={14} className="text-texto-sec" aria-hidden />
      <span className="text-texto-sec">{rotulo}:</span>
      <select
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        aria-label={rotulo}
        className="appearance-none bg-transparent pr-5 font-medium outline-none [&>option]:bg-cartao"
      >
        {children}
      </select>
      <ChevronDown size={14} className="pointer-events-none absolute right-3 text-texto-sec" aria-hidden />
    </label>
  )
}

export default Enviados
