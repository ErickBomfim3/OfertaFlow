# Central de Ofertas

Sistema que descobre ofertas da **Shopee** (pelo programa de afiliados oficial), gera links de afiliado da conta do proprietário, prepara mensagens com ajuda de IA e publica as ofertas aprovadas em um **canal do Telegram**.

> **Status:** em planejamento e desenvolvimento do MVP. **Fase 1 (Fundação) iniciando.**

---

## Regra fundamental: aprovação manual

**Nada é publicado no Telegram sem a aprovação explícita do proprietário no painel web.**

- A aprovação acontece **somente no painel web** (não pelo bot do Telegram).
- Uma publicação só é considerada "enviada" depois que o Telegram confirma o envio (com `message_id`).
- Ofertas recusadas nunca são apagadas: ficam guardadas e podem ser recuperadas.

## Como funciona (fluxo)

```
Coleta de ofertas (Shopee)
  → normalização dos dados
  → checagem de duplicatas
  → filtros de qualidade
  → geração do link de afiliado
  → gravação no banco de dados
  → IA gera a descrição (opcional)
  → aparece em "Produtos pendentes" no painel
  → proprietário aprova ou recusa
  → publicação no canal do Telegram
  → histórico e monitoramento
```

## Painel web

Painel privado, com login e menu lateral fixo:

| Tela | O que faz |
|---|---|
| **Dashboard** (`/`) | Primeira tela após o login, mostra apenas dados reais |
| **Produtos pendentes** | Aprovar, recusar (com motivo opcional), editar o texto e visualizar; com busca, filtro e ordenação |
| **Produtos enviados** | Somente publicações confirmadas pelo Telegram |
| **Produtos recusados** | Ofertas recusadas, que podem ser recuperadas |
| **Estatísticas** | Números de coleta, aprovação e publicação |
| **Configurações** | Ajustes do sistema; credenciais nunca aparecem por inteiro |

## Stack (tecnologias)

| Parte | Tecnologia |
|---|---|
| Frontend | React + TypeScript + Tailwind CSS |
| Backend | Python, FastAPI, SQLAlchemy, Pydantic |
| Banco de dados | SQLite (com caminho para migrar para PostgreSQL) |
| Agendamento | APScheduler |
| Testes | pytest |
| Integrações | API de afiliados da Shopee, API de Bots do Telegram |

Principais entidades do banco: `Products`, `Offers`, `Publications`, `Decisions` e `CollectionRuns`.

## Estrutura planejada de pastas

```
central-de-ofertas/
├── frontend/                 # Painel web (React + TS + Tailwind)
├── backend/
│   └── app/
│       ├── api/              # Rotas da API (FastAPI)
│       ├── integrations/
│       │   ├── shopee/       # Cliente da API de afiliados da Shopee
│       │   └── telegram/     # Cliente do bot do Telegram
│       ├── collectors/       # Coleta de ofertas
│       ├── services/         # Regras de negócio
│       ├── models/           # Tabelas do banco (SQLAlchemy)
│       ├── schemas/          # Validação de dados (Pydantic)
│       ├── repositories/     # Acesso ao banco
│       ├── database/         # Conexão e configuração do banco
│       └── scheduler/        # Tarefas agendadas (APScheduler)
├── docs/
├── .env.example
├── CLAUDE.md
├── REQUISITOS_DO_SISTEMA.md
└── README.md
```

> As pastas serão criadas aos poucos, a partir da Fase 1.

## Roadmap

| Fase | Nome | Status |
|---|---|---|
| 1 | Fundação (estrutura do projeto, ambiente, SQLite, pedido de acesso à API da Shopee) | 🟡 Iniciando |
| 2 | Interface do painel e login (pode usar dados fictícios) | ⚪ A fazer |
| 3 | Banco de dados e regras de negócio | ⚪ A fazer |
| 4 | Telegram (publicação real de produtos cadastrados manualmente, mensagem por template, sem IA) | ⚪ A fazer |
| 5 | Integração com a Shopee | ⚪ A fazer |
| 6 | Processamento (filtros, duplicatas, qualidade e, por último, IA opcional) | ⚪ A fazer |
| 7 | Automação (agendamento) | ⚪ A fazer |
| 8 | Testes e implantação | ⚪ A fazer |

Os motivos dessa ordem estão em [`docs/DECISOES_TECNICAS.md`](docs/DECISOES_TECNICAS.md).

## Princípios do projeto

- **Nunca inventar dados:** preços, descontos, características e avaliações vêm sempre da fonte. Um link só é tratado como convertido quando há confirmação.
- **Sem acesso à API da Shopee?** Usa-se uma camada simulada, claramente identificada, sem fingir integração real.
- **IA é opcional e modular:** checagem de duplicatas, validação e controle de publicação são feitos com código convencional.
- **Sem publicações duplicadas:** novas tentativas de envio não podem repetir uma publicação; falhas ficam registradas.
- **Segurança:** credenciais ficam em variáveis de ambiente (arquivo `.env`, que **não** vai para o Git). O painel é privado e exige login.
- **Respeito às regras:** seguir os termos de uso e os limites das APIs da Shopee e do Telegram.

## Escopo do MVP

Uso exclusivo do proprietário. A arquitetura já é pensada para, no futuro, suportar outras lojas, outros canais e vários usuários, mas isso **não** faz parte do MVP.

## Como rodar

### Backend

Precisa ter o Python 3.11 ou mais novo instalado.

```bash
cp .env.example .env               # cria seu .env (uma vez só; edite os valores depois)
cd backend
python -m venv .venv                # cria o ambiente virtual (uma vez só)
source .venv/bin/activate           # no Windows: .venv\Scripts\activate
pip install -r requirements.txt     # instala as dependências
uvicorn app.main:app --reload       # sobe o servidor
```

Depois abra http://127.0.0.1:8000/health no navegador. A resposta deve ser `{"status":"ok"}`.
Em http://127.0.0.1:8000/docs fica a documentação automática da API.

Para rodar os testes automáticos (dentro da pasta `backend`, com o ambiente virtual ativo):

```bash
pytest
```

### Frontend

Precisa ter o Node.js 22 ou mais novo instalado. Em outro terminal:

```bash
cd frontend
npm install       # instala as dependências (uma vez, ou quando o package.json mudar)
npm run dev       # sobe o painel em modo de desenvolvimento
```

Depois abra http://localhost:5173 no navegador.

O guia completo será escrito no fim da Fase 1.
