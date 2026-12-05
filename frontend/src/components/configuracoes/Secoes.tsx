import { CircleCheck, Info, KeyRound, Radar, Send, ShieldCheck, ShoppingBag, TriangleAlert, UserRound } from 'lucide-react'

import { type Configuracoes, TODAS_AS_CATEGORIAS, integracoesDetalhadas } from '../../dados/ficticios'
import { formatarNumero, formatarReais } from '../../utils/formatar'
import {
  BotaoEmBreve,
  CLASSES_DA_ENTRADA,
  Campo,
  CampoProtegido,
  Interruptor,
  Mensagem,
  OpcoesSegmentadas,
  PreferenciaComInterruptor,
  SecaoDeConfiguracao,
  StatusDeConexao,
} from './Pecas'

// O conteúdo de cada aba das Configurações. Todas recebem os valores atuais
// e a função "mudar", que altera um valor só na tela (nada é salvo ainda).
export type PropsDaSecao = {
  config: Configuracoes
  mudar: <K extends keyof Configuracoes>(chave: K, valor: Configuracoes[K]) => void
}

const { shopee, telegram } = integracoesDetalhadas

// ---------- Shopee ----------

export function SecaoShopee() {
  return (
    <SecaoDeConfiguracao
      Icone={ShoppingBag}
      corDoIcone="bg-[#3a2a1c] text-[#fb923c]"
      titulo="Integração com Shopee"
      descricao="Captura de ofertas pela API de afiliados da Shopee."
      status={<StatusDeConexao status="Conectado" />}
      rodape={
        <>
          <span className="flex-1 text-[11px] text-texto-sec">{formatarNumero(shopee.ofertasEm30Dias)} ofertas capturadas nos últimos 30 dias</span>
          <BotaoEmBreve tipo="perigo" texto="Desconectar" dica="Disponível na Fase 5 (integração com a Shopee)" />
          <BotaoEmBreve texto="Atualizar credenciais" dica="Disponível na Fase 5 (integração com a Shopee)" />
          <BotaoEmBreve tipo="principal" texto="Reconectar conta" dica="Disponível na Fase 5 (integração com a Shopee)" />
        </>
      }
    >
      <div className="flex items-center gap-4 rounded-[10px] border border-borda bg-cartao-interno px-4 py-3.5">
        <div className="flex flex-1 flex-col gap-0.5">
          <span className="text-[13px] font-semibold">Conta de afiliado conectada</span>
          <span className="text-[11px] text-texto-sec">
            Perfil: {shopee.perfil} • conectada em {shopee.conectadaEm}
          </span>
        </div>
        <div className="flex flex-col items-end gap-0.5">
          <span className="text-[11px] text-texto-sec">Última sincronização</span>
          <span className="text-[13px] font-semibold">{shopee.ultimaSincronizacao}</span>
        </div>
      </div>
      <div className="flex gap-4">
        <CampoProtegido rotulo="ID do aplicativo (App ID)" valorMascarado={shopee.appIdMascarado} ajuda="Exibimos apenas os 2 primeiros e os 2 últimos dígitos." />
        <CampoProtegido rotulo="Chave secreta (Secret Key)" valorMascarado="••••••••••••••••••••••••" ajuda="Fica só no servidor. Nunca é exibida." />
      </div>
      <Mensagem tipo="atencao" Icone={TriangleAlert} titulo={`Autorização expira em ${shopee.diasParaVencer} dias`}>
        A autorização da Shopee vence em {shopee.autorizacaoVenceEm}. Reconecte a conta antes dessa data para não interromper a captura de ofertas.
      </Mensagem>
    </SecaoDeConfiguracao>
  )
}

// ---------- Telegram ----------

