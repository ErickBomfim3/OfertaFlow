# CENTRAL DE OFERTAS
## Documento Geral de Requisitos do Sistema

**Versão:** 1.3 (métricas de vendas como plano futuro em 06/12/2026; planos futuros registrados em 05/12/2026; roadmap revisado em 03/12/2026)  
**Status:** Planejamento e desenvolvimento do MVP  
**Nome do projeto:** Central de Ofertas  
**Plataforma prioritária:** Shopee  
**Canal de distribuição:** Telegram  
**Modelo de publicação:** Aprovação manual  
**Linguagem principal:** Python

---

# 1. VISÃO GERAL DO PROJETO

## 1.1. Objetivo

Desenvolver um sistema automatizado de descoberta, análise, gerenciamento e distribuição de ofertas comerciais, inicialmente utilizando a plataforma Shopee como fonte principal de produtos.

O sistema deverá identificar promoções automaticamente, processar informações dos produtos, gerar links de afiliados associados à conta do proprietário e preparar publicações para distribuição em um canal do Telegram.

O gerenciamento das ofertas será realizado por meio de um painel administrativo web, permitindo controlar os produtos encontrados, aprovar publicações, recusar ofertas e acompanhar o histórico de atividades.

O objetivo principal é reduzir ao máximo o trabalho manual necessário para encontrar, organizar e divulgar promoções.

O proprietário deverá atuar principalmente na supervisão e aprovação das ofertas selecionadas pelo sistema.

## 1.2. Objetivos específicos

- Automatizar a descoberta de ofertas da Shopee.
- Identificar produtos potencialmente interessantes.
- Obter links de afiliados utilizando integrações autorizadas.
- Evitar produtos duplicados.
- Analisar a qualidade das ofertas.
- Gerar descrições comerciais automaticamente.
- Permitir aprovação e recusa pelo painel administrativo.
- Publicar ofertas aprovadas no Telegram.
- Manter histórico de todas as operações.
- Monitorar ofertas e identificar alterações de disponibilidade.
- Fornecer estatísticas sobre o desempenho do sistema.
- Preparar a arquitetura para futuras integrações com outras lojas.

## 1.3. Público-alvo

Inicialmente, o sistema será utilizado exclusivamente pelo proprietário para administrar um canal próprio de promoções gerais.

A arquitetura deverá permitir futuras expansões para múltiplos canais, usuários ou até mesmo um produto SaaS, mas essas funcionalidades não fazem parte do MVP.

---

# 2. FLUXO GERAL DE FUNCIONAMENTO

O sistema deverá seguir este fluxo:

1. O mecanismo de coleta consulta as fontes autorizadas de ofertas da Shopee.
2. Os produtos encontrados são recebidos e normalizados.
3. O sistema verifica se os produtos já estão cadastrados.
4. Os produtos passam por filtros de qualidade.
5. O sistema obtém ou gera os links de afiliados.
6. As informações são armazenadas no banco de dados.
7. A inteligência artificial prepara uma descrição para publicação.
8. O produto aparece na área de produtos pendentes do dashboard.
9. O proprietário analisa a oferta.
10. O proprietário aprova ou recusa o produto.
11. Caso aprovado, o sistema publica a oferta no canal do Telegram.
12. O sistema registra a publicação no histórico.
13. O sistema continua monitorando a oferta quando houver dados disponíveis.

**Regra fundamental:** nenhuma oferta poderá ser publicada sem aprovação explícita do proprietário no painel administrativo.

---

# 3. INTERFACE ADMINISTRATIVA

## 3.1. Estrutura geral

O sistema deverá possuir uma interface web administrativa, acessível por navegador.

A interface deverá apresentar uma navegação lateral persistente, permitindo acessar todas as funcionalidades administrativas.

A navegação deverá conter:

1. Dashboard
2. Produtos pendentes
3. Produtos enviados
4. Produtos recusados
5. Estatísticas
6. Configurações

O Dashboard deverá ser obrigatoriamente a primeira página apresentada após o login.

A rota inicial da aplicação deverá ser `/`.

## 3.2. Dashboard — Página inicial

O Dashboard será o centro de controle da aplicação.

