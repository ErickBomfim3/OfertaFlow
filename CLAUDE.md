# CLAUDE.md

Instruções para o Claude (e para qualquer pessoa) que for trabalhar neste repositório.

## O projeto

Central de Ofertas: descobre ofertas da Shopee (programa de afiliados oficial), gera links de
afiliado, prepara mensagens e publica no Telegram, **sempre com aprovação manual no painel web**.

- Requisitos completos: [`REQUISITOS_DO_SISTEMA.md`](REQUISITOS_DO_SISTEMA.md). É a referência principal. Leia antes de desenvolver.
- Decisões tomadas e seus motivos: [`docs/DECISOES_TECNICAS.md`](docs/DECISOES_TECNICAS.md).
- Como instalar, rodar e testar: [`docs/COMO_RODAR.md`](docs/COMO_RODAR.md).

## Estrutura atual

```
backend/
  app/
    main.py                 # aplicação FastAPI, sessão (cookie) e registro das rotas
    api/auth.py             # rotas de login: /api/auth/login, /logout, /me
    config.py               # configurações lidas do .env (pydantic-settings)
    auth/senha.py           # hash e conferência da senha do painel (Argon2)
    auth/limite.py          # limite de tentativas erradas de login
    auth/dependencias.py    # exigir_login: protege as rotas administrativas
    database/connection.py  # conexão SQLAlchemy com o SQLite (liga as chaves estrangeiras, nomes das restrições)
    models/                 # tabelas (SQLAlchemy): Product, Offer, Decision, Publication, CollectionRun
  migrations/               # migrações do Alembic (versions/ = uma migração por arquivo)
  alembic.ini               # configuração do Alembic
  scripts/                  # utilitários de linha de comando (ex.: gerar hash da senha)
  tests/                    # testes com pytest
  requirements.txt
  pytest.ini
frontend/                   # React + TypeScript + Tailwind (Vite)
  src/
    App.tsx                 # lista de rotas (React Router)
    index.css               # cores e fonte do desenho (tokens do Tailwind)
    components/             # Layout (barra lateral), Cartao, Indicador, PainelLateral, Filtros e outros pedaços reutilizáveis
      graficos/             # gráficos em SVG feitos à mão (linhas, barras, rosca, mapa de calor)
      configuracoes/        # peças e abas da página de Configurações
    pages/                  # uma página por rota (Dashboard, Pendentes, Enviados, Recusados, Estatisticas, Configuracoes, Login)
    api/auth.ts             # chamadas de login ao backend (/api/auth)
    dados/ficticios.ts      # dados de exemplo (até a Fase 3), sempre com o aviso na tela
    utils/formatar.ts       # formatação de preços, números, datas e porcentagens (pt-BR)
    utils/periodo.ts        # filtro de período (Hoje, 7, 30, 90 dias)
docs/
.env.example                # modelo do .env (sem segredos)
```

## Comandos

| O quê | Onde | Comando |
|---|---|---|
| Subir o backend | `backend/` | `uvicorn app.main:app --reload` |
| Criar/atualizar o banco | `backend/` | `alembic upgrade head` |
| Nova migração | `backend/` | `alembic revision --autogenerate -m "descrição"` |
| Testes do backend | `backend/` | `pytest` |
| Subir o frontend | `frontend/` | `npm run dev` |
| Checar o frontend | `frontend/` | `npm run build` e `npm run lint` |

## Regras de negócio que nunca podem ser quebradas

1. Nada é publicado no Telegram sem aprovação explícita do proprietário **no painel web** (não pelo bot).
2. Uma publicação só conta como "enviada" com confirmação do Telegram (`message_id`).
3. Ofertas recusadas nunca são apagadas; podem ser recuperadas.
4. Nunca inventar preços, descontos, características, avaliações ou parâmetros de rastreamento.
5. Sem acesso real à API da Shopee, usar uma camada simulada **claramente identificada**.
6. A IA é opcional. Duplicatas, validação e controle de publicação são feitos em código comum.
7. Credenciais só em variáveis de ambiente (`.env`, que não vai para o Git). Use `SecretStr` para segredos.
8. Toda rota nova em `/api` exige login: `dependencies=[Depends(exigir_login)]` na rota ou no `APIRouter`.
   O teste `test_toda_rota_da_api_no_app_real_exige_login` falha se alguma esquecer.

## Como trabalhar neste projeto

O dono do projeto está aprendendo desenvolvimento. O projeto também é educacional.

- **Etapas pequenas.** Cada fase é dividida em micro-etapas, cada uma com seu PR. Só avance quando ele pedir.
- **Plano antes de mudanças estruturais.**
- **Explicar ao terminar:** cada decisão tomada e o que cada trecho de código faz, e por quê.
- Código simples. Sem abstrações desnecessárias. Não sobrescrever código sem necessidade.
- Mudança no formato do banco só por migração do Alembic, nunca por `create_all`.
- Informar toda dependência nova (com versão fixa) e conferir que o pacote é oficial antes de adicionar.
- Todo comportamento importante ganha teste. Rodar `pytest` antes de abrir PR.
- Atualizar a documentação (README, `docs/`) junto com o código.
- Registrar decisões relevantes em `docs/DECISOES_TECNICAS.md`.
- Escrever em português (código pode ter nomes em inglês quando for o padrão das bibliotecas).
- Trabalhar em branch (`fase-N/etapa-...`) e abrir PR para a `main`. Nunca commitar direto na `main`.