export function SecaoTelegram({ config, mudar }: PropsDaSecao) {
  return (
    <SecaoDeConfiguracao
      Icone={Send}
      corDoIcone="bg-menu-ativo text-link"
      titulo="Integração com Telegram"
      descricao="Bot responsável por publicar as ofertas aprovadas no seu canal."
      status={<StatusDeConexao status="Conectado" />}
      rodape={
        <>
          <span className="flex-1 text-[11px] text-texto-sec">Última publicação: {telegram.ultimaPublicacao}</span>
          <BotaoEmBreve texto="Substituir token" dica="Disponível na Fase 4 (integração com o Telegram)" />
          <BotaoEmBreve tipo="principal" texto="Testar integração" dica="Disponível na Fase 4 (integração com o Telegram)" />
        </>
      }
    >
      <div className="flex gap-4">
        <CampoProtegido rotulo="Token do bot" valorMascarado="•••••••••• : ••••••••••••••••••••••••" ajuda={`Salvo em ${telegram.tokenSalvoEm}. Por segurança, o token nunca é exibido.`} />
        <Campo rotulo="Nome do bot" ajuda="Identificado automaticamente a partir do token.">
          <input value={telegram.nomeDoBot} disabled className={CLASSES_DA_ENTRADA} />
        </Campo>
      </div>
      <div className="flex gap-4">
        <Campo rotulo="Canal de publicação" ajuda="O bot precisa ser administrador do canal.">
          <input value={config.canal} onChange={(e) => mudar('canal', e.target.value)} className={CLASSES_DA_ENTRADA} />
        </Campo>
        <Campo rotulo="ID do canal" ajuda="Preenchido automaticamente após o teste de integração.">
          <input value={telegram.idDoCanal} disabled className={CLASSES_DA_ENTRADA} />
        </Campo>
      </div>
      <Mensagem tipo="sucesso" Icone={CircleCheck} titulo="Integração testada com sucesso">
        Mensagem de teste enviada ao canal {config.canal} {telegram.ultimoTeste}. O bot tem permissão de administrador.
      </Mensagem>
    </SecaoDeConfiguracao>
  )
}

// ---------- Monitoramento ----------

const INTERVALOS = ['5 min', '15 min', '30 min', '1 hora']

