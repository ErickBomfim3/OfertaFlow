import type { LucideIcon } from 'lucide-react'
import { ArrowRight, Check, CircleX, Clock, Package, Radar, Send, ShieldCheck, ShoppingBag, X } from 'lucide-react'
import { Link } from 'react-router'

import AvisoDadosFicticios from '../components/AvisoDadosFicticios'
import CabecalhoDaPagina from '../components/CabecalhoDaPagina'
import Cartao from '../components/Cartao'
import SeloDeStatus from '../components/SeloDeStatus'
import {
  atividadesRecentes,
  desempenhoDaSemana,
  indicadores,
  integracoes,
  ofertasPendentes,
  type OfertaPendente,
  type StatusDaOferta,
} from '../dados/ficticios'
import { formatarNumero, formatarReais } from '../utils/formatar'

// Primeira página depois do login: resumo do que está acontecendo.
// Por enquanto usa dados fictícios (veja dados/ficticios.ts).
function Dashboard() {
  return (
    <>
      <div className="flex items-center gap-5">
        <div className="flex-1">
          <CabecalhoDaPagina
            titulo="Dashboard"
            descricao="Acompanhe suas ofertas e aprove as próximas publicações."
          />
        </div>
        <StatusDasIntegracoes />
      </div>

      <AvisoDadosFicticios />

      <div className="grid grid-cols-4 gap-4">
        <Indicador rotulo="Ofertas encontradas" valor={indicadores.ofertasEncontradas} contexto="Monitoramento ativo" Icone={Radar} cor="azul" />
        <Indicador rotulo="Aguardando aprovação" valor={indicadores.aguardandoAprovacao} contexto="Sua próxima ação" Icone={Clock} cor="amarelo" destaque />
        <Indicador rotulo="Enviados" valor={indicadores.enviados} contexto="Publicados no Telegram" Icone={Send} cor="verde" />
        <Indicador rotulo="Recusados" valor={indicadores.recusados} contexto="Ofertas não selecionadas" Icone={CircleX} cor="vermelho" />
      </div>

      <AprovacaoRapida />

      <div className="flex gap-5">
        <Desempenho />
        <Integracoes />
      </div>

      <AtividadesRecentes />
    </>
  )
}

// ---------- Cabeçalho ----------

function StatusDasIntegracoes() {
  return (
    <div className="flex items-center gap-3.5 text-xs font-medium text-texto-sec">
      <PontoDeStatus ligado={integracoes.shopee.conectado} texto="Shopee" />
      <PontoDeStatus ligado={integracoes.telegram.conectado} texto="Telegram" />
    </div>
  )
}

function PontoDeStatus({ ligado, texto }: { ligado: boolean; texto: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`size-1.5 rounded-full ${ligado ? 'bg-sucesso' : 'bg-erro'}`} />
      {texto}
    </span>
  )
}

// ---------- Indicadores (os 4 cartões do topo) ----------

const CORES_DO_ICONE = {
  azul: 'bg-menu-ativo text-[#7cb0ff]',
  amarelo: 'bg-[#3a2f20] text-atencao',
  verde: 'bg-sucesso-fundo text-sucesso',
  vermelho: 'bg-erro-fundo text-erro',
}

type PropsDoIndicador = {
  rotulo: string
  valor: number
  contexto: string
  Icone: LucideIcon
  cor: keyof typeof CORES_DO_ICONE
  destaque?: boolean
}

