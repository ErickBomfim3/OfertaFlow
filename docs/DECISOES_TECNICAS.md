# Decisões técnicas

Registro das decisões importantes do projeto: o que foi decidido, quando e por quê. Serve para lembrar, no futuro, o motivo de cada escolha.

---

## 2026-12-03: Revisão da ordem do roadmap (requisitos v1.1)

**Decisão:** o roadmap passou a ser:

1. Fundação
2. Interface do painel **e login**
3. Banco e regras de negócio
4. **Telegram** (publicação real de produto cadastrado ou colado manualmente, mensagem por template fixo, sem IA)
5. **Integração Shopee**
6. Processamento (filtros, duplicatas, qualidade e, só no fim, IA como melhoria opcional das mensagens)
7. Automação
8. Testes e implantação

**Antes:** 1 Fundação · 2 Interface · 3 Banco e regras · 4 Shopee · 5 Processamento/IA · 6 Telegram · 7 Automação · 8 Testes e implantação.

**Por quê:**

- **Login ganhou uma fase.** O documento exige painel privado com autenticação, mas nenhuma fase previa construí-la. Fazer junto com a interface evita deixar o painel aberto "para depois".
- **Telegram antes da Shopee.** A integração com a Shopee depende de aprovação do programa de afiliados, que não controlamos e pode demorar. O Telegram depende só de criar um bot. Com ele pronto, o sistema já tem valor real: cadastrar uma oferta à mão, aprovar no painel e publicar no canal.
- **Pedir o acesso à API da Shopee já na Fase 1.** É o maior risco do projeto. Pedindo cedo, a espera acontece em paralelo com as outras fases.
- **IA por último e opcional.** O requisito 6.4 diz que o sistema não pode depender de IA. Um template fixo resolve as mensagens primeiro; a IA entra depois como melhoria.

**Impacto:** nenhuma regra de negócio mudou. Só a ordem das fases (seção 14 do `REQUISITOS_DO_SISTEMA.md`, agora versão 1.1) e o roadmap do `README.md`.

---

## 2026-12-03: Decisões da Fase 1 (Fundação)

**Versões fixas nas dependências.** O `requirements.txt` usa `==` e o frontend tem `package-lock.json`.
Assim o projeto instala as mesmas versões em qualquer computador e não quebra sozinho quando sai uma versão nova.

**Configurações com pydantic-settings e `SecretStr`.** Os valores vêm do `.env` (fora do Git). Tokens e
senhas usam `SecretStr`, que aparece como `**********` se for impresso, para não vazar em logs.

**Banco SQLite com caminho completo.** O padrão `./central_de_ofertas.db` criaria arquivos diferentes
dependendo da pasta de onde o servidor é rodado. O padrão agora é sempre `backend/central_de_ofertas.db`.

**`httpx2` nos testes.** O Starlette (base do FastAPI) declara `httpx` obsoleto para o `TestClient` e pede
`httpx2`. Conferimos que o pacote é oficial: mantido pela Pydantic, código em `github.com/pydantic/httpx2`.

**Frontend gerado com Vite e Tailwind 4 pelo plugin do Vite.** É o caminho recomendado hoje pelas duas
ferramentas e exige pouca configuração (uma linha no CSS e um plugin).

**Micro-etapas com um PR cada.** A Fase 1 foi dividida em 7 etapas pequenas para dar tempo de entender
cada mudança. As etapas 1.4 a 1.6 foram juntas num PR a pedido do Erick, com um commit por etapa.

---

## 2026-12-04: Decisões da Fase 2 (Interface e login)

**Ordem das etapas.** As telas esperam os desenhos do Erick. Por isso, primeiro entram as partes que não
dependem do visual: as rotas do frontend e o login no backend.

**React Router (`react-router` 8.5.3) no modo "declarativo".** É a biblioteca de rotas mais usada com React,
mantida pela equipe do Remix (`github.com/remix-run/react-router`). Usamos o modo mais simples
(`<BrowserRouter>`, `<Routes>` e `<Route>`): uma lista de "endereço → página", sem carregamento de dados
pelo roteador, que não precisamos agora. Versão fixa com `--save-exact`.

**Login de um usuário só, sem tabela de usuários.** O painel tem um único dono. Basta guardar no `.env` o
hash da senha (`ADMIN_PASSWORD_HASH`). Se um dia houver vários usuários (SaaS), aí sim entra uma tabela.

