import type { LucideIcon } from 'lucide-react'
import { Lock } from 'lucide-react'
import type { ReactNode } from 'react'

// Peças da página de Configurações, seguindo os componentes do desenho:
// "Campo de formulário", "Interruptor", "Preferência com interruptor" e
// "Status de conexão", além do cartão de cada seção.

// ---------- Cartão de uma seção ----------

type PropsDaSecao = {
  Icone: LucideIcon
  corDoIcone: string
  titulo: string
  descricao: string
  status?: ReactNode
  rodape?: ReactNode
  children: ReactNode
}

export function SecaoDeConfiguracao({ Icone, corDoIcone, titulo, descricao, status, rodape, children }: PropsDaSecao) {
  return (
    <section className="rounded-xl border border-borda bg-cartao">
      <header className="flex items-center gap-3.5 border-b border-borda px-5 py-4.5">
        <span className={`flex size-9 items-center justify-center rounded-[9px] ${corDoIcone}`}>
          <Icone size={18} aria-hidden />
        </span>
        <div className="flex flex-1 flex-col gap-0.5">
          <h2 className="text-[15px] font-semibold">{titulo}</h2>
          <p className="text-xs text-texto-sec">{descricao}</p>
        </div>
        {status}
      </header>
      <div className="flex flex-col gap-4.5 p-5">{children}</div>
      {rodape && (
        <footer className="flex items-center gap-2.5 rounded-b-xl border-t border-borda bg-[#131c2e] px-5 py-3.5">{rodape}</footer>
      )}
    </section>
  )
}

// ---------- Status de conexão ----------

const ESTILOS_DO_STATUS = {
  Conectado: 'bg-sucesso-fundo text-sucesso-texto [&>span]:bg-sucesso',
  Atenção: 'bg-[#3a2f20] text-atencao-texto [&>span]:bg-atencao',
  Erro: 'bg-erro-fundo text-erro-texto [&>span]:bg-erro',
  Desconectado: 'bg-[#1d293b] text-texto-sec [&>span]:bg-apagado',
}