Deverá apresentar uma visão geral da operação, utilizando indicadores e informações atualizadas do banco de dados.

### Indicadores principais

- Total de produtos encontrados.
- Total de produtos pendentes.
- Total de produtos publicados.
- Total de produtos recusados.
- Taxa de aprovação.
- Quantidade de ofertas processadas.

### Atividade recente

Apresentar uma lista das últimas atividades realizadas pelo sistema, incluindo:

- Produtos encontrados.
- Produtos aprovados.
- Produtos recusados.
- Produtos publicados.
- Falhas de processamento.
- Falhas de publicação.

### Informações adicionais

O Dashboard deverá apresentar:

- Última execução da coleta.
- Situação da integração com a Shopee.
- Situação do bot do Telegram.
- Quantidade de ofertas aguardando aprovação.
- Quantidade de ofertas publicadas recentemente.

Os indicadores deverão ser obtidos a partir dos dados reais do banco de dados.

Não utilizar números fictícios na versão operacional.

## 3.3. Produtos pendentes

Esta página apresentará todos os produtos encontrados e processados que aguardam aprovação.

Cada produto deverá apresentar:

- Imagem do produto.
- Nome.
- Descrição.
- Loja ou vendedor, quando disponível.
- Preço atual.
- Preço anterior, quando disponível.
- Desconto percentual, quando calculável.
- Comissão estimada, quando disponível.
- Link original.
- Link de afiliado.
- Data de descoberta.
- Categoria.
- Mensagem preparada para publicação.

### Ações disponíveis

**Aprovar:**
- Registrar a aprovação.
- Enviar o produto para publicação.
- Atualizar seu status.
- Registrar data e horário da operação.

**Recusar:**
- Registrar a recusa.
- Permitir informar um motivo opcional.
- Retirar o produto da lista de pendentes.
- Manter o registro no histórico.

**Editar publicação:**
- Permitir modificar a descrição.
- Permitir revisar o texto antes da publicação.
- Preservar os dados originais do produto.

**Visualizar produto:**
- Abrir o link original da oferta.
- Consultar as informações disponíveis.

### Organização

A página deverá permitir:

- Pesquisar produtos.
- Filtrar por categoria.
- Ordenar por preço.
- Ordenar por desconto.
- Ordenar por data de descoberta.
- Visualizar produtos individualmente.

## 3.4. Produtos enviados

Esta página armazenará o histórico de todas as ofertas publicadas com sucesso no Telegram.

Cada registro deverá apresentar:

- Imagem do produto.
- Nome.
- Preço registrado no momento da publicação.
- Link de afiliado utilizado.
- Data e horário da publicação.
- Identificador da mensagem no Telegram.
- Link para visualizar a publicação.
- Status da publicação.

Deverá ser possível pesquisar e filtrar o histórico.

Apenas publicações efetivamente confirmadas como realizadas deverão aparecer como enviadas.

## 3.5. Produtos recusados

Esta página armazenará os produtos rejeitados pelo proprietário.

Cada registro deverá apresentar:

- Imagem.
- Nome.
- Preço registrado.
- Link do produto.
- Data da recusa.
- Motivo da recusa, quando informado.

Deverá existir a possibilidade de recuperar um produto recusado e devolvê-lo à área de aprovação.

A recuperação deverá ser registrada no histórico.

A recusa nunca deverá excluir definitivamente os dados do produto.

## 3.6. Estatísticas

A página de estatísticas deverá apresentar informações sobre o desempenho do sistema.

Indicadores previstos:

- Quantidade total de produtos encontrados.
- Quantidade de produtos aprovados.
- Quantidade de produtos recusados.
- Quantidade de publicações realizadas.
- Taxa de aprovação.
- Produtos mais publicados.
- Categorias com maior quantidade de ofertas.
- Evolução da quantidade de publicações ao longo do tempo.

Em versões futuras, poderão ser adicionados:

- Cliques nos links.
- Conversões.
- Vendas atribuídas.
- Comissões geradas.
- Receita estimada.

Essas informações deverão depender de dados efetivamente fornecidos pelas integrações disponíveis.

## 3.7. Configurações

A página deverá permitir administrar:

