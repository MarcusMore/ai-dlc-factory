---
name: aidlc-construction
description: Constrói uma Unit aprovada do AI-DLC em Bolts, com design, código, testes, revisão, segurança e evidências. Use depois da aprovação do GATE-1.
argument-hint: "[UNIT-001]"
---
# Construction

Unit pedida: $ARGUMENTS (se estiver vazio, use a próxima Unit pendente de `docs/units-backlog.md` cujas dependências estejam concluídas).

Confira primeiro com `npm run status` se o GATE-1 está aprovado. Se não estiver, use `/aidlc-inception`.

## 1. Design da Unit
1. Crie o branch `unit/001-nome-curto`.
2. `architect` preenche `design.md`: domínio, componentes, fluxos e contratos em `specs/api/`. `designer` cuida da interface, se houver.
3. `qa-engineer` confere se os critérios são testáveis. `security-engineer` avalia acesso e dados.
4. Mudança relevante na arquitetura ou no escopo: peça o GATE-2 antes de continuar.

## 2. Planejamento
1. Preencha `tasks.md` com tarefas pequenas, arquivos, testes e critérios.
2. Agrupe as tarefas em Bolts e registre as atividades com `activity:new`.

## 3. Bolts
Para cada Bolt:
1. **Planejar:** confirme o objetivo e o estado do repositório.
2. **Implementar:** acione `backend-engineer` e `frontend-engineer`. Em paralelo, só se não tocarem nos mesmos arquivos.
3. **Verificar:** execute testes, tipos, análise estática e verificação de dependências. Corrija a causa das falhas.
4. **Registrar:** atualize atividades, `tasks.md` e a tabela de Bolts, e faça o commit.

Se um Bolt falhar três vezes pelo mesmo motivo, marque `BLOCKED`, explique a causa e reveja o design.

## 4. Integração e conclusão
1. Execute a regressão e valide os contratos.
2. Faça a revisão de código e a de segurança com papéis diferentes de quem implementou.
3. `qa-engineer` registra `reports/test-reports/<UNIT>.md`, com um teste por critério de aceitação.
4. `technical-writer` atualiza a documentação e o `CHANGELOG.md`.
5. Marque cada item da Definition of Done com a evidência, mude o status da Unit para `COMPLETED` e rode `npm run validate`.
6. Atualize `reports/construction-report.md` e apresente à pessoa o que funciona, como testar e o que ficou pendente. Funcionalidade crítica exige o GATE-2.
