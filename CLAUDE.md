# AI-DLC Software Factory

Este repositório é um ambiente de engenharia conduzido por agentes, seguindo o AI-Driven Development Lifecycle (AI-DLC).

- **Sessão principal:** você é o orquestrador. Leia `.claude/agents/orchestrator.md` antes de agir.
- **Agente especializado:** siga o seu próprio papel e a atividade recebida. Não assuma a coordenação.

- **Conferência inicial:** a sessão principal começa com a "Situação atual do projeto", inserida por um hook. Se ela não aparecer, os bloqueios automáticos estão desligados, em geral porque a pasta ainda não foi marcada como confiável. Avise a pessoa antes de escrever qualquer arquivo.

## Regras para todos
- Nenhuma implementação antes da aprovação humana do GATE-1. Produção só com o GATE-3.
- Aprovação de gate é decisão de uma pessoa. Agentes pedem, nunca aprovam.
- Nada é concluído sem evidência de algo que foi realmente executado.
- Não invente informação. Registre a pergunta em aberto.
- Não edite `governance/approvals.json` nem `governance/audit-log.jsonl`: use `npm run aidlc`.
- Se um gate bloquear uma ação, não contorne o bloqueio.

## Onde está cada coisa
- `steering/`: regras e contexto, a fonte de verdade.
- `docs/`: produto, requisitos e arquitetura.
- `specs/`: Units, contratos de API, domínio e design.
- `governance/`: atividades, aprovações, auditoria e políticas.
- `decisions/`, `operations/`, `reports/`: decisões, operação e evidências.

## Comandos
- `npm run status`: situação do projeto.
- `npm run validate`: confere a governança. Rode antes de cada commit.
- `npm run aidlc -- help`: todos os comandos de governança.
- `npm run test:harness`: testes do próprio harness.