- Configuração da integração com a Shopee.
- Configuração do Telegram.
- Identificação do canal de publicação.
- Limite máximo de publicações por dia.
- Intervalo entre publicações.
- Frequência das buscas.
- Categorias de produtos.
- Critérios mínimos de qualidade.
- Preferências de geração de mensagens.
- Configurações de automação.

Credenciais sensíveis nunca deverão ser exibidas integralmente na interface.

---

# 4. INTEGRAÇÃO COM A SHOPEE

## 4.1. Objetivo

A Shopee será a fonte prioritária de descoberta de produtos e ofertas.

O sistema deverá utilizar os recursos oficiais e autorizados disponíveis no programa de afiliados.

## 4.2. Funcionalidades esperadas

- Autenticação na API disponível.
- Consulta de produtos.
- Consulta de ofertas e campanhas, quando disponíveis.
- Obtenção de informações comerciais.
- Conversão de links originais em links de afiliados.
- Obtenção de imagens e descrições.
- Consulta de preços e disponibilidade, quando suportada.
- Tratamento de erros e limites de requisições.

## 4.3. Credenciais

As credenciais deverão ser armazenadas em variáveis de ambiente.

Exemplos:

SHOPEE_APP_ID  
SHOPEE_SECRET  
SHOPEE_API_URL

Os nomes definitivos deverão seguir a documentação da integração efetivamente disponibilizada.

O sistema não deverá presumir acesso a endpoints ou funcionalidades não autorizados.

Caso o acesso à API ainda não esteja disponível, deverá existir uma implementação simulada para permitir o desenvolvimento das demais funcionalidades.

## 4.4. Conversão de links

O sistema deverá gerar links de afiliados associados à conta do proprietário.

A conversão deverá utilizar os mecanismos oficiais disponibilizados pelo programa de afiliados.

O sistema deverá armazenar:

- Link original.
- Link de afiliado.
- Data da conversão.
- Identificação da origem.
- Status da conversão.

Nunca deverá inventar parâmetros de rastreamento ou assumir que um link foi convertido corretamente sem confirmação.

---

# 5. MECANISMO DE DESCOBERTA DE OFERTAS

## 5.1. Coleta automática

O sistema deverá possuir um módulo responsável por consultar periodicamente as fontes de ofertas disponíveis.

A frequência deverá ser configurável.

O mecanismo deverá funcionar sem necessidade de intervenção manual do proprietário.

## 5.2. Processamento dos produtos

Cada produto encontrado deverá passar por um processo de normalização.

O sistema deverá identificar:

- Nome.
- Identificador original.
- Categoria.
- Imagem.
- Preço.
- Preço anterior, quando disponível.
- Loja ou vendedor.
- Link original.
- Link de afiliado.
- Informações de comissão, quando disponíveis.

## 5.3. Detecção de duplicatas

O sistema deverá evitar cadastrar repetidamente o mesmo produto.

A identificação deverá considerar, preferencialmente:

- Identificador original do produto na Shopee.
- Identificador da oferta.
- URL normalizada.
- Outras informações de identificação disponíveis.

Produtos duplicados não deverão gerar novas publicações automaticamente.

## 5.4. Filtros de qualidade

O sistema deverá permitir estabelecer critérios para selecionar ofertas.

Critérios previstos:

- Desconto mínimo.
- Preço máximo.
- Categoria.
- Comissão mínima, quando disponível.
- Disponibilidade.
- Reputação do vendedor, quando disponível.
- Relevância comercial.
- Qualidade das informações.

Os critérios deverão ser configuráveis.

O sistema não deverá apresentar descontos como reais sem possuir dados confiáveis para essa comparação.

---

# 6. INTELIGÊNCIA ARTIFICIAL

## 6.1. Objetivo

A inteligência artificial será utilizada para auxiliar na classificação de ofertas e na criação das mensagens comerciais.

Ela não deverá ser responsável por inventar informações sobre os produtos.

## 6.2. Classificação

A IA poderá analisar:

- Nome do produto.
- Categoria.
- Descrição.
- Características.
- Relevância comercial.
- Adequação ao público do canal.

A classificação deverá auxiliar a seleção das ofertas.

## 6.3. Geração de mensagens

O sistema deverá gerar textos para publicação no Telegram.