**Argon2 para o hash da senha (`argon2-cffi` 25.1.0).** É o algoritmo recomendado hoje pela OWASP para
senhas: lento de propósito e com "sal" aleatório, o que dificulta adivinhar a senha por tentativa e erro.
Pacote oficial, mantido por Hynek Schlawack (`github.com/hynek/argon2-cffi`). Usamos os parâmetros padrão da
biblioteca. A senha mínima tem 12 caracteres.

**Hash vazio ou inválido nunca libera o acesso.** Se o `.env` não tiver `ADMIN_PASSWORD_HASH`, ninguém entra.
Preferimos o painel trancado por engano a aberto por engano.

**Sessão em cookie assinado (`SessionMiddleware` do Starlette + `itsdangerous` 2.2.0), não JWT no navegador.**
Depois do login, o backend manda um cookie `sessao_painel` assinado com o `SESSION_SECRET`. O cookie é
`HttpOnly` (o JavaScript da página não consegue ler, então um script malicioso não o rouba) e `SameSite=Lax`
(o navegador não o envia em pedidos que outros sites disparam). Guardar um token no `localStorage` deixaria
o token ao alcance de qualquer script da página. O `itsdangerous` é oficial, do projeto Pallets (o mesmo do
Flask), código em `github.com/pallets/itsdangerous`, e é o que o próprio Starlette usa para assinar.
O cookie é assinado, não criptografado: dá para ler o conteúdo (`{"logado": true}`), mas não para alterá-lo.
Por isso nunca guardamos nada secreto na sessão.

**Limitações aceitas da sessão em cookie.** Sair apaga o cookie do navegador, mas uma cópia roubada antes
continuaria valendo até expirar (12 horas por padrão, `SESSION_MAX_AGE_HORAS`). Trocar o `SESSION_SECRET`
derruba todas as sessões de uma vez. Para um painel de um usuário, é um bom equilíbrio entre segurança e
simplicidade.

**Sem `SESSION_SECRET`, chave aleatória temporária.** O servidor sobe mesmo assim, avisa no log e gera uma
chave a cada início (quem estiver logado sai quando o servidor reinicia). Nunca usamos chave vazia ou fixa
no código.

