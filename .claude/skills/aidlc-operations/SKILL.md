---
name: aidlc-operations
description: Prepara, publica e acompanha uma versão no AI-DLC, com GATE-3, rollback, monitoramento e melhoria contínua. Use quando houver Units concluídas para publicar ou um produto em operação.
argument-hint: "[versão, por exemplo v1.0.0]"
---
# Operations

Versão: $ARGUMENTS

## 1. Preparar a versão
1. Confirme que todas as Units incluídas estão `COMPLETED` e que `npm run validate` passa.
2. `devops-sre` completa o runbook, o monitoramento e o rollback em `operations/`, e confere dependências e configuração.
3. Ensaie o deploy e o rollback em um ambiente que não seja de produção. Registre o tempo medido.
4. `security-engineer` e `qa-engineer` confirmam que não há achado crítico ou alto aberto.

## 2. GATE-3
1. Crie `reports/release-reports/<versão>.md` a partir do modelo.
2. Rode `npm run aidlc -- gate:request GATE-3 --ref <versão> --subject "..." --by orchestrator`.
3. Apresente conteúdo, evidências, riscos, plano de deploy e rollback. **Pare e aguarde.** A aprovação vale somente para essa versão.

## 3. Publicar
1. Confira que a versão aprovada é a que será publicada.
2. Siga o runbook e execute os smoke tests.
3. Se uma condição de rollback ocorrer, siga `operations/rollback-plan.md` e avise a pessoa.

## 4. Validar e melhorar
1. Observe erros, performance e indicadores de negócio. Registre os valores medidos em `reports/metrics.md`.
2. Transforme feedback e problemas em novas Units, por prioridade.
3. Registre os aprendizados em `steering/project-context.md`, proponha ajustes nas regras e reinicie o ciclo com `/aidlc-inception`.