function Indicador({ rotulo, valor, contexto, Icone, cor, destaque = false }: PropsDoIndicador) {
  return (
    <Cartao className={`flex flex-col gap-2.25 p-4 ${destaque ? 'border-[#6b5428]' : ''}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-texto-sec">{rotulo}</span>
        <span className={`rounded-[7px] p-1.25 ${CORES_DO_ICONE[cor]}`}>
          <Icone size={16} aria-hidden />
        </span>
      </div>
      <div className="flex items-baseline gap-2.5">
        <span className="text-[28px] font-semibold">{formatarNumero(valor)}</span>
        <span className={`text-[10px] ${destaque ? 'text-atencao-texto' : 'text-texto-sec'}`}>{contexto}</span>
      </div>
    </Cartao>
  )
}

// ---------- Aprovação rápida ----------

function AprovacaoRapida() {
  return (
    <Cartao className="flex flex-col gap-4 border-borda-destaque px-5 py-4.5">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 flex-col gap-0.75">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[17px] font-semibold">Aprovação rápida</h2>
            <span className="rounded-[5px] bg-atencao-fundo px-1.5 py-0.5 text-[10px] font-medium text-atencao-texto">
              {indicadores.aguardandoAprovacao} pendentes
            </span>
          </div>
          <p className="text-xs text-texto-sec">Revise as ofertas antes de publicar no Telegram.</p>
        </div>
        <Link to="/pendentes" className="flex items-center gap-1.75 text-xs font-semibold text-link hover:underline">
          Ver todos <ArrowRight size={16} aria-hidden />
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-3.5">
        {ofertasPendentes.map((oferta) => (
          <CartaoDeOferta key={oferta.id} oferta={oferta} />
        ))}
      </div>
    </Cartao>
  )
}

function CartaoDeOferta({ oferta }: { oferta: OfertaPendente }) {
  return (
    <div className="flex flex-col gap-3.5 rounded-[10px] border border-borda bg-cartao-interno p-3.5">
      <div className="flex items-center gap-3">
        {/* Sem foto real ainda: um ícone ocupa o lugar da imagem do produto. */}
        <div className="flex size-19.5 shrink-0 items-center justify-center rounded-lg bg-campo text-texto-sec">
          <Package size={28} aria-hidden />
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-[13px] font-semibold">{oferta.nome}</p>
          <p className="flex gap-2 text-[10px]">
            <span className="text-texto-sec line-through">{formatarReais(oferta.precoOriginal)}</span>
            <span className="font-semibold text-sucesso-texto">−{oferta.descontoPercentual}%</span>
          </p>
          <p className="text-[19px] font-bold">{formatarReais(oferta.precoAtual)}</p>
          <p className="flex items-center gap-1 text-[10px] text-atencao-texto">
            <span className="size-1.5 rounded-full bg-atencao" /> Pendente
          </p>
        </div>
      </div>

      {/* Os botões ainda não fazem nada: aprovar e recusar de verdade chegam na Fase 3. */}
      <div className="flex gap-2">
        <button
          type="button"
          disabled
          title="Disponível na Fase 3"
          className="flex flex-1 cursor-not-allowed items-center justify-center gap-1.5 rounded-md bg-primaria p-2.25 text-xs font-semibold text-white"
        >
          <Check size={15} aria-hidden /> Aprovar
        </button>
        <button
          type="button"
          disabled
          title="Disponível na Fase 3"
          aria-label={`Recusar ${oferta.nome}`}
          className="flex cursor-not-allowed items-center justify-center rounded-md bg-[#1d293b] p-2.25 text-erro-texto"
        >
          <X size={17} aria-hidden />
        </button>
      </div>
    </div>
  )
}

// ---------- Desempenho (gráfico de linhas desenhado com SVG) ----------

const LARGURA = 700
const ALTURA = 120
const VALOR_MAXIMO = 250

// Transforma a lista de valores em pontos "x,y" do SVG. No SVG o y cresce
// para baixo, por isso fazemos ALTURA - (proporção * ALTURA).
function pontos(valores: number[]): string {
  const passo = LARGURA / (valores.length - 1)
  return valores.map((v, i) => `${i * passo},${ALTURA - (v / VALOR_MAXIMO) * ALTURA}`).join(' ')
}

function Desempenho() {
  const encontradas = desempenhoDaSemana.map((d) => d.encontradas)
  const publicadas = desempenhoDaSemana.map((d) => d.publicadas)

  return (
    <Cartao className="flex flex-1 flex-col gap-3 p-4.5">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 flex-col gap-1">
          <h2 className="text-[15px] font-semibold">Desempenho das ofertas</h2>
          <div className="flex gap-3.5 text-[10px] text-texto-sec">
            <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-primaria" /> Encontradas</span>
            <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-sucesso" /> Publicadas</span>
          </div>
        </div>
        {/* Só existe o período de 7 dias nos dados de exemplo. */}
        <div className="flex gap-0.75 rounded-[7px] bg-campo p-0.75 text-[10px]">
          {['24h', '7 dias', '30 dias', '90 dias'].map((periodo) => (
            <span
              key={periodo}
              className={`rounded-[5px] px-1.75 py-1.25 ${periodo === '7 dias' ? 'bg-[#2b3d59] font-semibold' : 'font-medium text-texto-sec'}`}
            >
              {periodo}
            </span>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <div className="flex flex-col justify-between pb-5 text-[9px] text-texto-sec">
          <span>250</span>
          <span>125</span>
          <span>0</span>
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <svg viewBox={`0 0 ${LARGURA} ${ALTURA}`} preserveAspectRatio="none" className="h-31.5 w-full overflow-visible" role="img" aria-label="Gráfico de ofertas encontradas e publicadas nos últimos 7 dias">
            {[0, ALTURA / 2, ALTURA].map((y) => (
              <line key={y} x1="0" x2={LARGURA} y1={y} y2={y} stroke="#2a354a" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
            ))}
            <polygon points={`0,${ALTURA} ${pontos(encontradas)} ${LARGURA},${ALTURA}`} fill="#3b82f6" fillOpacity="0.08" />
            <polyline points={pontos(encontradas)} fill="none" stroke="#3b82f6" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
            <polyline points={pontos(publicadas)} fill="none" stroke="#10b981" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="flex justify-between text-[9px] text-texto-sec">
            {desempenhoDaSemana.map((d) => (
              <span key={d.dia}>{d.dia}</span>
            ))}
          </div>
        </div>
      </div>
    </Cartao>
  )
}

// ---------- Integrações ----------

function Integracoes() {
  return (
    <Cartao className="flex w-81 flex-col gap-3 p-4.5">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold">Integrações</h2>
        <Link to="/configuracoes" className="text-[11px] font-medium text-link hover:underline">
          Gerenciar
        </Link>
      </div>
      <LinhaDeIntegracao nome="Shopee" Icone={ShoppingBag} corDoIcone="bg-[#3c2a29] text-[#fb923c]" {...integracoes.shopee} />
      <LinhaDeIntegracao nome="Telegram" Icone={Send} corDoIcone="bg-[#203553] text-[#7cb0ff]" {...integracoes.telegram} />
      <p className="flex items-center gap-1.75 rounded-[7px] bg-[#102e2b] p-2.25 text-[10px] font-medium text-sucesso-texto">
        <ShieldCheck size={15} aria-hidden /> Aprovação manual ativada
      </p>
    </Cartao>
  )
}

type PropsDaIntegracao = { nome: string; descricao: string; conectado: boolean; Icone: LucideIcon; corDoIcone: string }

function LinhaDeIntegracao({ nome, descricao, conectado, Icone, corDoIcone }: PropsDaIntegracao) {
  return (
    <div className="flex items-center gap-2.5">
      <span className={`rounded-[9px] p-2.25 ${corDoIcone}`}>
        <Icone size={20} aria-hidden />
      </span>
      <div className="flex flex-1 flex-col gap-0.5">
        <span className="text-xs font-semibold">{nome}</span>
        <span className="text-[10px] text-texto-sec">{descricao}</span>
      </div>
      <span className={`flex items-center gap-1.25 text-[10px] font-medium ${conectado ? 'text-sucesso-texto' : 'text-erro-texto'}`}>
        <span className={`size-1.5 rounded-full ${conectado ? 'bg-sucesso' : 'bg-erro'}`} />
        {conectado ? 'Conectado' : 'Desconectado'}
      </span>
    </div>
  )
}

// ---------- Atividades recentes ----------

const ICONE_DA_ATIVIDADE: Record<StatusDaOferta, { Icone: LucideIcon; classes: string }> = {
  pendente: { Icone: Package, classes: 'bg-menu-ativo text-[#7cb0ff]' },
  aprovado: { Icone: Check, classes: 'bg-sucesso-fundo text-sucesso' },
  publicado: { Icone: Send, classes: 'bg-menu-ativo text-[#7cb0ff]' },
  recusado: { Icone: X, classes: 'bg-erro-fundo text-erro' },
}

function AtividadesRecentes() {
  return (
    <Cartao className="flex flex-col gap-2.5 px-4.5 py-4">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold">Atividades recentes</h2>
        <span className="text-[11px] text-texto-sec">Hoje</span>
      </div>
      <ul className="flex flex-col gap-1">
        {atividadesRecentes.map((atividade) => {
          const { Icone, classes } = ICONE_DA_ATIVIDADE[atividade.status]
          return (
            <li key={atividade.id} className="flex items-center gap-2.5 py-0.75 text-[11px]">
              <span className={`rounded-md p-1.5 ${classes}`}>
                <Icone size={14} aria-hidden />
              </span>
              <span className="w-56 font-medium">{atividade.titulo}</span>
              <span className="flex-1 text-texto-sec">{atividade.descricao}</span>
              <SeloDeStatus status={atividade.status} />
              <span className="w-12 text-right text-[10px] text-texto-sec">{atividade.horario}</span>
            </li>
          )
        })}
      </ul>
    </Cartao>
  )
}

export default Dashboard