As mensagens poderão conter:

- Nome do produto.
- Descrição resumida.
- Preço atual.
- Preço anterior, quando confirmado.
- Desconto calculado.
- Link de afiliado.
- Identificação de publicidade ou link de afiliado, quando aplicável.

### Regras de geração

- Não inventar preços.
- Não inventar descontos.
- Não inventar características.
- Não inventar avaliações.
- Não prometer benefícios não comprovados.
- Utilizar linguagem clara e comercial.
- Evitar mensagens excessivamente longas.
- Manter um padrão de comunicação.

## 6.4. Independência da inteligência artificial

A aplicação não deverá depender obrigatoriamente de um modelo pago para funcionar.

As regras de validação, identificação de duplicatas e controle de publicações deverão ser implementadas em código convencional.

A camada de IA deverá ser modular, permitindo trocar de provedor futuramente.

---

# 7. INTEGRAÇÃO COM TELEGRAM

## 7.1. Objetivo

O Telegram será o canal de distribuição das ofertas aprovadas.

A administração e aprovação dos produtos serão realizadas pelo dashboard web, não por mensagens privadas do bot.

## 7.2. Funcionalidades

- Conexão com Telegram Bot API.
- Configuração do token.
- Identificação do canal.
- Publicação de textos.
- Publicação de imagens.
- Inserção de links de afiliados.
- Registro de mensagens enviadas.
- Tratamento de erros.
- Controle de tentativas.

O bot deverá possuir as permissões necessárias para publicar no canal.

## 7.3. Fluxo de publicação

1. O proprietário aprova um produto no dashboard.
2. O backend valida a aprovação.
3. O sistema verifica novamente as informações disponíveis da oferta.
4. O sistema envia a publicação para o Telegram.
5. O Telegram retorna a confirmação da operação.
6. O sistema registra o resultado.
7. A oferta passa a constar no histórico de produtos enviados.

Se a publicação falhar, o produto não poderá ser marcado como publicado.

Deverá existir tratamento para evitar publicações duplicadas em caso de falhas ou novas tentativas.

---

# 8. BANCO DE DADOS

## 8.1. Tecnologia

O banco inicial será SQLite.

A arquitetura deverá utilizar SQLAlchemy, permitindo futura migração para PostgreSQL.

## 8.2. Entidades principais

### Products

Representa os produtos identificados.

Campos previstos:
- id
- external_product_id
- name
- description
- image_url
- category
- seller_name
- original_url
- created_at
- updated_at

### Offers

Representa as ofertas associadas aos produtos.

Campos previstos:
- id
- product_id
- current_price
- previous_price
- discount_percentage
- commission_value
- affiliate_url
- original_url
- source
- discovered_at
- last_checked_at
- availability_status

### Publications

Representa as operações de publicação.

Campos previstos:
- id
- offer_id
- status
- publication_text
- telegram_message_id
- telegram_channel_id
- published_at
- error_message

### Decisions

Representa as decisões administrativas.

Campos previstos:
- id
- offer_id
- decision
- rejection_reason
- created_at

### CollectionRuns

Representa cada execução do mecanismo de coleta.

Campos previstos:
- id
- started_at
- finished_at
- status
- products_found
- products_processed
- error_message

Os campos definitivos deverão ser ajustados conforme as necessidades identificadas durante a implementação.

## 8.3. Histórico

O sistema deverá preservar os registros necessários para auditoria.

Uma oferta recusada não deverá ser apagada.

Uma oferta publicada não deverá perder seu histórico caso o produto deixe de estar disponível.

---

# 9. ARQUITETURA DO SOFTWARE

## 9.1. Frontend

Tecnologias:

- React.
- TypeScript.
- Tailwind CSS.

Responsabilidades:

- Exibir o dashboard.
- Exibir listas de produtos.
- Permitir aprovações.
- Permitir recusas.
- Editar mensagens.
- Consultar históricos.
- Administrar configurações.
- Exibir estatísticas.

## 9.2. Backend

Tecnologias:

- Python.
- FastAPI.
- SQLAlchemy.
- Pydantic.

Responsabilidades:

