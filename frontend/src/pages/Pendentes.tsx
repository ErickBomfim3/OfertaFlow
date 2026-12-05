import { ArrowUpDown, Check, CheckCheck, CircleX, Clock, Package, Radar, Search, X } from 'lucide-react'
import { useState } from 'react'

import AvisoDadosFicticios from '../components/AvisoDadosFicticios'
import CabecalhoDaPagina from '../components/CabecalhoDaPagina'
import Cartao from '../components/Cartao'
import Indicador from '../components/Indicador'
import { type Categoria, type OfertaPendente, ofertasPendentes, resumoDeHoje } from '../dados/ficticios'
import { formatarReais, formatarTempoNaFila } from '../utils/formatar'

const CATEGORIAS: Categoria[] = ['Áudio', 'Informática', 'Eletrônicos', 'Acessórios']

// Cada ordenação é uma função que compara duas ofertas, do jeito que o
// .sort() do JavaScript espera: número negativo = "a" vem antes de "b".
const ORDENACOES = {
  'Maior desconto': (a: OfertaPendente, b: OfertaPendente) => b.descontoPercentual - a.descontoPercentual,
  'Menor preço': (a: OfertaPendente, b: OfertaPendente) => a.precoAtual - b.precoAtual,
  'Mais recentes': (a: OfertaPendente, b: OfertaPendente) => a.minutosNaFila - b.minutosNaFila,
}
type Ordenacao = keyof typeof ORDENACOES

