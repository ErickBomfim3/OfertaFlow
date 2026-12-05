import { CircleCheck, CircleX, Radar, Send } from 'lucide-react'
import type { ReactNode } from 'react'

import AvisoDadosFicticios from '../components/AvisoDadosFicticios'
import CabecalhoDaPagina from '../components/CabecalhoDaPagina'
import Cartao from '../components/Cartao'
import GraficoDeBarras from '../components/graficos/GraficoDeBarras'
import GraficoDeLinhas from '../components/graficos/GraficoDeLinhas'
import GraficoDeRosca from '../components/graficos/GraficoDeRosca'
import MapaDeCalor, { LegendaDeIntensidade } from '../components/graficos/MapaDeCalor'
import Indicador from '../components/Indicador'
import {
  FAIXAS_DE_HORARIO,
  agoraFicticio,
  estatisticas as e,
  evolucaoEm30Dias,
  motivosDeRecusaEm30Dias,
  publicacoesPorHorario,
} from '../dados/ficticios'
import { formatarData, formatarNumero, formatarPercentual } from '../utils/formatar'

const ROXO = '#8b5cf6'

// Tudo o que é porcentagem ou "destaque" é calculado aqui a partir dos números
// brutos, e não digitado. Assim, quando os dados forem reais, as contas continuam certas.
const analisados = e.aprovados + e.recusados
const taxaDeAprovacao = (e.aprovados / analisados) * 100
// Só entram na conta as tentativas que terminaram (publicadas + falhas).
// O que ainda espera envio fica de fora, senão a taxa pareceria pior do que é.
const tentativasConcluidas = e.publicados + e.falhas
const taxaDeSucesso = (e.publicados / tentativasConcluidas) * 100

const DIAS_NO_PERIODO = 30
const inicioDoPeriodo = new Date(agoraFicticio.getTime() - (DIAS_NO_PERIODO - 1) * 24 * 60 * 60 * 1000)

