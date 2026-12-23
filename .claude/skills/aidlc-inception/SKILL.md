---
name: aidlc-inception
description: Conduz a Inception do AI-DLC, da descoberta da intenção de negócio até o pedido de aprovação do GATE-1. Use para um produto novo ou uma mudança grande de escopo.
argument-hint: "[ideia ou problema]"
---
# Inception

Ponto de partida informado pela pessoa: $ARGUMENTS

Objetivo: transformar a intenção em uma especificação clara o bastante para construir. Nenhum código de produto é escrito nesta fase.

## 1. Descoberta da intenção
1. Leia `steering/project-context.md` e aproveite o que já foi respondido.
2. Converse em rodadas de uma ou duas perguntas, na ordem que fizer sentido: problema, usuários, resultado esperado, funcionalidade principal, restrições (tecnologia, dinheiro, prazo, regulação) e referências.
3. Se a pessoa não souber responder, ofereça uma hipótese e marque-a como hipótese.
4. Registre os fatos confirmados em `steering/project-context.md`, com origem e data.
5. Pare de perguntar quando der para escrever o diagnóstico. O resto vira pergunta em aberto.

## 2. Diagnóstico inicial
1. Classifique com `npm run aidlc -- classify` e explique a nota em uma frase.
2. Preencha "Diagnóstico inicial" em `reports/inception-report.md` com os oito itens.
3. Apresente o diagnóstico e **pare**. Só avance depois da validação da pessoa.

## 3. Mob Elaboration
1. Registre as atividades e acione os papéis: `product-manager`, `business-analyst`, `architect`, `security-engineer`, `qa-engineer`, `devops-sre` e, se houver interface, `designer`. Em LOW, use só os necessários.
2. Produza os documentos exigidos para a profundidade (`required_docs` em `governance/policies.json`), nesta ordem de dependência: visão, requisitos, critérios de aceitação, arquitetura e dados, segurança e riscos, Units e plano.
3. Faça a revisão cruzada da matriz em `steering/workflow-rules.md`. Reúna as dúvidas e leve à pessoa somente as que mudam escopo, custo ou risco.
4. Atualize o `status` no início de cada documento: `IN_PROGRESS`, `IN_REVIEW` depois de pronto e `COMPLETED` depois do gate.

## 4. GATE-1
1. Confira a rastreabilidade: todo objetivo tem requisito, todo requisito do MVP tem critério e Unit.
2. Preencha "Para decidir no GATE-1" em `reports/inception-report.md`.
3. Rode `npm run validate` e `npm run aidlc -- gate:request GATE-1 --ref inception --subject "..." --by orchestrator`.
4. Apresente visão, MVP, arquitetura, stack, riscos, Units e critérios de sucesso, com a sua recomendação. **Pare e aguarde.**
5. Com a resposta clara da pessoa, registre `gate:approve` ou `gate:reject`. Se aprovado, crie as Units com `unit:new` e complete as seções "a preencher após o Gate 1" em `steering/`.
