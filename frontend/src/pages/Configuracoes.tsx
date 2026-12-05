import { Info, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'

import AvisoDadosFicticios from '../components/AvisoDadosFicticios'
import CabecalhoDaPagina from '../components/CabecalhoDaPagina'
import { Mensagem } from '../components/configuracoes/Pecas'
import { SecaoAprovacao, SecaoConta, SecaoMonitoramento, SecaoShopee, SecaoTelegram } from '../components/configuracoes/Secoes'
import { type Configuracoes as Config, configuracoesIniciais } from '../dados/ficticios'

// As abas da página. "id" vai na URL (/configuracoes?secao=telegram), assim
// dá para abrir direto numa aba e o botão "voltar" do navegador funciona.
const SECOES = [
  { id: 'shopee', nome: 'Integração com Shopee', conectado: true },
  { id: 'telegram', nome: 'Integração com Telegram', conectado: true },
  { id: 'monitoramento', nome: 'Monitoramento de ofertas' },
  { id: 'aprovacao', nome: 'Aprovação de produtos' },
  { id: 'conta', nome: 'Conta e sistema' },
] as const

// Em qual aba fica cada valor (para dizer onde estão as alterações não salvas).
const SECAO_DE_CADA_CAMPO: Record<keyof Config, string> = {
  canal: 'Integração com Telegram',
  intervaloDeBusca: 'Monitoramento de ofertas',
  descontoMinimo: 'Monitoramento de ofertas',
  precoMaximo: 'Monitoramento de ofertas',
  avaliacaoMinima: 'Monitoramento de ofertas',
  categorias: 'Monitoramento de ofertas',
  ignorarRepetidos: 'Monitoramento de ofertas',
  ordenarPorDesconto: 'Aprovação de produtos',
  exigirMotivo: 'Aprovação de produtos',
  destacarExpirando: 'Aprovação de produtos',
  mostrarPrevia: 'Aprovação de produtos',
  avisarNovasOfertas: 'Aprovação de produtos',
  avisarFalhas: 'Aprovação de produtos',
  avisarFilaCheia: 'Aprovação de produtos',
  resumoDiario: 'Aprovação de produtos',
  tema: 'Conta e sistema',
  encerrarPorInatividade: 'Conta e sistema',
}

// Compara dois valores. Listas (categorias) são comparadas pelo conteúdo,
// sem importar a ordem.
function iguais(a: unknown, b: unknown): boolean {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((item) => b.includes(item))
  return a === b
}

// Página de configurações: navegação à esquerda e a aba escolhida à direita.
function Configuracoes() {
  const [parametros, setParametros] = useSearchParams()
  const secaoNaUrl = parametros.get('secao')
  const secao = SECOES.find((s) => s.id === secaoNaUrl)?.id ?? 'shopee'

  // Os valores na tela. Começam iguais aos "salvos" (configuracoesIniciais).
  const [config, setConfig] = useState<Config>(configuracoesIniciais)

  function mudar<K extends keyof Config>(chave: K, valor: Config[K]) {
    setConfig({ ...config, [chave]: valor })
  }

  // Quais campos estão diferentes do que foi "salvo".
  const alterados = (Object.keys(config) as (keyof Config)[]).filter((chave) => !iguais(config[chave], configuracoesIniciais[chave]))
  const secoesAlteradas = [...new Set(alterados.map((chave) => SECAO_DE_CADA_CAMPO[chave]))]

  return (
    <>
      <CabecalhoDaPagina
        titulo="Configurações"
        descricao="Gerencie as integrações e o funcionamento do OfertaFlow. A aprovação manual de cada oferta é sempre obrigatória."
      />

      <AvisoDadosFicticios />

      <div className="flex items-start gap-6">
        <nav className="flex w-58 shrink-0 flex-col gap-4" aria-label="Seções das configurações">
          <div className="flex flex-col gap-0.5 rounded-xl border border-borda bg-cartao p-2">
            {SECOES.map((s) => {
              const ativa = s.id === secao
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setParametros({ secao: s.id })}
                  aria-current={ativa ? 'page' : undefined}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs ${ativa ? 'bg-menu-ativo font-semibold text-menu-ativo-texto' : 'font-medium text-rotulo hover:bg-cartao-interno'}`}
                >
                  <span className="flex-1">{s.nome}</span>
                  {'conectado' in s && <span className="size-1.5 rounded-full bg-sucesso" title="Conectado" />}
                </button>
              )
            })}
          </div>
          <div className="flex flex-col gap-2 rounded-[10px] bg-aviso-lateral p-3.5">
            <ShieldCheck size={18} className="text-sucesso" aria-hidden />
            <span className="text-xs font-semibold">Aprovação manual sempre ativa</span>
            <span className="text-[11px] text-texto-sec">Nenhuma configuração permite publicar ofertas sem a sua aprovação.</span>
          </div>
        </nav>

        <div className="flex min-w-0 flex-1 flex-col gap-5">
          {alterados.length > 0 && (
            <div className="flex items-center gap-4 rounded-xl border border-[#24406b] bg-[#152440] px-4.5 py-3.5" role="status">
              <div className="flex flex-1 flex-col gap-0.5">
                <span className="text-[13px] font-semibold">
                  {alterados.length === 1 ? 'Você tem 1 alteração não salva' : `Você tem ${alterados.length} alterações não salvas`}
                </span>
                <span className="text-[11px] text-[#c3d6f5]">{secoesAlteradas.join(', ')}</span>
              </div>
              <button
                type="button"
                onClick={() => setConfig(configuracoesIniciais)}
                className="rounded-md border border-borda-destaque bg-[#1d293b] px-3.5 py-2.25 text-xs font-semibold hover:bg-[#2b3d59]"
              >
                Descartar
              </button>
              {/* Salvar de verdade precisa do banco de dados (Fase 3). */}
              <button type="button" disabled title="Disponível na Fase 3" className="cursor-not-allowed rounded-md bg-primaria px-3.5 py-2.25 text-xs font-semibold text-white opacity-80">
                Salvar alterações
              </button>
            </div>
          )}

          {secao === 'shopee' && <SecaoShopee />}
          {secao === 'telegram' && <SecaoTelegram config={config} mudar={mudar} />}
          {secao === 'monitoramento' && <SecaoMonitoramento config={config} mudar={mudar} />}
          {secao === 'aprovacao' && <SecaoAprovacao config={config} mudar={mudar} />}
          {secao === 'conta' && <SecaoConta config={config} mudar={mudar} />}

          <Mensagem tipo="info" Icone={Info} titulo="Nada aqui é salvo ainda">
            Você pode mexer nos campos para ver como a tela funciona, mas os valores voltam ao recarregar a página. Salvar
            de verdade chega na Fase 3, junto com o banco de dados.
          </Mensagem>
        </div>
      </div>
    </>
  )
}

export default Configuracoes