// Página de produtos pendentes: a fila de ofertas esperando sua decisão.
function Pendentes() {
  const [busca, setBusca] = useState('')
  const [categoria, setCategoria] = useState<Categoria | 'Todas'>('Todas')
  const [ordenacao, setOrdenacao] = useState<Ordenacao>('Maior desconto')
  // Ids das linhas marcadas. Um Set é uma lista sem repetição.
  const [selecionados, setSelecionados] = useState<Set<number>>(new Set())

  // A lista que aparece na tela é calculada a cada mudança: filtra pela
  // busca e pela categoria, depois ordena. Não guardamos uma cópia filtrada.
  const termo = busca.trim().toLowerCase()
  const visiveis = ofertasPendentes
    .filter((o) => categoria === 'Todas' || o.categoria === categoria)
    .filter((o) => !termo || o.nome.toLowerCase().includes(termo) || o.idShopee.includes(termo))
    .sort(ORDENACOES[ordenacao])

  function alternarSelecao(id: number) {
    // Criamos um Set novo em vez de mudar o antigo: é assim que o React
    // percebe que o estado mudou e redesenha a tela.
    const novo = new Set(selecionados)
    if (novo.has(id)) novo.delete(id)
    else novo.add(id)
    setSelecionados(novo)
  }

  const todosVisiveisMarcados = visiveis.length > 0 && visiveis.every((o) => selecionados.has(o.id))
  function alternarTodos() {
    setSelecionados(todosVisiveisMarcados ? new Set() : new Set(visiveis.map((o) => o.id)))
  }

  return (
    <>
      <CabecalhoDaPagina
        titulo="Produtos pendentes"
        descricao="Revise cada oferta encontrada e decida o que será publicado no Telegram."
      />

      <AvisoDadosFicticios />

      <div className="grid grid-cols-4 gap-4">
        <Indicador rotulo="Aguardando aprovação" valor={ofertasPendentes.length} contexto="Sua próxima ação" Icone={Clock} cor="amarelo" destaque />
        <Indicador rotulo="Encontrados hoje" valor={resumoDeHoje.encontrados} contexto="Desde 00:00" Icone={Radar} cor="azul" />
        <Indicador rotulo="Aprovados hoje" valor={resumoDeHoje.aprovados} contexto="Publicados no Telegram" Icone={Check} cor="verde" />
        <Indicador rotulo="Recusados hoje" valor={resumoDeHoje.recusados} contexto="Fora do seu critério" Icone={CircleX} cor="vermelho" />
      </div>

      {/* Barra de ferramentas: busca, filtro por categoria e ordenação. */}
      <div className="flex items-center gap-3">
        <label className="flex w-70 items-center gap-2 rounded-[10px] border border-borda bg-cartao px-3.5 py-2.5 focus-within:border-primaria">
          <Search size={15} className="text-texto-sec" aria-hidden />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar produto ou ID…"
            aria-label="Buscar produto ou ID"
            className="w-full bg-transparent text-xs outline-none placeholder:text-apagado"
          />
        </label>

        <div className="flex gap-0.75 rounded-[7px] bg-campo p-0.75" role="group" aria-label="Filtrar por categoria">
          {(['Todas', ...CATEGORIAS] as const).map((nome) => {
            const quantidade =
              nome === 'Todas' ? ofertasPendentes.length : ofertasPendentes.filter((o) => o.categoria === nome).length
            const ativo = categoria === nome
            return (
              <button
                key={nome}
                type="button"
                onClick={() => setCategoria(nome)}
                aria-pressed={ativo}
                className={`flex items-center gap-1.5 rounded-[5px] px-2.5 py-1.5 text-[11px] ${ativo ? 'bg-[#2b3d59] font-semibold' : 'font-medium text-texto-sec hover:text-texto'}`}
              >
                {nome}
                <span className={`text-[10px] font-medium ${ativo ? 'text-menu-ativo-texto' : 'text-apagado'}`}>{quantidade}</span>
              </button>
            )
          })}
        </div>

        <label className="ml-auto flex items-center gap-2 rounded-[10px] border border-borda bg-cartao px-3 py-2.5 text-xs font-medium">
          <ArrowUpDown size={14} className="text-texto-sec" aria-hidden />
          <span className="sr-only">Ordenar por</span>
          <select
            value={ordenacao}
            onChange={(e) => setOrdenacao(e.target.value as Ordenacao)}
            className="bg-transparent outline-none"
          >
            {Object.keys(ORDENACOES).map((nome) => (
              <option key={nome} value={nome} className="bg-cartao">
                {nome}
              </option>
            ))}
          </select>
        </label>
      </div>

      <Cartao className="overflow-hidden">
        {selecionados.size > 0 && (
          <AcoesEmLote quantidade={selecionados.size} aoDesmarcar={() => setSelecionados(new Set())} />
        )}

        <table className="w-full text-left">
          <thead className="border-b border-borda bg-cartao-interno text-[10px] font-semibold text-texto-sec uppercase">
            <tr>
              <th className="w-px py-2.5 pr-4 pl-4.5">
                <CaixaDeSelecao marcada={todosVisiveisMarcados} aoMudar={alternarTodos} rotulo="Selecionar todos" />
              </th>
              <th className="py-2.5 pr-4">Produto</th>
              <th className="py-2.5 pr-4">Categoria</th>
              <th className="py-2.5 pr-4">Preço original</th>
              <th className="py-2.5 pr-4">Preço oferta</th>
              <th className="py-2.5 pr-4">Desconto</th>
              <th className="py-2.5 pr-4">Na fila</th>
              <th className="py-2.5 pr-4.5">Ações</th>
            </tr>
          </thead>
          <tbody>
            {visiveis.map((oferta) => (
              <LinhaDaOferta
                key={oferta.id}
                oferta={oferta}
                marcada={selecionados.has(oferta.id)}
                aoMarcar={() => alternarSelecao(oferta.id)}
              />
            ))}
          </tbody>
        </table>

        {visiveis.length === 0 && (
          <p className="p-8 text-center text-[13px] text-texto-sec">Nenhum produto encontrado com esses filtros.</p>
        )}

        <p className="px-4.5 py-4 text-xs text-texto-sec">
          Mostrando {visiveis.length} de {ofertasPendentes.length} produtos pendentes
        </p>
      </Cartao>
    </>
  )
}