**Limite de 5 senhas erradas a cada 15 minutos, por IP.** Depois disso, o login responde 429 ("muitas
tentativas") até a janela passar, mesmo com a senha certa. A contagem fica na memória do servidor e zera
ao reiniciar. Contar por IP evita que um estranho bloqueie o seu acesso errando a senha de outro lugar.

**`cookie_somente_https` desligado por padrão.** No computador local o painel usa `http://`. Em produção,
com HTTPS (Fase 8), ligamos `COOKIE_SOMENTE_HTTPS=true` para o cookie nunca trafegar sem criptografia.

**Proteção das rotas com a dependência `exigir_login`.** Toda rota administrativa recebe
`Depends(exigir_login)`, que responde 401 ("Faça login para continuar.") sem sessão válida. Um teste
"rede de segurança" pega todas as rotas `/api` da documentação automática (OpenAPI), chama cada uma sem
login e falha se alguma não responder 401. Assim, esquecer a proteção numa rota nova quebra os testes
em vez de deixar o painel aberto. Só `/api/auth/login`, `/logout`, `/me` e `/health` ficam públicas.

**Telas seguem o desenho do Erick no Figma.** O arquivo tem 25 quadros (todas as páginas, login e componentes).
As cores, a fonte e as medidas vêm de lá. As cores viraram "tokens" do Tailwind em `frontend/src/index.css`
(`bg-cartao`, `text-texto-sec` etc.), para trocar num lugar só se o desenho mudar. O desenho usa o nome
**OfertaFlow** para o produto; o painel segue esse nome (o repositório continua `central-de-ofertas`).

**Ícones `lucide-react` 1.76.0 e fonte `@fontsource-variable/inter` 5.3.0.** São os que o desenho usa (Lucide e Inter).
Ambos oficiais: `github.com/lucide-icons/lucide` e `github.com/fontsource/font-files`. A fonte fica dentro do
projeto (Fontsource) em vez de vir do Google Fonts, para o painel não depender de um site externo. Escolhemos uma
versão do Lucide com algumas semanas de publicada, não a do dia, por segurança.

**Layout com rota "pai".** O `<Layout />` (barra lateral + `<Outlet />`) envolve todas as páginas do painel no
`App.tsx`. A rota `/login` fica de fora, porque a tela de login não tem barra lateral.

**Dados fictícios num arquivo só, com aviso na tela.** Até a Fase 3, as telas usam `frontend/src/dados/ficticios.ts`,
com os produtos e números do próprio desenho. Toda página que usa esse arquivo mostra a faixa "Dados fictícios"
(`AvisoDadosFicticios`). Assim a regra "nunca inventar preços ou números" continua valendo: o exemplo está
claramente marcado e fica num lugar só, fácil de apagar quando os dados reais chegarem.

**Formatação brasileira com `Intl`.** Preços e números usam `Intl.NumberFormat('pt-BR')`, que já vem no navegador
(R$ 89,90 e 1.284). Sem biblioteca nova.

**Gráfico do Dashboard em SVG, sem biblioteca.** São duas linhas e uma área, desenhadas com `<polyline>` e
`<polygon>`. Uma biblioteca de gráficos seria uma dependência grande para pouco uso agora. Se as Estatísticas
precisarem de gráficos mais complexos, reavaliamos.

**Botões de aprovar e recusar desativados até a Fase 3.** Eles aparecem como no desenho, mas com `disabled` e a
dica "Disponível na Fase 3", para ninguém achar que uma oferta foi aprovada de verdade.

**Proxy `/api` do Vite.** No desenvolvimento, o Vite (porta 5173) repassa `/api` para o FastAPI (porta 8000). Para o
navegador, é tudo o mesmo site, então o cookie de login funciona sem configurar CORS.

**`RotaProtegida` no frontend.** Antes de mostrar o painel, o frontend pergunta ao backend (`/api/auth/me`) se há
login; sem login, manda para `/login`. Isso é só conforto: a proteção real é o backend recusar as rotas `/api` sem
sessão (`exigir_login`).

**Partes do desenho de login deixadas de fora:** os links "Termos de uso", "Privacidade" e "Fale com o suporte"
(ainda não existem essas páginas) e o e-mail de exemplo no campo. "Esqueceu sua senha?" mostra como gerar uma senha
nova com o script, já que só existe um usuário e não há envio de e-mail.

**Pendentes: busca, filtro e ordenação calculados na tela.** A lista visível é recalculada a cada mudança
(`filter` + `sort`) a partir dos dados, sem guardar cópia filtrada. Com dados reais (Fase 3), a busca e a paginação
devem ir para o backend, porque a fila pode ficar grande. A paginação do desenho fica para essa hora.
A seleção em lote já funciona; os botões de aprovar e recusar seguem desativados até a Fase 3.

**Enviados: falhas aparecem, mas não contam como enviadas.** O desenho mostra na mesma lista os envios publicados
e os que falharam, cada um com seu status ("Publicado" ou "Falha no envio"). Seguimos isso, mas só "Publicado"
(confirmado pelo Telegram, com número da mensagem) entra no total de enviados. A falha mostra o motivo, o código e
em qual tentativa está, para o dono saber o que corrigir.

**Detalhes do envio num painel lateral.** O botão "Detalhes" abre um painel por cima da página, que fecha no X, no
Esc ou clicando fora. Não é uma página nova: é um estado (`aberto`) da página de enviados.

**Links e ações de exemplo desativados.** Os links da Shopee e do Telegram nos dados fictícios aparecem só como
texto, para não levarem a um produto ou canal de verdade. "Ver publicação no canal", "Abrir na Shopee" e "Tentar
publicar novamente" ficam desativados até existirem publicações e ofertas reais. "Copiar mensagem" já funciona.

**"Agora" fixo nos dados fictícios.** O filtro de período (Hoje, 7, 30, 90 dias) compara as datas com
`agoraFicticio` em vez do relógio do computador, senão os exemplos sumiriam do filtro "Hoje" no dia seguinte.
Com dados reais, o filtro passa a usar a data de verdade (e provavelmente vai para o backend).

**Recusados: nada é apagado, e reavaliar não publica.** A página mostra o histórico de recusas com o motivo e a
observação. O botão "Reavaliar produto" vai devolver o produto para os pendentes (Fase 3), onde ele só é publicado
com uma nova aprovação manual. Por enquanto ele fica desativado, junto com "Abrir na Shopee".

**Peças repetidas viraram componentes.** Enviados e Recusados têm a mesma barra de filtros e o mesmo painel lateral.
Em vez de copiar o código, ele foi para `components/Filtros.tsx` (busca, grupo de botões e seletor),
`components/PainelLateral.tsx` (painel, caixa de preço, linha de informação e botão desativado),
`components/BotaoDetalhes.tsx` e `utils/periodo.ts` (filtro Hoje/7/30/90 dias). Cada página monta só o que é dela.

**Estatísticas com gráficos em SVG próprios, ainda sem biblioteca.** Linhas, barras agrupadas, rosca e mapa de calor
ficam em `components/graficos/`, cada um num arquivo curto e comentado. Avaliamos uma biblioteca de gráficos, mas os
quatro tipos do desenho são simples de desenhar e uma biblioteca traria muito código (e uma dependência) para pouco
uso. Se aparecerem gráficos interativos (zoom, dica ao passar o mouse em tudo), reavaliamos.

**Porcentagens calculadas, não digitadas.** Taxa de aprovação, taxa de sucesso, fatias da rosca, "dia com mais
publicações", "faixa mais forte" e "pico" saem de contas sobre os números brutos. Os resultados batem com o desenho
(78,9%, 99,7%, Quinta-feira, 18h às 20h...), e as contas continuam certas quando os dados forem reais.

**Taxa de sucesso só conta tentativas concluídas.** Publicadas ÷ (publicadas + falhas). O que ainda espera envio fica
fora da conta, como o desenho indica.

**Só o período "Últimos 30 dias" funciona por enquanto.** Os dados de exemplo cobrem só esse período; os outros
botões ficam desativados até a Fase 3.

**Configurações: credenciais nunca chegam ao navegador.** Os campos de App ID, Secret Key e token do bot são
"protegidos": mostram só uma versão mascarada (com cadeado) e não são `<input>`. Quando a integração for real, o
backend vai mandar apenas a versão mascarada; o valor inteiro fica no servidor.

**Aprovação manual com interruptor travado.** Na aba Aprovação, o interruptor "Aprovação manual obrigatória" está
sempre ligado e desativado, e não existe nenhum valor de configuração que o desligue (regra 1 do projeto).

**Mexer, mas não salvar (ainda).** Os campos e interruptores funcionam na tela e mostram o aviso "Você tem N
alterações não salvas", com "Descartar" funcionando. "Salvar alterações" e os botões das integrações ficam
desativados até as fases que trazem o banco (3), o Telegram (4) e a Shopee (5).

**Conta: e-mail e senha continuam no `.env`.** O desenho tem um formulário de troca de senha, mas hoje o login usa
`ADMIN_EMAIL` e `ADMIN_PASSWORD_HASH` do `.env`. Em vez de um formulário que não funciona, a aba explica como
trocar a senha com o script. O nome do desenho (um nome de pessoa de exemplo) virou "Administrador".

**Aba escolhida na URL.** `/configuracoes?secao=telegram` abre direto na aba do Telegram, e o "voltar" do navegador
volta para a aba anterior (`useSearchParams` do React Router).

**Fim da Fase 2: o que ficou para depois.** Todas as telas do desenho existem, com dados fictícios marcados. Ficaram
para as próximas fases: paginação das listas (Fase 3, junto com a busca no backend), salvar configurações e aprovar
ou recusar de verdade (Fase 3), publicar e reenviar ao Telegram (Fase 4) e as ações da Shopee (Fase 5). O sino de
notificações do cabeçalho do desenho também fica para quando houver eventos reais.

**Login com e-mail e senha (decisão do Erick em 2026-12-05, seguindo o desenho).** O `.env` ganhou `ADMIN_EMAIL`.
O e-mail é comparado sem diferenciar maiúsculas. A senha é conferida mesmo quando o e-mail está errado, para a
resposta demorar o mesmo tempo e não revelar se o e-mail existe. A mensagem de erro é sempre "E-mail ou senha
incorretos" e informa quantas tentativas restam antes do bloqueio, como no desenho.

**"Manter conectado".** Sem marcar, o login vale 12 horas (`SESSION_MAX_AGE_HORAS`); marcando, 30 dias
(`MANTER_CONECTADO_DIAS`). O prazo fica gravado na sessão (`expira_em`) e é conferido pelo backend a cada pedido.
O cookie em si vive no máximo 30 dias no navegador.

---

## 2026-12-05: WhatsApp e novas lojas como planos futuros (requisitos v1.2)

**Decisão:** registrar como planos para **depois do MVP** o envio das ofertas para o WhatsApp e as ofertas de
Mercado Livre, Amazon e AliExpress. Foram para o `README.md` (tabela "Planos futuros") e para a seção 14 do
`REQUISITOS_DO_SISTEMA.md` (agora versão 1.2).

**Por quê:**

- **Fora do MVP.** O foco continua sendo Shopee + Telegram. Colocar novas lojas e canais agora aumentaria muito o
  trabalho antes de o fluxo principal funcionar de ponta a ponta.
- **Só perguntas, sem detalhes de API.** Ainda não pesquisamos como cada loja e o WhatsApp funcionam para
  afiliados e envio automatizado. Por isso o documento lista o que precisa ser pesquisado, em vez de afirmar coisas
  que podem estar erradas ou mudar (regra de nunca inventar dados).
- **As regras não mudam.** Aprovação manual no painel, confirmação de envio, sem duplicatas e só integrações
  oficiais valem para qualquer loja ou canal novo.

**Impacto:** nenhum código mudou. A separação entre integrações e regras de negócio, já prevista na arquitetura,
é o que deve permitir adicionar lojas e canais depois.

---

## 2026-12-06: Fase 3, etapa 3.1: migrações com Alembic

**Decisão:** o formato do banco passa a ser criado e alterado por migrações do **Alembic 1.20.1**
(`backend/migrations/`), e não por `Base.metadata.create_all()`.

**Por quê:**

- **Alterar tabelas sem perder dados.** `create_all` só cria tabelas que faltam; não muda uma tabela que já existe.
  A partir da Fase 4 o banco terá publicações reais, e apagar o banco para mudar uma coluna não seria aceitável.
- **Histórico do banco no Git.** Cada mudança vira um arquivo numerado, revisado no PR como qualquer código.
- **Caminho para o PostgreSQL.** As mesmas migrações criam o banco do zero em outro sistema.
- **Pacote oficial.** Mantido pelo projeto SQLAlchemy (`github.com/sqlalchemy/alembic`). Traz junto o `Mako`
  1.4.3 (modelos dos arquivos de migração), do mesmo projeto.

**Cuidados no SQLite:**

- `render_as_batch=True`: o SQLite não altera colunas diretamente; o Alembic recria a tabela e copia os dados.
- Chaves estrangeiras ligadas em toda conexão (`PRAGMA foreign_keys=ON`), porque o SQLite vem com elas desligadas.

---

## 2026-12-06: Fase 3, etapa 3.2: tabelas `products` e `offers`

**Decisão:** as duas primeiras tabelas seguem a especificação coluna a coluna combinada para a Fase 3. Os pontos
que merecem registro:

- **Produto separado da oferta.** O produto é o que não muda (nome, foto, link); a oferta é um preço num momento,
  com o status da sua decisão. Um produto pode ter várias ofertas.
- **Dinheiro em centavos inteiros** (`current_price_cents = 6990` para R$ 69,90). Inteiros são exatos; números
  com vírgula (`float`) acumulam erros de arredondamento.
- **Desconto como `Numeric(5, 2)` lido como número comum.** Só serve para mostrar e ordenar, e é sempre calculado
  pelo código (etapa 3.4), nunca digitado. O SQLite não tem um tipo decimal exato de verdade.
- **Regras garantidas pelo próprio banco** (restrições `CHECK`, `UNIQUE` e chave estrangeira): status e fontes só
  com valores conhecidos, preços positivos, links com `https://`, link de afiliado só quando `affiliate_status`
  for `convertido`, produto não duplicado por fonte + id externo nem por URL normalizada, e produto com ofertas
  não pode ser apagado.
- **Nomes fixos para as restrições** (`naming_convention` no `Base`). O SQLite só altera tabelas recriando-as, e o
  Alembic precisa saber o nome de cada restrição para isso. Sem nomes, mudanças futuras ficariam difíceis.
- **`collection_run_id` fica para a etapa 3.3**, junto com a tabela `collection_runs`, porque uma chave
  estrangeira precisa que a tabela de destino exista.

---

## 2026-12-06: Fase 3, etapa 3.3: histórico, publicações (com Sub ID) e coletas

**Decisão:** entram as tabelas `decisions`, `publications` e `collection_runs`, e a coluna
`offers.collection_run_id`.

- **`decisions` é só de escrita.** Cada ação (aprovar, recusar, recuperar, editar texto) vira uma linha nova; nada
  é alterado nem apagado. O motivo de recusa só aceita os cinco motivos do painel e só existe quando a ação é
  `recusada`.
- **`publications` nasce agora, vazia até a Fase 4.** Assim a página Enviados já tem de onde ler, e as regras de
  publicação ficam garantidas pelo banco desde o começo:
  - `enviada` exige `telegram_message_id` e `published_at` (regra 2);
  - no máximo uma publicação `enviada` por oferta (índice único parcial), contra publicar em dobro;
  - preço, link e texto são copiados no momento do envio, para o histórico não mudar depois.
- **Sub ID em cada publicação** (`sub_id`, único). É um código de rastreio que vai no link de afiliado de cada
  mensagem. Combinado com o Erick em 2026-12-06: é o que vai permitir, no futuro, saber qual mensagem gerou cada
  venda. Entra já agora para o banco nascer pronto para isso.
- **`collection_runs`** registra cada execução da coleta (simulada na Fase 3, real a partir da Fase 5). O banco
  garante que `products_processed` nunca passe de `products_found`.