// Página de estatísticas: números e gráficos dos últimos 30 dias.
function Estatisticas() {
  return (
    <>
      <CabecalhoDaPagina
        titulo="Estatísticas"
        descricao="Acompanhe o desempenho da operação: ofertas encontradas, decisões de aprovação e publicações concluídas no Telegram."
      />

      <AvisoDadosFicticios />

      <div className="flex items-center gap-3">
        <div className="flex gap-0.75 rounded-[7px] bg-campo p-0.75" role="group" aria-label="Período">
          {/* Os dados de exemplo só têm os últimos 30 dias; os outros períodos
              chegam junto com os dados reais (Fase 3). */}
          {['Hoje', 'Últimos 7 dias', 'Últimos 30 dias', 'Personalizado'].map((periodo) => {
            const ativo = periodo === 'Últimos 30 dias'
            return (
              <button
                key={periodo}
                type="button"
                disabled={!ativo}
                aria-pressed={ativo}
                title={ativo ? undefined : 'Disponível com dados reais (Fase 3)'}
                className={`rounded-[5px] px-3 py-1.75 text-xs ${ativo ? 'bg-[#2b3d59] font-semibold' : 'cursor-not-allowed font-medium text-texto-sec'}`}
              >
                {periodo}
              </button>
            )
          })}
        </div>
        <span className="rounded-[10px] border border-borda bg-cartao px-3.5 py-2 text-xs font-medium">
          {formatarData(inicioDoPeriodo.toISOString())} – {formatarData(agoraFicticio.toISOString())}
        </span>
        <span className="ml-auto text-[11px] text-texto-sec">Variações comparadas aos 30 dias anteriores</span>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Indicador rotulo="Produtos encontrados" valor={e.encontrados} contexto={`+${formatarPercentual(e.variacaoDeEncontrados)} vs. período anterior`} Icone={Radar} cor="azul" />
        <Indicador rotulo="Aprovados" valor={e.aprovados} contexto={`${formatarPercentual(taxaDeAprovacao)} dos analisados`} Icone={CircleCheck} cor="roxo" />
        <Indicador rotulo="Recusados" valor={e.recusados} contexto={`${formatarPercentual(100 - taxaDeAprovacao)} dos analisados`} Icone={CircleX} cor="vermelho" />
        <Indicador rotulo="Publicados" valor={e.publicados} contexto="Somente envios concluídos" Icone={Send} cor="verde" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <CartaoDeTaxa
          titulo="Taxa de aprovação"
          formula="Aprovados ÷ analisados"
          taxa={taxaDeAprovacao}
          variacao={e.variacaoDaTaxaDeAprovacao}
          cor={ROXO}
          detalhe={`${formatarNumero(e.aprovados)} aprovados de ${formatarNumero(analisados)} analisados • ${e.aguardandoAnalise} ainda aguardam análise`}
        />
        <CartaoDeTaxa
          titulo="Taxa de sucesso das publicações"
          formula="Publicadas ÷ tentativas concluídas"
          taxa={taxaDeSucesso}
          variacao={e.variacaoDaTaxaDeSucesso}
          cor="#10b981"
          detalhe={`${formatarNumero(e.publicados)} publicadas de ${formatarNumero(tentativasConcluidas)} tentativas • ${e.falhas} falhas • ${e.aguardandoPublicacao} aguardando envio (fora do cálculo)`}
        />
      </div>

      <div className="grid grid-cols-[1fr_380px] gap-4">
        <CartaoDeGrafico
          titulo="Encontrados x publicados"
          subtitulo="Evolução nos últimos 30 dias, em intervalos de 5 dias"
          legenda={[
            { nome: 'Encontrados', cor: '#3b82f6', total: e.encontrados },
            { nome: 'Publicados', cor: '#10b981', total: e.publicados },
          ]}
        >
          <GraficoDeLinhas
            rotulos={evolucaoEm30Dias.map((p) => p.intervalo)}
            series={[
              { nome: 'Encontrados', cor: '#3b82f6', valores: evolucaoEm30Dias.map((p) => p.encontrados) },
              { nome: 'Publicados', cor: '#10b981', valores: evolucaoEm30Dias.map((p) => p.publicados) },
            ]}
            maximo={250}
            passo={50}
            descricao="Gráfico de linhas: produtos encontrados e publicados a cada 5 dias"
          />
        </CartaoDeGrafico>

        <DistribuicaoPorStatus />
      </div>

      <div className="grid grid-cols-[1fr_380px] gap-4">
        <CartaoDeGrafico
          titulo="Aprovados x recusados"
          subtitulo="Decisões manuais por intervalo de 5 dias"
          legenda={[
            { nome: 'Aprovados', cor: ROXO, total: e.aprovados },
            { nome: 'Recusados', cor: '#ef4444', total: e.recusados },
          ]}
        >
          <GraficoDeBarras
            rotulos={evolucaoEm30Dias.map((p) => p.intervalo)}
            series={[
              { nome: 'Aprovados', cor: ROXO, valores: evolucaoEm30Dias.map((p) => p.aprovados) },
              { nome: 'Recusados', cor: '#ef4444', valores: evolucaoEm30Dias.map((p) => p.recusados) },
            ]}
            maximo={200}
            passo={50}
            descricao="Gráfico de barras: aprovados e recusados a cada 5 dias"
          />
        </CartaoDeGrafico>

        <MotivosDeRecusa />
      </div>

      <PublicacoesPorHorario />
    </>
  )
}

// ---------- Peças da página ----------

type PropsDaTaxa = { titulo: string; formula: string; taxa: number; variacao: number; cor: string; detalhe: string }

function CartaoDeTaxa({ titulo, formula, taxa, variacao, cor, detalhe }: PropsDaTaxa) {
  return (
    <Cartao className="flex flex-col gap-3.5 p-4.5">
      <div className="flex items-baseline justify-between">
        <h2 className="text-[15px] font-semibold">{titulo}</h2>
        <span className="text-[11px] text-texto-sec">{formula}</span>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-[28px] font-semibold">{formatarPercentual(taxa)}</span>
        {/* p.p. = pontos percentuais: de 76,5% para 78,9% são +2,4 p.p. */}
        <span className="rounded-[5px] bg-sucesso-fundo px-2 py-0.75 text-[11px] font-semibold text-sucesso-texto">
          +{formatarPercentual(variacao).replace('%', '')} p.p.
        </span>
      </div>
      {/* A barra é uma caixa escura com outra caixa colorida dentro, da largura da taxa. */}
      <div className="h-2 rounded bg-campo" role="progressbar" aria-valuenow={Math.round(taxa)} aria-valuemin={0} aria-valuemax={100} aria-label={titulo}>
        <div className="h-full rounded" style={{ width: `${taxa}%`, backgroundColor: cor }} />
      </div>
      <p className="text-[11px] text-texto-sec">{detalhe}</p>
    </Cartao>
  )
}

