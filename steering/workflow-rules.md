# Regras do fluxo de trabalho

## Princípios
1. Comece pela intenção de negócio, não pela implementação.
2. Toda implementação parte de uma especificação verificável.
3. A IA assume o trabalho operacional. As pessoas decidem direção, riscos e o que não tem volta.
4. Testes e verificações acontecem durante o trabalho, não só no fim.
5. Decisões, regras e aprendizados ficam no repositório.
6. A profundidade acompanha o risco e a complexidade.
7. O trabalho é dividido em partes pequenas, coesas e verificáveis.
8. Há rastreabilidade entre intenção, requisito, arquitetura, código e teste.
9. Cada ciclo melhora o próximo.

## Fases, Units e Bolts
- **Inception:** da intenção à especificação aprovada.
- **Construction:** implementação por Unit, em ciclos curtos chamados Bolts.
- **Operations:** publicação, monitoramento e evolução.
- **Unit:** conjunto coeso de funcionalidades com um objetivo verificável.
- **Bolt:** um ciclo de planejar, implementar, verificar e registrar uma parte da Unit. Deve caber em uma sessão de trabalho e terminar com o repositório íntegro.

## Profundidade adaptativa
`npm run aidlc -- classify` recebe nota de 1 a 3 para complexidade funcional, complexidade técnica, impacto financeiro, risco de segurança, sensibilidade dos dados, impacto operacional e reversibilidade (3 significa difícil de reverter). A nota mais alta define a profundidade.

| Profundidade | Documentos da Inception | Revisão |
| --- | --- | --- |
| LOW | 5 essenciais | Um papel diferente do autor |
| MEDIUM | 11 | Autor, par técnico e QA |
| HIGH | Todos os 14 | Par técnico, QA e segurança obrigatórios |

As listas exatas estão em `governance/policies.json`. Refaça a classificação quando o escopo mudar. Mesmo em LOW, os três gates continuam valendo.

## Gates humanos
| Gate | Quando | O que apresentar |
| --- | --- | --- |
| GATE-1 | Antes de qualquer implementação | Visão, escopo do MVP, arquitetura, stack, principais riscos, Units e critérios de sucesso |
| GATE-2 | Mudança arquitetural relevante, mudança de escopo, decisão irreversível, impacto em dados, exceção de segurança ou funcionalidade crítica | O que muda, por quê, alternativas, impacto e como reverter |
| GATE-3 | Antes de cada versão em produção | Conteúdo da versão, evidências de teste, riscos, plano de deploy e rollback |

Só uma política de implantação automatizada, aprovada antes e registrada como ADR, dispensa o GATE-3.

## Status
| Status | Significado |
| --- | --- |
| NOT_STARTED | Ainda não começou |
| IN_PROGRESS | Em execução |
| BLOCKED | Parada por dependência ou dúvida, com o motivo registrado |
| AWAITING_APPROVAL | Pronta, esperando decisão humana |
| IN_REVIEW | Em revisão por outro papel |
| COMPLETED | Critérios atendidos, com evidência |
| FAILED | Não atingiu os critérios, com o motivo registrado |

## Matriz de revisão
| Entrega | Autor | Revisores |
| --- | --- | --- |
| Visão, personas e roadmap | product-manager | business-analyst, architect |
| Requisitos, histórias e critérios | business-analyst | qa-engineer, architect, designer |
| Experiência e interface | designer | business-analyst, frontend-engineer |
| Arquitetura, dados e Units | architect | security-engineer, devops-sre |
| Código de backend | backend-engineer | architect, security-engineer |
| Código de frontend | frontend-engineer | designer, backend-engineer |
| Testes e evidências | qa-engineer | business-analyst |
| Segurança | security-engineer | devops-sre |
| Pipeline, infraestrutura e release | devops-sre | security-engineer, qa-engineer |
| Documentação | technical-writer | quem implementou |

Em LOW, um revisor da lista basta. Divergência entre papéis vai para o orquestrador e, se mudar escopo, risco ou custo, para a pessoa responsável.

## Definition of Done da Unit
1. Código implementado.
2. Critérios de aceitação atendidos.
3. Testes automatizados executados.
4. Testes relevantes aprovados.
5. Revisão de código realizada por outro papel.
6. Verificações de segurança executadas.
7. Integração validada.
8. Documentação atualizada.
9. Nenhum defeito crítico conhecido.
10. Evidências registradas.

Cada item precisa de evidência em `unit.md`. `npm run validate` recusa uma Unit concluída sem isso.

## Registros
- Atividades: `governance/activities.json`.
- Aprovações e auditoria: `governance/approvals.json` e `governance/audit-log.jsonl`, alterados somente por `tools/aidlc.mjs`.
- Decisões de arquitetura: `decisions/architecture-decision-records/`.
