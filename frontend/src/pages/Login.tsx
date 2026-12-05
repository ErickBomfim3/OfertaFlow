import type { LucideIcon } from 'lucide-react'
import { ArrowRight, Check, Lock, Package, Radar, Send, ShieldCheck, TriangleAlert, UserCheck, X } from 'lucide-react'
import { type FormEvent, type ReactNode, useState } from 'react'
import { useNavigate } from 'react-router'

import { entrar, type ErroDeLogin } from '../api/auth'
import { Marca } from '../components/Layout'

// Tela de login, em duas metades (como no desenho): à esquerda a
// apresentação do OfertaFlow, à direita o formulário.
function Login() {
  return (
    <div className="flex min-h-screen">
      <Apresentacao />
      <main className="flex flex-1 items-center justify-center p-10">
        <FormularioDeLogin />
      </main>
    </div>
  )
}

// ---------- Formulário ----------

function FormularioDeLogin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [manterConectado, setManterConectado] = useState(false)
  const [erro, setErro] = useState<ErroDeLogin | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [mostrarAjudaSenha, setMostrarAjudaSenha] = useState(false)

  async function aoEnviar(evento: FormEvent) {
    // Sem isto, o navegador recarregaria a página ao enviar o formulário.
    evento.preventDefault()
    setEnviando(true)
    const resultado = await entrar(email, senha, manterConectado)
    setEnviando(false)

    if (resultado === null) {
      navigate('/', { replace: true }) // deu certo: vai para o Dashboard
    } else {
      setErro(resultado)
      setSenha('') // limpa a senha errada
    }
  }

  return (
    <form
      onSubmit={aoEnviar}
      className="flex w-110 flex-col gap-5 rounded-2xl border border-borda bg-cartao px-8 pt-8 pb-7"
    >
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-semibold">Entrar na sua conta</h1>
        <p className="text-[13px] text-texto-sec">Acesse o painel para revisar e aprovar as próximas ofertas.</p>
      </div>

      {erro && <MensagemDeErro erro={erro} />}

      <div className="flex flex-col gap-4">
        <Campo rotulo="E-mail" id="email">
          <input
            id="email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@exemplo.com"
            className={CLASSES_DA_ENTRADA}
          />
        </Campo>
        <Campo rotulo="Senha" id="senha">
          <input
            id="senha"
            type="password"
            autoComplete="current-password"
            required
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            className={`${CLASSES_DA_ENTRADA} ${erro ? 'border-erro' : ''}`}
          />
        </Campo>
      </div>

      <div className="flex items-center gap-2 text-xs">
        <label className="flex flex-1 cursor-pointer items-center gap-2 text-rotulo">
          <input
            type="checkbox"
            checked={manterConectado}
            onChange={(e) => setManterConectado(e.target.checked)}
            className="size-4 accent-primaria"
          />
          Manter conectado
        </label>
        <button
          type="button"
          onClick={() => setMostrarAjudaSenha(!mostrarAjudaSenha)}
          className="font-semibold text-link hover:underline"
        >
          Esqueceu sua senha?
        </button>
      </div>

      {mostrarAjudaSenha && (
        <p className="rounded-lg bg-campo p-3 text-xs text-texto-sec">
          Gere uma senha nova no computador do servidor, dentro de <code>backend/</code>:{' '}
          <code className="text-rotulo">python -m scripts.gerar_hash_senha</code>. Depois troque o{' '}
          <code className="text-rotulo">ADMIN_PASSWORD_HASH</code> no <code>.env</code> e reinicie o backend.
        </p>
      )}

      <button
        type="submit"
        disabled={enviando}
        className="flex items-center justify-center gap-2 rounded-lg bg-primaria px-4 py-3.25 text-sm font-semibold text-white hover:bg-primaria/90 disabled:opacity-60"
      >
        {enviando ? 'Entrando…' : 'Entrar'}
        <ArrowRight size={16} aria-hidden />
      </button>

      <p className="flex gap-2.5 border-t border-borda pt-4 text-[11px] text-texto-sec">
        <Lock size={14} className="mt-0.5 shrink-0" aria-hidden />
        Conexão protegida. Tokens e credenciais das integrações nunca são exibidos.
      </p>
    </form>
  )
}

const CLASSES_DA_ENTRADA =
  'w-full rounded-lg border border-borda bg-campo px-3 py-2.75 text-[13px] text-texto outline-none placeholder:text-apagado focus:border-primaria'

function Campo({ rotulo, id, children }: { rotulo: string; id: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.75">
      <label htmlFor={id} className="text-xs font-medium text-rotulo">
        {rotulo}
      </label>
      {children}
    </div>
  )
}