- Processar requisições.
- Administrar regras de negócio.
- Integrar com a Shopee.
- Gerenciar o banco de dados.
- Processar ofertas.
- Controlar aprovações.
- Gerenciar publicações.
- Integrar com o Telegram.

## 9.3. Automação

Tecnologia inicial:

- APScheduler.

Responsabilidades:

- Executar coletas periódicas.
- Processar produtos encontrados.
- Verificar ofertas.
- Executar tarefas programadas.
- Controlar intervalos de execução.

A execução dos agendamentos deverá ser estruturada para evitar tarefas duplicadas quando a aplicação for reiniciada ou quando houver múltiplas instâncias.

## 9.4. Testes

Tecnologia:

- pytest.

Deverão existir testes para:

- Identificação de duplicatas.
- Cadastro de produtos.
- Processamento de ofertas.
- Geração de links.
- Aprovação.
- Recusa.
- Publicação.
- Tratamento de erros.
- Validação de dados.

---

# 10. ESTRUTURA DE DIRETÓRIOS

Estrutura inicial recomendada:

```
central-de-ofertas/

├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── Dashboard/
│   │   │   ├── PendingOffers/
│   │   │   ├── PublishedOffers/
│   │   │   ├── RejectedOffers/
│   │   │   ├── Statistics/
│   │   │   └── Settings/
│   │   ├── services/
│   │   ├── hooks/
│   │   └── types/
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── api/
│   │   ├── integrations/
│   │   │   ├── shopee/
│   │   │   └── telegram/
│   │   ├── collectors/
│   │   ├── services/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── repositories/
│   │   ├── database/
│   │   └── scheduler/
│   ├── tests/
│   └── requirements.txt
│
├── docs/
│   ├── ARQUITETURA.md
│   ├── API.md
│   └── DECISOES_TECNICAS.md
│
├── .env.example
├── .gitignore
├── CLAUDE.md
├── REQUISITOS_DO_SISTEMA.md
└── README.md
```

A estrutura poderá ser ajustada conforme a implementação, preservando a separação de responsabilidades.

---

# 11. SEGURANÇA

O sistema deverá seguir boas práticas de segurança.

Requisitos:

- Nunca armazenar credenciais diretamente no código.
- Utilizar variáveis de ambiente.
- Criar arquivo .env.example sem valores secretos.
- Adicionar .env ao .gitignore.
- Não expor tokens no frontend.
- Validar dados recebidos.
- Implementar autenticação administrativa.
- Proteger rotas administrativas.
- Validar permissões nas operações de aprovação.
- Registrar erros sem expor credenciais.
- Utilizar bibliotecas e integrações confiáveis.

O painel deverá ser de acesso privado.

Apenas o proprietário autenticado poderá administrar as ofertas.

---

# 12. REGRAS DE NEGÓCIO

As seguintes regras são obrigatórias:

1. Nenhum produto poderá ser publicado sem aprovação explícita.
2. Produtos recusados deverão permanecer registrados.
3. Produtos publicados deverão possuir histórico.
4. Produtos duplicados deverão ser identificados.
5. Links de afiliados deverão estar associados à conta do proprietário.
6. O sistema não poderá inventar informações comerciais.
7. Falhas de publicação deverão ser registradas.
8. Uma publicação não poderá ser considerada concluída sem confirmação.
9. A disponibilidade das ofertas deverá ser verificada antes da publicação, quando possível.
10. Os limites de requisição das APIs deverão ser respeitados.
11. As decisões administrativas deverão ser rastreáveis.
12. O sistema deverá permitir configurar limites de publicação.
13. A recuperação de produtos recusados deverá preservar seu histórico.
14. As integrações deverão respeitar os termos e as permissões de cada plataforma.

---

# 13. REQUISITOS NÃO FUNCIONAIS

## Desempenho

- Processar ofertas sem bloquear a interface administrativa.
- Utilizar paginação nas listas de produtos.
- Evitar requisições desnecessárias.
- Processar tarefas demoradas em segundo plano quando necessário.

## Confiabilidade

- Registrar falhas.
- Implementar novas tentativas controladas.
- Evitar operações duplicadas.
- Preservar dados durante reinicializações.
- Implementar logs estruturados.

## Manutenibilidade