export function StatusDeConexao({ status }: { status: keyof typeof ESTILOS_DO_STATUS }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium ${ESTILOS_DO_STATUS[status]}`}>
      <span className="size-1.5 rounded-full" aria-hidden />
      {status}
    </span>
  )
}

// ---------- Campo de formulário ----------

type PropsDoCampo = {
  rotulo: string
  ajuda?: string
  erro?: string
  children: ReactNode
}

// Rótulo + o campo (passado como children) + texto de ajuda ou de erro.
export function Campo({ rotulo, ajuda, erro, children }: PropsDoCampo) {
  return (
    <label className="flex flex-1 flex-col gap-1.5">
      <span className="text-xs font-medium text-rotulo">{rotulo}</span>
      {children}
      {(erro || ajuda) && <span className={`text-[11px] ${erro ? 'text-erro-texto' : 'text-texto-sec'}`}>{erro ?? ajuda}</span>}
    </label>
  )
}

export const CLASSES_DA_ENTRADA =
  'w-full rounded-lg border border-borda bg-campo px-3 py-2.5 text-[13px] outline-none focus:border-primaria disabled:cursor-not-allowed disabled:text-texto-sec'

// Campo protegido: mostra só a versão mascarada de uma credencial, com um
// cadeado. Não é um <input>: não há nada para digitar nem para copiar.
export function CampoProtegido({ rotulo, valorMascarado, ajuda }: { rotulo: string; valorMascarado: string; ajuda: string }) {
  return (
    <div className="flex flex-1 flex-col gap-1.5">
      <span className="text-xs font-medium text-rotulo">{rotulo}</span>
      <span className="flex items-center gap-2 rounded-lg border border-borda bg-[#0f1726] px-3 py-2.5 text-[13px] text-texto-sec">
        <Lock size={14} aria-hidden />
        <span aria-label={`${rotulo} protegido`}>{valorMascarado}</span>
      </span>
      <span className="text-[11px] text-texto-sec">{ajuda}</span>
    </div>
  )
}

// ---------- Interruptor ----------

type PropsDoInterruptor = { ligado: boolean; aoMudar?: (ligado: boolean) => void; rotulo: string; bloqueado?: boolean }

// Botão de liga/desliga. role="switch" diz aos leitores de tela que é um
// interruptor, e aria-checked diz se está ligado.
export function Interruptor({ ligado, aoMudar, rotulo, bloqueado = false }: PropsDoInterruptor) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligado}
      aria-label={rotulo}
      disabled={bloqueado}
      onClick={() => aoMudar?.(!ligado)}
      className={`relative h-5.5 w-10 shrink-0 rounded-full transition-colors ${ligado ? 'bg-primaria' : 'bg-[#2b3d59]'} ${bloqueado ? 'cursor-not-allowed opacity-60' : ''}`}
    >
      <span
        className={`absolute top-0.75 size-4 rounded-full transition-all ${ligado ? 'left-5.25 bg-white' : 'left-0.75 bg-texto-sec'}`}
        aria-hidden
      />
    </button>
  )
}

type PropsDaPreferencia = { titulo: string; descricao: string; ligado: boolean; aoMudar: (ligado: boolean) => void }

export function PreferenciaComInterruptor({ titulo, descricao, ligado, aoMudar }: PropsDaPreferencia) {
  return (
    <div className="flex items-center gap-4 border-b border-borda py-3 last:border-b-0">
      <div className="flex flex-1 flex-col gap-0.5">
        <span className="text-[13px] font-medium">{titulo}</span>
        <span className="text-[11px] text-texto-sec">{descricao}</span>
      </div>
      <Interruptor ligado={ligado} aoMudar={aoMudar} rotulo={titulo} />
    </div>
  )
}

// ---------- Mensagens e botões ----------

const ESTILOS_DA_MENSAGEM = {
  atencao: { caixa: 'border-[#6b5428] bg-[#2b2416]', titulo: 'text-atencao-texto' },
  sucesso: { caixa: 'border-[#1f5a4a] bg-[#12302b]', titulo: 'text-sucesso-texto' },
  info: { caixa: 'border-[#24406b] bg-[#152440]', titulo: 'text-texto' },
}

type PropsDaMensagem = { tipo: keyof typeof ESTILOS_DA_MENSAGEM; Icone: LucideIcon; titulo: string; children: ReactNode }

export function Mensagem({ tipo, Icone, titulo, children }: PropsDaMensagem) {
  const estilo = ESTILOS_DA_MENSAGEM[tipo]
  return (
    <div className={`flex gap-3 rounded-[10px] border p-3.5 ${estilo.caixa}`}>
      <Icone size={16} className={`mt-0.5 shrink-0 ${estilo.titulo}`} aria-hidden />
      <div className="flex flex-col gap-1">
        <span className={`text-[13px] font-semibold ${estilo.titulo}`}>{titulo}</span>
        <span className="text-xs text-rotulo">{children}</span>
      </div>
    </div>
  )
}

type PropsDoBotao = { texto: string; dica: string; tipo?: 'principal' | 'secundario' | 'perigo' }

const ESTILOS_DO_BOTAO = {
  principal: 'bg-primaria text-white',
  secundario: 'border border-borda-destaque bg-[#1d293b]',
  perigo: 'border border-[#5b2a35] bg-[#1d293b] text-erro-texto',
}

// Botão que ainda não funciona: mostra a dica (title) de quando chega.
export function BotaoEmBreve({ texto, dica, tipo = 'secundario' }: PropsDoBotao) {
  return (
    <button
      type="button"
      disabled
      title={dica}
      className={`cursor-not-allowed rounded-md px-3.5 py-2.25 text-xs font-semibold opacity-80 ${ESTILOS_DO_BOTAO[tipo]}`}
    >
      {texto}
    </button>
  )
}

// Botões lado a lado em que só um fica ativo (intervalo, tema...).
type PropsDasOpcoes = { rotulo: string; opcoes: string[]; valor: string; aoEscolher: (opcao: string) => void }

export function OpcoesSegmentadas({ rotulo, opcoes, valor, aoEscolher }: PropsDasOpcoes) {
  return (
    <div className="flex w-fit gap-1 rounded-lg border border-borda bg-campo p-1" role="group" aria-label={rotulo}>
      {opcoes.map((opcao) => {
        const ativo = opcao === valor
        return (
          <button
            key={opcao}
            type="button"
            aria-pressed={ativo}
            onClick={() => aoEscolher(opcao)}
            className={`rounded-md px-3.5 py-1.5 text-xs ${ativo ? 'bg-[#2b3d59] font-semibold' : 'font-medium text-texto-sec hover:text-texto'}`}
          >
            {opcao}
          </button>
        )
      })}
    </div>
  )
}
