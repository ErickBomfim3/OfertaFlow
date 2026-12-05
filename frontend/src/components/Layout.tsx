import type { LucideIcon } from 'lucide-react'
import {
  ChartNoAxesColumn,
  Check,
  CircleX,
  Clock,
  LayoutDashboard,
  LogOut,
  Send,
  Settings,
  UserRound,
  Zap,
} from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router'

import { sair } from '../api/auth'

// Itens do menu lateral: endereço, texto e ícone de cada página.
type ItemDoMenu = { para: string; texto: string; Icone: LucideIcon }

const MENU: ItemDoMenu[] = [
  { para: '/', texto: 'Dashboard', Icone: LayoutDashboard },
  { para: '/pendentes', texto: 'Produtos pendentes', Icone: Clock },
  { para: '/enviados', texto: 'Enviados', Icone: Send },
  { para: '/recusados', texto: 'Recusados', Icone: CircleX },
  { para: '/estatisticas', texto: 'Estatísticas', Icone: ChartNoAxesColumn },
  { para: '/configuracoes', texto: 'Configurações', Icone: Settings },
]

// Estrutura comum a todas as páginas do painel: barra lateral fixa à
// esquerda e, à direita, o conteúdo da página atual (o <Outlet />).
function Layout() {
  const navigate = useNavigate()

  async function aoSair() {
    await sair()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-58 shrink-0 flex-col gap-7.5 bg-lateral px-4 pt-8 pb-6">
        <Marca />

        <nav className="flex flex-1 flex-col gap-1.5" aria-label="Menu principal">
          <p className="text-[10px] font-semibold tracking-wide text-texto-sec uppercase">
            Área de trabalho
          </p>
          {MENU.map(({ para, texto, Icone }) => (
            <NavLink
              key={para}
              to={para}
              // "end" faz o "/" só ficar ativo no Dashboard, e não em toda página.
              end={para === '/'}
              className={({ isActive }) =>
                'flex items-center gap-2.5 rounded-lg p-3 text-[13px] transition-colors ' +
                (isActive
                  ? 'bg-menu-ativo font-semibold text-menu-ativo-texto'
                  : 'font-medium text-texto-sec hover:bg-cartao hover:text-texto')
              }
            >
              <Icone size={19} aria-hidden />
              {texto}
            </NavLink>
          ))}
        </nav>

        <div className="flex flex-col gap-2 rounded-[10px] bg-aviso-lateral p-3.5">
          <Check size={20} className="text-sucesso" aria-hidden />
          <p className="text-xs font-semibold">Você está no controle</p>
          <p className="text-[11px] text-texto-sec">
            Ofertas só são publicadas
            <br />
            após a sua aprovação.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-full bg-cartao text-texto-sec">
            <UserRound size={18} aria-hidden />
          </div>
          <div className="flex-1">
            <p className="text-xs font-semibold">Administrador</p>
            <p className="text-[11px] text-texto-sec">Conta principal</p>
          </div>
          <button
            type="button"
            onClick={aoSair}
            title="Sair"
            aria-label="Sair do painel"
            className="rounded-md p-1.5 text-texto-sec hover:bg-cartao hover:text-texto"
          >
            <LogOut size={16} aria-hidden />
          </button>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col gap-5 px-8 py-7">
        <Outlet />
      </main>
    </div>
  )
}

// Logotipo: o raio num quadrado azul e o nome do produto.
export function Marca() {
  return (
    <div className="flex items-center gap-2.5 pl-2">
      <div className="flex size-9 items-center justify-center rounded-[10px] bg-primaria">
        <Zap size={20} className="text-white" aria-hidden />
      </div>
      <span className="text-[22px] font-bold">OfertaFlow</span>
    </div>
  )
}

export default Layout