- Código modular.
- Funções com responsabilidades bem definidas.
- Documentação atualizada.
- Testes automatizados.
- Separação entre integrações e regras de negócio.

## Escalabilidade

A arquitetura deverá permitir:

- Adicionar outras lojas.
- Adicionar outros programas de afiliados.
- Utilizar PostgreSQL.
- Adicionar outros canais de distribuição.
- Evoluir para múltiplos usuários.

Essas expansões não deverão comprometer a simplicidade do MVP.

Os planos já conhecidos para depois do MVP (WhatsApp, novas lojas e métricas de vendas) estão na seção 14, em "Depois do MVP: planos futuros".

---

# 14. ROADMAP DE DESENVOLVIMENTO

O desenvolvimento deverá seguir as seguintes fases.

> **Versão 1.1:** a ordem das fases foi revisada. A autenticação do painel ganhou lugar na Fase 2, o Telegram passou a vir antes da Shopee e a IA passou a ser uma melhoria opcional no fim da Fase 6. Os motivos estão em `docs/DECISOES_TECNICAS.md`.

## Fase 1 — Fundação

- Criar repositório.
- Configurar Git.
- Configurar frontend.
- Configurar backend.
- Configurar ambiente Python.
- Configurar SQLite.
- Criar documentação inicial.
- Solicitar o acesso à API de afiliados da Shopee (a aprovação pode demorar e é o maior risco do projeto).

## Fase 2 — Interface administrativa e login

- Criar layout principal.
- Implementar navegação lateral.
- Implementar login do painel e proteção das rotas administrativas.
- Criar Dashboard como página inicial.
- Criar página de produtos pendentes.
- Criar página de produtos enviados.
- Criar página de produtos recusados.
- Criar página de estatísticas.
- Criar página de configurações.

Inicialmente, poderão ser utilizados dados fictícios para validar a interface.

## Fase 3 — Banco e regras de negócio

- Implementar modelos.
- Implementar repositórios.
- Implementar operações CRUD necessárias.
- Implementar status das ofertas.
- Implementar aprovações.
- Implementar recusas.
- Implementar histórico.

## Fase 4 — Telegram

- Criar bot.
- Configurar canal.
- Permitir cadastrar um produto manualmente (ou colar seus dados) para publicação.
- Gerar a mensagem por um template fixo, sem IA.
- Implementar publicação real.
- Integrar aprovação do dashboard.
- Registrar resultados.

## Fase 5 — Integração Shopee

- Verificar acesso à API (solicitado desde a Fase 1).
- Implementar autenticação.
- Implementar consultas.
- Implementar conversão de links.
- Implementar coleta.
- Implementar normalização.

Se não houver acesso à API, continuar utilizando dados simulados.

## Fase 6 — Processamento inteligente

- Implementar filtros.
- Implementar identificação de duplicatas.
- Implementar critérios de qualidade.
- Por último, integrar provedor de IA como melhoria opcional das mensagens.

## Fase 7 — Automação

- Implementar agendamento.
- Configurar frequência de coleta.
- Implementar monitoramento.
- Implementar tratamento de falhas.
- Configurar limites de execução.

## Fase 8 — Testes e implantação

- Executar testes automatizados.
- Testar integrações.
- Testar segurança.
- Testar recuperação após falhas.
- Preparar implantação.
- Documentar operação.

## Depois do MVP: planos futuros

> Registrado em 05/12/2026, a pedido do proprietário. **Nada desta parte faz parte do MVP** e nada será desenvolvido antes de o MVP (Fases 1 a 8) estar pronto e de o proprietário pedir. Os detalhes técnicos de cada integração ainda **não foram pesquisados**: os itens abaixo são perguntas a responder, não fatos sobre as APIs.

### Novo canal de distribuição: WhatsApp

Objetivo: além do Telegram, permitir o envio das ofertas aprovadas para o WhatsApp.

Regras que continuam valendo:

- Nada é enviado sem aprovação explícita do proprietário no painel web.
- Um envio só conta como "enviado" com confirmação da plataforma (o equivalente ao `message_id` do Telegram).
- Sem envios duplicados em novas tentativas; falhas ficam registradas.
- Respeitar os termos de uso e os limites do WhatsApp.