type ItemDaLegenda = { nome: string; cor: string; total: number }
type PropsDoGrafico = { titulo: string; subtitulo: string; legenda: ItemDaLegenda[]; children: ReactNode }

function CartaoDeGrafico({ titulo, subtitulo, legenda, children }: PropsDoGrafico) {
  return (
    <Cartao className="flex flex-col gap-4 p-4.5">
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-[15px] font-semibold">{titulo}</h2>
          <span className="text-[11px] text-texto-sec">{subtitulo}</span>
        </div>
        <div className="flex gap-4 text-[11px]">
          {legenda.map((item) => (
            <span key={item.nome} className="flex items-center gap-1.5">
              <span className="size-2 rounded-full" style={{ backgroundColor: item.cor }} />
              <span className="font-medium text-rotulo">{item.nome}</span>
              <span className="font-semibold">{formatarNumero(item.total)}</span>
            </span>
          ))}
        </div>
      </div>
      {children}
    </Cartao>
  )
}

function DistribuicaoPorStatus() {
  const fatias = [
    { nome: 'Publicados', cor: '#10b981', valor: e.publicados },
    { nome: 'Recusados', cor: '#ef4444', valor: e.recusados },
    { nome: 'Aguardando publicação', cor: ROXO, valor: e.aguardandoPublicacao },
    { nome: 'Pendentes de análise', cor: '#d97706', valor: e.aguardandoAnalise },
    { nome: 'Falha no envio', cor: '#e0539b', valor: e.falhas },
  ]
  const total = fatias.reduce((soma, f) => soma + f.valor, 0)

  return (
    <Cartao className="flex flex-col gap-4 p-4.5">
      <div className="flex flex-col gap-1">
        <h2 className="text-[15px] font-semibold">Distribuição por status</h2>
        <span className="text-[11px] text-texto-sec">{formatarNumero(total)} produtos encontrados no período</span>
      </div>
      <div className="flex justify-center">
        <GraficoDeRosca fatias={fatias} descricao="Gráfico de rosca com a distribuição dos produtos por status">
          <span className="text-[22px] font-semibold">{formatarNumero(total)}</span>
          <span className="text-[10px] text-texto-sec">produtos</span>
        </GraficoDeRosca>
      </div>
      <ul className="text-xs">
        {fatias.map((fatia) => (
          <li key={fatia.nome} className="flex items-center gap-2 border-b border-borda py-1.5 last:border-b-0">
            <span className="size-2 rounded-full" style={{ backgroundColor: fatia.cor }} />
            <span className="flex-1 text-rotulo">{fatia.nome}</span>
            <span className="font-semibold">{formatarNumero(fatia.valor)}</span>
            <span className="w-11 text-right text-[11px] text-texto-sec">{formatarPercentual((fatia.valor / total) * 100)}</span>
          </li>
        ))}
      </ul>
    </Cartao>
  )
}