function MensagemDeErro({ erro }: { erro: ErroDeLogin }) {
  const { mensagem, tentativasRestantes } = erro
  return (
    <div role="alert" className="flex gap-2.5 rounded-[10px] border border-[#5b2a35] bg-[#2a1c25] px-3.5 py-3">
      <TriangleAlert size={16} className="mt-0.5 shrink-0 text-erro-texto" aria-hidden />
      <div className="flex flex-col gap-0.5">
        <p className="text-[13px] font-semibold text-erro-texto">Não foi possível entrar</p>
        <p className="text-xs text-rotulo">
          {mensagem}
          {/* Só avisa das tentativas quando sobram poucas (e não está bloqueado). */}
          {tentativasRestantes !== null && tentativasRestantes > 0 && tentativasRestantes <= 3 && (
            <>
              {' '}
              {tentativasRestantes === 1 ? 'Resta 1 tentativa' : `Restam ${tentativasRestantes} tentativas`} antes
              de um bloqueio temporário de 15 minutos.
            </>
          )}
        </p>
      </div>
    </div>
  )
}

// ---------- Apresentação (metade esquerda) ----------

type Beneficio = { titulo: string; descricao: string; Icone: LucideIcon; cor: string }

const BENEFICIOS: Beneficio[] = [
  { titulo: 'Busca automática de ofertas', descricao: 'Monitoramos a Shopee e reunimos os melhores descontos.', Icone: Radar, cor: 'bg-menu-ativo text-link' },
  { titulo: 'Você decide o que é publicado', descricao: 'Cada oferta passa pela sua aprovação antes de ir ao ar.', Icone: UserCheck, cor: 'bg-[#3a2f20] text-atencao' },
  { titulo: 'Publicação direta no Telegram', descricao: 'Ofertas aprovadas chegam ao seu canal em segundos.', Icone: Send, cor: 'bg-sucesso-fundo text-sucesso' },
]

function Apresentacao() {
  return (
    <aside className="relative flex w-1/2 flex-col justify-between overflow-hidden border-r border-borda bg-lateral px-16 pt-12 pb-10">
      {/* Brilho azul desfocado de fundo, só decoração. */}
      <div className="pointer-events-none absolute -top-40 -left-40 size-130 rounded-full bg-primaria/14 blur-[160px]" />

      <div className="relative">
        <Marca />
      </div>

      <div className="relative flex max-w-148 flex-col gap-4">
        <span className="flex w-fit items-center gap-1.5 rounded-md bg-sucesso-fundo px-2.5 py-1.25 text-[11px] font-semibold text-sucesso-texto">
          <ShieldCheck size={13} aria-hidden /> Aprovação manual em cada publicação
        </span>
        <h2 className="max-w-140 text-[34px] leading-tight font-semibold">
          Ofertas da Shopee no seu canal do Telegram, sempre com a sua aprovação.
        </h2>
        <p className="max-w-135 text-[15px] text-texto-sec">
          O OfertaFlow encontra as melhores ofertas, organiza tudo em uma fila de revisão e publica somente o que
          você aprovar.
        </p>

        <ul className="flex flex-col gap-4 pt-4">
          {BENEFICIOS.map(({ titulo, descricao, Icone, cor }) => (
            <li key={titulo} className="flex items-center gap-3.5">
              <span className={`flex size-9 items-center justify-center rounded-[9px] ${cor}`}>
                <Icone size={18} aria-hidden />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-[13px] font-semibold">{titulo}</span>
                <span className="text-xs text-texto-sec">{descricao}</span>
              </span>
            </li>
          ))}
        </ul>

        <PreviaDaFila />
      </div>

      <p className="relative text-[11px] text-apagado">© 2026 OfertaFlow</p>
    </aside>
  )
}

// Ilustração de como é a fila de aprovação. É um exemplo fixo, não um dado real.
function PreviaDaFila() {
  return (
    <div className="mt-2 flex w-97.5 flex-col gap-3 rounded-xl border border-borda-destaque bg-cartao p-4 shadow-2xl" aria-hidden>
      <div className="flex items-center gap-2">
        <span className="flex-1 text-[13px] font-semibold">Aprovação rápida</span>
        <span className="rounded-[5px] bg-campo px-1.5 py-0.5 text-[10px] font-medium text-texto-sec">Exemplo</span>
      </div>
      <div className="flex flex-col gap-3.5 rounded-[10px] border border-borda bg-cartao-interno p-3.5">
        <div className="flex items-center gap-3">
          <div className="flex size-19.5 items-center justify-center rounded-lg bg-campo text-texto-sec">
            <Package size={28} />
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-[13px] font-semibold">Fone Bluetooth</p>
            <p className="flex gap-2 text-[10px]">
              <span className="text-texto-sec line-through">R$ 138,31</span>
              <span className="font-semibold text-sucesso-texto">−35%</span>
            </p>
            <p className="text-[19px] font-bold">R$ 89,90</p>
            <p className="flex items-center gap-1 text-[10px] text-atencao-texto">
              <span className="size-1.5 rounded-full bg-atencao" /> Pendente
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <span className="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-primaria p-2.25 text-xs font-semibold text-white">
            <Check size={15} /> Aprovar
          </span>
          <span className="flex items-center justify-center rounded-md bg-[#1d293b] p-2.25 text-erro-texto">
            <X size={17} />
          </span>
        </div>
      </div>
    </div>
  )
}

export default Login