A pesquisar antes de começar:

- Qual forma oficial de envio automatizado o WhatsApp oferece e se ela permite publicar no tipo de destino desejado (grupo, canal ou lista de contatos).
- Requisitos de cadastro, aprovação de conta e eventuais custos.
- Regras sobre mensagens com links e de divulgação comercial.
- Limites de envio.
- Se a aprovação no painel deve permitir escolher em quais canais (Telegram, WhatsApp ou ambos) cada oferta será publicada.

### Novas lojas: Mercado Livre, Amazon e AliExpress

Objetivo: além da Shopee, descobrir ofertas e gerar links de afiliado dessas lojas, passando pelo mesmo fluxo (normalização, duplicatas, filtros, aprovação manual, publicação).

Regras que continuam valendo:

- Usar somente programas de afiliados e integrações oficiais e autorizadas de cada loja.
- Nunca inventar preços, descontos, características, avaliações ou parâmetros de rastreamento.
- Sem acesso real à API de uma loja, usar uma camada simulada claramente identificada.

A pesquisar antes de começar, para cada loja:

- Se existe programa de afiliados disponível para o proprietário e como entrar nele.
- Se existe API oficial para buscar produtos e ofertas, e como pedir acesso.
- Como os links de afiliado são gerados oficialmente.
- Termos de uso, regras de divulgação e limites de uso.
- Como identificar o mesmo produto vindo de lojas diferentes (por exemplo, para não publicar ofertas repetidas).

### Métricas de vendas e comissões por plataforma

> Registrado em 06/12/2026, a pedido do proprietário. Entra **depois da Fase 5** (integração Shopee), porque depende de acesso real às APIs de afiliados. Para as outras lojas, depende também de elas entrarem no sistema.

Objetivo: mostrar, num só lugar (a página de Estatísticas), quantas vendas e quanta comissão os links publicados geraram, separado por loja (plataforma) e, quando a loja permitir, por link ou por publicação.

Métricas previstas:

- Pedidos (quantidade) e valor vendido, por período.
- Comissão estimada e comissão confirmada/paga, separadas, porque as lojas costumam confirmar depois (cancelamentos e devoluções mudam o valor).
- Comparação entre plataformas (Shopee, Mercado Livre, Amazon, AliExpress).
- Quando possível, vendas por oferta publicada, para saber quais produtos e horários funcionam melhor.

Regras:

- **Nunca inventar números.** Só mostrar o que a loja informou, com a data da última atualização e a origem do dado. Sem estimativas preenchendo lacunas.
- Deixar claro na tela quando os dados estão atrasados, incompletos ou ainda não confirmados pela loja.
- Ligar uma venda a um link/publicação só quando a loja devolver um identificador que permita isso (por exemplo, um sub ID/tracking ID colocado no link). Se não houver, a venda aparece só no total da plataforma.
- Usar apenas APIs e relatórios oficiais. Credenciais nas variáveis de ambiente/configurações protegidas, como as demais.
- Dados sem acesso real à API: camada simulada claramente identificada, como no resto do sistema.

Como cada loja provavelmente fornece os dados (a confirmar quando houver acesso; nada disso foi testado):

| Loja | Forma provável | Observação |
|---|---|---|
| Shopee | Relatório de conversões da Open API de afiliados | Depende da liberação do acesso à API (pedido feito em 03/12/2026). Sub IDs no link podem permitir saber qual publicação gerou a venda. |
| AliExpress | API de afiliados (consulta de pedidos) | Exige cadastro no portal de afiliados e app aprovado. |
| Amazon | Relatórios do painel do Associados | Não há confirmação de API de relatórios para o Brasil; provavelmente importação manual de arquivo. Tracking IDs diferentes podem separar canais. |
| Mercado Livre | Painel de métricas do afiliado | Não há confirmação de API para afiliados; provavelmente importação manual de arquivo. |

A pesquisar antes de começar:

- Campos exatos de cada relatório (pedido, valor, comissão, status, sub ID) e com que atraso os dados chegam.
- Limites de uso das APIs e se é permitido guardar os dados no banco.
- Formato dos arquivos exportados por Amazon e Mercado Livre, para a importação manual.
- Como tratar cancelamentos e devoluções (atualizar a venda já registrada, sem duplicar).