export function SecaoMonitoramento({ config, mudar }: PropsDaSecao) {
  function alternarCategoria(categoria: string) {
    const marcada = config.categorias.includes(categoria)
    mudar('categorias', marcada ? config.categorias.filter((c) => c !== categoria) : [...config.categorias, categoria])
  }

  return (
    <SecaoDeConfiguracao
      Icone={Radar}
      corDoIcone="bg-sucesso-fundo text-sucesso"
      titulo="Monitoramento de ofertas"
      descricao="Defina com que frequência e quais ofertas o OfertaFlow deve buscar."
    >
      <div className="flex gap-8">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-rotulo">Intervalo de busca</span>
          <OpcoesSegmentadas rotulo="Intervalo de busca" opcoes={INTERVALOS} valor={config.intervaloDeBusca} aoEscolher={(v) => mudar('intervaloDeBusca', v)} />
          <span className="text-[11px] text-texto-sec">A busca automática chega na Fase 7.</span>
        </div>
        <div className="flex flex-1 flex-col gap-1.5">
          <span className="text-xs font-medium text-rotulo">Desconto mínimo desejado</span>
          <div className="flex items-center gap-3">
            {/* Controle deslizante: um <input type="range"> com a cor do desenho. */}
            <input
              type="range"
              min={0}
              max={80}
              value={config.descontoMinimo}
              onChange={(e) => mudar('descontoMinimo', Number(e.target.value))}
              aria-label="Desconto mínimo (controle deslizante)"
              className="flex-1 accent-primaria"
            />
            <span className="flex items-center gap-1 rounded-lg border border-borda bg-campo px-2.5 py-1.5">
              <input
                type="number"
                min={0}
                max={80}
                value={config.descontoMinimo}
                onChange={(e) => mudar('descontoMinimo', Math.min(80, Math.max(0, Number(e.target.value))))}
                aria-label="Desconto mínimo em porcentagem"
                className="w-8 bg-transparent text-right text-[13px] font-semibold outline-none"
              />
              <span className="text-[13px] text-texto-sec">%</span>
            </span>
          </div>
          <span className="text-[11px] text-texto-sec">
            Ofertas com desconto abaixo de {config.descontoMinimo}% são ignoradas (escala de 0% a 80%).
          </span>
        </div>
      </div>

      <div className="flex gap-4">
        <Campo rotulo="Preço máximo por produto (R$)" ajuda={`Ofertas acima de ${formatarReais(config.precoMaximo)} não entram na fila.`}>
          <input type="number" min={0} step={10} value={config.precoMaximo} onChange={(e) => mudar('precoMaximo', Number(e.target.value))} className={CLASSES_DA_ENTRADA} />
        </Campo>
        <Campo rotulo="Avaliação mínima do vendedor (de 0 a 5)" ajuda="Evita vendedores com histórico ruim.">
          <input type="number" min={0} max={5} step={0.1} value={config.avaliacaoMinima} onChange={(e) => mudar('avaliacaoMinima', Number(e.target.value))} className={CLASSES_DA_ENTRADA} />
        </Campo>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <span className="text-xs font-medium text-rotulo">Categorias monitoradas</span>
          <span className="text-[11px] text-texto-sec">
            {config.categorias.length} de {TODAS_AS_CATEGORIAS.length} selecionadas
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {TODAS_AS_CATEGORIAS.map((categoria) => {
            const marcada = config.categorias.includes(categoria)
            return (
              <button
                key={categoria}
                type="button"
                aria-pressed={marcada}
                onClick={() => alternarCategoria(categoria)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium ${marcada ? 'border-[#2b4a7a] bg-menu-ativo text-menu-ativo-texto' : 'border-borda bg-campo text-texto-sec hover:text-texto'}`}
              >
                {categoria}
              </button>
            )
          })}
        </div>
      </div>

      <PreferenciaComInterruptor
        titulo="Ignorar produtos já publicados nos últimos 30 dias"
        descricao="Evita repetir a mesma oferta no canal."
        ligado={config.ignorarRepetidos}
        aoMudar={(v) => mudar('ignorarRepetidos', v)}
      />
    </SecaoDeConfiguracao>
  )
}

// ---------- Aprovação ----------

export function SecaoAprovacao({ config, mudar }: PropsDaSecao) {
  return (
    <SecaoDeConfiguracao
      Icone={ShieldCheck}
      corDoIcone="bg-[#3a2f20] text-atencao"
      titulo="Aprovação de produtos"
      descricao="Preferências de revisão e notificações internas."
    >
      {/* Regra principal do projeto: este interruptor fica sempre ligado e
          bloqueado. Não existe estado no código que o desligue. */}
      <div className="flex items-center gap-3.5 rounded-[10px] border border-[#24406b] bg-cartao-interno p-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-sucesso-fundo text-sucesso">
          <ShieldCheck size={18} aria-hidden />
        </span>
        <div className="flex flex-1 flex-col gap-1">
          <span className="flex items-center gap-2 text-sm font-semibold">
            Aprovação manual obrigatória
            <span className="rounded-[5px] bg-menu-ativo px-1.5 py-0.5 text-[10px] font-semibold text-menu-ativo-texto">Sempre ativa</span>
          </span>
          <span className="text-xs text-texto-sec">
            Toda oferta precisa da sua aprovação antes de ser publicada no Telegram. Esta opção não pode ser desativada.
          </span>
        </div>
        <Interruptor ligado bloqueado rotulo="Aprovação manual obrigatória (sempre ativa)" />
      </div>

      <div className="flex flex-col">
        <h3 className="text-[13px] font-semibold">Preferências de revisão</h3>
        <PreferenciaComInterruptor titulo="Ordenar a fila por maior desconto" descricao="Mostra primeiro as ofertas com mais desconto em Produtos pendentes." ligado={config.ordenarPorDesconto} aoMudar={(v) => mudar('ordenarPorDesconto', v)} />
        <PreferenciaComInterruptor titulo="Exigir motivo ao recusar" descricao="Ajuda a entender quais ofertas não funcionam para o seu canal." ligado={config.exigirMotivo} aoMudar={(v) => mudar('exigirMotivo', v)} />
        <PreferenciaComInterruptor titulo="Destacar ofertas prestes a expirar" descricao="Sinaliza ofertas que terminam em menos de 2 horas." ligado={config.destacarExpirando} aoMudar={(v) => mudar('destacarExpirando', v)} />
        <PreferenciaComInterruptor titulo="Mostrar prévia da mensagem antes de aprovar" descricao="Exibe o texto que será enviado ao Telegram junto com o botão Aprovar." ligado={config.mostrarPrevia} aoMudar={(v) => mudar('mostrarPrevia', v)} />
      </div>

      <div className="flex flex-col">
        <h3 className="text-[13px] font-semibold">Notificações internas</h3>
        <PreferenciaComInterruptor titulo="Novas ofertas na fila" descricao="Avisa no sino de notificações quando chegam novas ofertas pendentes." ligado={config.avisarNovasOfertas} aoMudar={(v) => mudar('avisarNovasOfertas', v)} />
        <PreferenciaComInterruptor titulo="Falhas de publicação" descricao="Alerta imediatamente quando um envio ao Telegram falha." ligado={config.avisarFalhas} aoMudar={(v) => mudar('avisarFalhas', v)} />
        <PreferenciaComInterruptor titulo="Fila acima do limite" descricao="Alerta quando houver mais de 30 ofertas aguardando aprovação." ligado={config.avisarFilaCheia} aoMudar={(v) => mudar('avisarFilaCheia', v)} />
        <PreferenciaComInterruptor titulo="Resumo diário da fila" descricao="Mostra às 09:00 um resumo das ofertas aguardando aprovação." ligado={config.resumoDiario} aoMudar={(v) => mudar('resumoDiario', v)} />
      </div>
    </SecaoDeConfiguracao>
  )
}

// ---------- Conta e sistema ----------

export function SecaoConta({ config, mudar }: PropsDaSecao) {
  return (
    <SecaoDeConfiguracao
      Icone={UserRound}
      corDoIcone="bg-[#1d293b] text-rotulo"
      titulo="Conta e sistema"
      descricao="Dados do usuário, segurança da conta e preferências gerais."
      rodape={
        <>
          <span className="flex-1 text-[11px] text-texto-sec">O painel tem um único usuário: o administrador.</span>
          <BotaoEmBreve tipo="perigo" texto="Sair de todos os dispositivos" dica="Por enquanto: troque o SESSION_SECRET no .env e reinicie o backend" />
        </>
      }
    >
      <div className="flex items-center gap-3.5">
        <span className="flex size-12 items-center justify-center rounded-full bg-menu-ativo text-link">
          <UserRound size={22} aria-hidden />
        </span>
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold">Administrador</span>
          <span className="text-[11px] text-texto-sec">Administrador • conta principal</span>
        </div>
      </div>

      {/* O e-mail e a senha do login ficam no .env do servidor (ADMIN_EMAIL e
          ADMIN_PASSWORD_HASH). Trocar pela tela exigiria guardar no banco,
          o que chega numa fase futura. Então aqui explicamos como trocar. */}
      <Mensagem tipo="info" Icone={KeyRound} titulo="E-mail e senha ficam no servidor">
        O e-mail de login é o ADMIN_EMAIL do arquivo .env. Para trocar a senha, gere um novo hash com
        <code className="mx-1 rounded bg-campo px-1 py-0.5 text-[11px]">python scripts/gerar_hash_senha.py</code>
        e coloque em ADMIN_PASSWORD_HASH (veja docs/COMO_RODAR.md).
      </Mensagem>

      <div className="flex flex-col gap-3">
        <h3 className="text-[13px] font-semibold">Preferências gerais</h3>
        <div className="flex gap-4">
          <Campo rotulo="Idioma">
            <input value="Português (Brasil)" disabled className={CLASSES_DA_ENTRADA} />
          </Campo>
          <Campo rotulo="Fuso horário">
            <input value="(GMT-03:00) Brasília" disabled className={CLASSES_DA_ENTRADA} />
          </Campo>
          <Campo rotulo="Formato de data">
            <input value="DD/MM/AAAA" disabled className={CLASSES_DA_ENTRADA} />
          </Campo>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-rotulo">Tema da interface</span>
          <OpcoesSegmentadas rotulo="Tema da interface" opcoes={['Escuro', 'Claro', 'Automático']} valor={config.tema} aoEscolher={(v) => mudar('tema', v)} />
        </div>
        <PreferenciaComInterruptor
          titulo="Encerrar sessão após 30 minutos de inatividade"
          descricao="Protege a conta quando o OfertaFlow fica aberto sem uso."
          ligado={config.encerrarPorInatividade}
          aoMudar={(v) => mudar('encerrarPorInatividade', v)}
        />
      </div>

      <p className="flex items-center gap-2 text-[11px] text-apagado">
        <Info size={13} aria-hidden /> Idioma, fuso e formato de data são fixos por enquanto.
      </p>
    </SecaoDeConfiguracao>
  )
}
