# AI-DLC Software Factory

Ambiente de engenharia de software em que agentes de IA conduzem um produto da ideia à operação, com pessoas decidindo a direção e os pontos críticos. Segue o AI-Driven Development Lifecycle (AI-DLC) e roda no Claude Code.

## Começar
Você precisa de [Claude Code](https://code.claude.com/docs), Node.js 20 ou mais novo e Git. Não há dependências para instalar.

```bash
git clone https://github.com/MarcusMore/ai-dlc-factory
cd ai-dlc-factory
claude
```

Na primeira vez, aceite confiar na pasta: sem isso, o bloqueio de código e de comandos de produção não funciona. Depois escreva:

```
/aidlc-inception Quero resolver o seguinte problema: ...
```

## Como funciona
| Fase | Comando | Termina com |
| --- | --- | --- |
| Inception | `/aidlc-inception` | Sua aprovação no GATE-1 |
| Construction | `/aidlc-construction UNIT-001` | Unit pronta, com evidências |
| Operations | `/aidlc-operations v1.0.0` | Versão publicada após o GATE-3 |
| Qualquer momento | `/aidlc-status` | Situação e próximo passo |

A sessão principal é o orquestrador. Ela aciona dez especialistas: Product Manager, Business Analyst, Designer, Architect, Backend, Frontend, QA, Security, DevOps & SRE e Technical Writer.

## O que é bloqueado automaticamente
- Escrever código do produto antes do GATE-1.
- Executar comandos de produção conhecidos antes do GATE-3. Depois dele, cada comando ainda pede confirmação.
- Editar aprovações ou auditoria à mão.
- Registrar uma aprovação sem a sua confirmação na tela.
- Agentes de produto, análise, design, arquitetura, segurança e QA alterarem código da aplicação.
- Concluir uma atividade sem evidência ou uma Unit sem a Definition of Done completa.

Esses bloqueios evitam erros, mas não são uma barreira de segurança contra quem queira contorná-los. Os limites estão no [ADR-0001](decisions/architecture-decision-records/0001-harness-no-claude-code.md). As listas de comandos e caminhos ficam em `governance/policies.json`.

## Aprovar um gate
Responda ao orquestrador e confirme o comando quando ele aparecer, ou rode você mesmo:

```bash
npm run status
npm run aidlc -- gate:approve APR-0001 --by "Seu nome" --reason "Escopo e arquitetura corretos"
```

## Onde está cada parte do prompt mestre
| Seção | Onde |
| --- | --- |
| Princípios, gates, status, execução adaptativa e Definition of Done | `steering/workflow-rules.md` |
| Equipe multiagente e regras do orquestrador | `.claude/agents/` (também em `/agents`) |
| Inception, Construction e Operations | `.claude/skills/` |
| Entregáveis da Inception | `docs/` e `reports/inception-report.md` |
| Harness e contexto persistente | `CLAUDE.md`, `steering/` e `decisions/` |
| Governança e auditoria | `governance/` e `tools/aidlc.mjs` |
| Métricas | `reports/metrics.md` |
| Inicialização e primeira entrega | `/aidlc-inception`, etapas 1 e 2 |

## Usar em outro produto
Copie o repositório, limpe `governance/activities.json`, `approvals.json`, `audit-log.jsonl` e `project.json`, e atualize `steering/project-context.md`.