function AcoesEmLote({ quantidade, aoDesmarcar }: { quantidade: number; aoDesmarcar: () => void }) {
  return (
    <div className="flex items-center gap-3 bg-[#1a2a45] px-4.5 py-2.5">
      <CheckCheck size={15} className="text-link" aria-hidden />
      <span className="text-xs font-semibold">
        {quantidade === 1 ? '1 produto selecionado' : `${quantidade} produtos selecionados`}
      </span>
      <button type="button" onClick={aoDesmarcar} className="text-xs font-medium text-link hover:underline">
        Desmarcar todos
      </button>
      {/* Aprovar e recusar de verdade chegam na Fase 3. */}
      <button
        type="button"
        disabled
        title="Disponível na Fase 3"
        className="ml-auto flex cursor-not-allowed items-center gap-1.5 rounded-md border border-borda-destaque bg-[#1d293b] px-3.5 py-2 text-xs font-semibold"
      >
        <X size={14} aria-hidden /> Recusar selecionados
      </button>
      <button
        type="button"
        disabled
        title="Disponível na Fase 3"
        className="flex cursor-not-allowed items-center gap-1.5 rounded-md bg-primaria px-3.5 py-2 text-xs font-semibold text-white"
      >
        <Check size={14} aria-hidden /> Aprovar e publicar ({quantidade})
      </button>
    </div>
  )
}

type PropsDaLinha = { oferta: OfertaPendente; marcada: boolean; aoMarcar: () => void }

function LinhaDaOferta({ oferta, marcada, aoMarcar }: PropsDaLinha) {
  return (
    <tr className={`border-b border-borda last:border-b-0 ${marcada ? 'bg-[#1a2740]' : ''}`}>
      <td className="py-3 pr-4 pl-4.5">
        <CaixaDeSelecao marcada={marcada} aoMudar={aoMarcar} rotulo={`Selecionar ${oferta.nome}`} />
      </td>
      <td className="py-3 pr-4">
        <div className="flex items-center gap-3">
          <span className="flex size-13 shrink-0 items-center justify-center rounded-lg bg-menu-ativo text-link">
            <Package size={22} aria-hidden />
          </span>
          <span className="flex flex-col gap-0.75">
            <span className="text-[13px] font-semibold">{oferta.nome}</span>
            <span className="text-[11px] text-texto-sec">Shopee • ID {oferta.idShopee}</span>
          </span>
        </div>
      </td>
      <td className="py-3 pr-4">
        <span className="rounded-[5px] bg-menu-ativo px-2 py-0.75 text-[10px] font-medium text-menu-ativo-texto">
          {oferta.categoria}
        </span>
      </td>
      <td className="py-3 pr-4 text-xs text-texto-sec">{formatarReais(oferta.precoOriginal)}</td>
      <td className="py-3 pr-4 text-[15px] font-bold">{formatarReais(oferta.precoAtual)}</td>
      <td className="py-3 pr-4">
        <span className="rounded-[5px] bg-sucesso-fundo px-2 py-0.75 text-[11px] font-semibold text-sucesso-texto">
          −{oferta.descontoPercentual}%
        </span>
      </td>
      <td className="py-3 pr-4">
        <span className="flex items-center gap-1.5 text-xs whitespace-nowrap text-texto-sec">
          <Clock size={13} aria-hidden /> {formatarTempoNaFila(oferta.minutosNaFila)}
        </span>
      </td>
      <td className="py-3 pr-4.5">
        <div className="flex gap-2">
          <button
            type="button"
            disabled
            title="Disponível na Fase 3"
            className="flex w-37.5 cursor-not-allowed items-center justify-center gap-1.5 rounded-md bg-primaria p-2.25 text-xs font-semibold text-white"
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
      </td>
    </tr>
  )
}

// Caixinha de marcar no estilo do desenho (quadrado azul com ✓ quando marcada).
// Por baixo é um <input type="checkbox"> de verdade, invisível, para funcionar
// com teclado e leitores de tela.
function CaixaDeSelecao({ marcada, aoMudar, rotulo }: { marcada: boolean; aoMudar: () => void; rotulo: string }) {
  return (
    <label className="relative flex size-4 cursor-pointer">
      <input type="checkbox" checked={marcada} onChange={aoMudar} aria-label={rotulo} className="peer sr-only" />
      <span
        className={`flex size-4 items-center justify-center rounded-sm border peer-focus-visible:ring-2 peer-focus-visible:ring-primaria ${marcada ? 'border-primaria bg-primaria' : 'border-borda-destaque bg-campo'}`}
      >
        {marcada && <Check size={12} className="text-white" aria-hidden />}
      </span>
    </label>
  )
}

export default Pendentes