Impacto na arquitetura: uma tabela nova de vendas/conversões (por exemplo, `sales`), ligada à loja e, quando possível, à publicação. A coleta fica em `backend/app/integrations/<loja>/`, como as demais integrações, e o agendamento usa o mesmo APScheduler das coletas.

### Impacto na arquitetura atual

Nenhum código muda agora. A separação já prevista entre integrações (`backend/app/integrations/`) e regras de negócio é o que deve permitir, no futuro, adicionar uma pasta por loja (`integrations/mercadolivre`, por exemplo) e por canal (`integrations/whatsapp`) sem reescrever o resto do sistema.

---

# 15. CRITÉRIOS DE ACEITAÇÃO DO MVP

O MVP será considerado funcional quando:

1. O proprietário conseguir acessar o painel administrativo.
2. O Dashboard for a primeira tela.
3. Os produtos puderem ser cadastrados e visualizados.
4. Os produtos encontrados aparecerem como pendentes.
5. O proprietário conseguir aprovar produtos.
6. O proprietário conseguir recusar produtos.
7. Os produtos recusados permanecerem no histórico.
8. Os produtos aprovados forem enviados ao Telegram.
9. As publicações forem registradas.
10. O sistema impedir publicações duplicadas.
11. A coleta automática funcionar utilizando a integração disponível.
12. A conversão de links de afiliados funcionar com a conta do proprietário.
13. Os erros forem registrados.
14. As credenciais estiverem protegidas.

A integração real com a Shopee dependerá da aprovação e das permissões concedidas ao afiliado.

---

# 16. DIRETRIZES PARA O CLAUDE CODE

Este documento deverá ser tratado como a referência principal de requisitos do projeto.

O Claude Code deverá respeitar as seguintes diretrizes:

## Antes de desenvolver

- Ler integralmente este documento.
- Ler o CLAUDE.md.
- Analisar a estrutura atual do repositório.
- Identificar funcionalidades existentes.
- Não sobrescrever código sem necessidade.
- Apresentar um plano antes de alterações estruturais.

## Durante o desenvolvimento

- Trabalhar em etapas pequenas.
- Explicar as decisões técnicas.
- Priorizar código simples e organizado.
- Evitar abstrações desnecessárias.
- Não implementar funcionalidades não solicitadas sem apresentar sua justificativa.
- Criar testes para funcionalidades importantes.
- Atualizar a documentação.
- Informar dependências adicionadas.
- Explicar como executar e testar cada funcionalidade.

## Ensino e aprendizado

Este projeto também possui finalidade educacional.

O proprietário está aprendendo desenvolvimento de software e deseja compreender as decisões tomadas durante a implementação.

Portanto, o Claude Code deverá:

- Explicar conceitos técnicos importantes.
- Justificar escolhas de arquitetura.
- Apontar boas práticas.
- Explicar erros encontrados.
- Mostrar como testar funcionalidades.
- Não esconder complexidade importante.
- Não entregar soluções excessivamente complexas quando uma alternativa simples for suficiente.

O objetivo não é apenas gerar um software funcional, mas permitir que o proprietário aprenda a desenvolvê-lo, compreender sua arquitetura e realizar futuras manutenções.

## Controle de escopo

Não tentar desenvolver todo o sistema em uma única execução.

Cada fase deverá ser planejada, implementada, testada e documentada antes de avançar.

Se houver dependências externas indisponíveis, implementar uma camada simulada para permitir a continuidade do desenvolvimento, sem fingir que a integração real está funcionando.

---

# 17. OBJETIVO FINAL

Construir uma aplicação capaz de encontrar automaticamente oportunidades comerciais na Shopee, gerar links de afiliados, organizar e analisar os produtos, preparar publicações e permitir que o proprietário gerencie todo o processo através de um painel administrativo.

O sistema deverá funcionar com o mínimo possível de intervenção manual, mantendo o controle das publicações sob responsabilidade do proprietário.

A visão de longo prazo é transformar a Central de Ofertas em uma plataforma robusta de automação de marketing de afiliados, com possibilidade de integrar novas lojas, canais e funcionalidades.