function MotivosDeRecusa() {
  const total = motivosDeRecusaEm30Dias.reduce((soma, m) => soma + m.quantidade, 0)
  const maior = Math.max(...motivosDeRecusaEm30Dias.map((m) => m.quantidade))

  return (
    <Cartao className="flex flex-col gap-4 p-4.5">
      <div className="flex flex-col gap-1">
        <h2 className="text-[15px] font-semibold">Principais motivos de recusa</h2>
        <span className="text-[11px] text-texto-sec">{total} produtos recusados no período</span>
      </div>
      <ol className="flex flex-col gap-3.5">
        {motivosDeRecusaEm30Dias.map(({ motivo, quantidade }, posicao) => (
          <li key={motivo} className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2 text-xs">
              <span className="flex size-4.5 items-center justify-center rounded bg-[#1d293b] text-[10px] font-semibold text-texto-sec">
                {posicao + 1}
              </span>
              <span className="flex-1 font-medium text-[#e5e9f0]">{motivo}</span>
              <span className="font-semibold">{quantidade}</span>
              <span className="w-8 text-right text-[11px] text-texto-sec">{Math.round((quantidade / total) * 100)}%</span>
            </div>
            <div className="h-1.5 rounded-sm bg-campo">
              <div className="h-full rounded-sm bg-erro" style={{ width: `${(quantidade / maior) * 100}%` }} />
            </div>
          </li>
        ))}
      </ol>
      <span className="mt-auto text-[10px] text-apagado">Proporção relativa ao motivo mais frequente.</span>
    </Cartao>
  )
}

function PublicacoesPorHorario() {
  const totalDoPeriodo = publicacoesPorHorario.reduce((soma, d) => soma + d.valores.reduce((s, v) => s + v, 0), 0)

  // Dia com mais publicações: soma cada linha e pega a maior.
  const totaisPorDia = publicacoesPorHorario.map((d) => ({ ...d, total: d.valores.reduce((s, v) => s + v, 0) }))
  const melhorDia = totaisPorDia.reduce((a, b) => (b.total > a.total ? b : a))

  // Faixa de horário mais forte: soma cada coluna e pega a maior.
  const totaisPorFaixa = FAIXAS_DE_HORARIO.map((faixa, i) => ({
    faixa,
    total: publicacoesPorHorario.reduce((s, d) => s + d.valores[i], 0),
  }))
  const melhorFaixa = totaisPorFaixa.reduce((a, b) => (b.total > a.total ? b : a))

  // Pico: a célula com o maior número da tabela inteira.
  const celulas = publicacoesPorHorario.flatMap((d) => d.valores.map((valor, i) => ({ dia: d.dia, faixa: FAIXAS_DE_HORARIO[i], valor })))
  const pico = celulas.reduce((a, b) => (b.valor > a.valor ? b : a))

  const porcentagem = (valor: number) => formatarPercentual((valor / totalDoPeriodo) * 100)

  return (
    <Cartao className="flex flex-col gap-4 p-4.5">
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-[15px] font-semibold">Volume de publicações por dia e horário</h2>
          <span className="text-[11px] text-texto-sec">{totalDoPeriodo} publicações concluídas no período • horário de Brasília</span>
        </div>
        <LegendaDeIntensidade />
      </div>
      <div className="flex gap-5">
        <div className="flex-1">
          <MapaDeCalor colunas={FAIXAS_DE_HORARIO} linhas={publicacoesPorHorario} />
        </div>
        <div className="flex w-62.5 flex-col gap-2.5">
          <Destaque rotulo="Dia com mais publicações" valor={melhorDia.nomeCompleto} contexto={`${melhorDia.total} publicações • ${porcentagem(melhorDia.total)} do total`} />
          <Destaque
            rotulo="Faixa de horário mais forte"
            valor={melhorFaixa.faixa.replace('–', 'h às ')}
            contexto={`${melhorFaixa.total} publicações • ${porcentagem(melhorFaixa.total)} do total`}
          />
          <Destaque rotulo="Pico da semana" valor={`${pico.dia}, ${pico.faixa}`} contexto={`${pico.valor} publicações nesse horário`} />
        </div>
      </div>
    </Cartao>
  )
}

function Destaque({ rotulo, valor, contexto }: { rotulo: string; valor: string; contexto: string }) {
  return (
    <div className="flex flex-1 flex-col justify-center gap-1 rounded-[10px] border border-borda bg-cartao-interno px-4">
      <span className="text-[11px] font-medium text-texto-sec">{rotulo}</span>
      <span className="text-[17px] font-semibold">{valor}</span>
      <span className="text-[11px] text-texto-sec">{contexto}</span>
    </div>
  )
}

export default Estatisticas
