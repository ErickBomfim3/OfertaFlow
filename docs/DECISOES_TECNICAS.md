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
