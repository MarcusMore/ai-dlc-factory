# Piloto: painel de custos das obras

**Pedido de Marcus:** "quero fazer um painel onde eu consiga controlar os custos dos predios que estou construindo".

O piloto responde se o aidlc-workflows resolve as duas dores, perder o contexto entre conversas e desenvolver devagar, antes de levá-lo a outros projetos.

## Roteiro
1. Conduzir a descoberta com `/aidlc` até aprovar o escopo da primeira versão.
2. Construir uma primeira parte pequena e utilizável, com o plano de código aprovado e testes.
3. Interromper cinco vezes: fechar o Claude, abrir uma conversa nova e escrever só `/aidlc`.
4. Publicar apenas depois do Gate 3, se houver o que publicar.

Use dados fictícios nos testes. Os custos reais entram só depois de definidos o acesso e o local onde ficam guardados.

## O que medir
| Medida | Como | Resultado |
| --- | --- | --- |
| Tempo de ciclo | Do pedido ao teste aprovado, em horas, com `/aidlc-session-cost` | |
| Interrupções | Quantas vezes Marcus precisou responder ou aprovar | |
| Aprovações sem valor | Quantas ele teria dispensado | |
| Consumo | O que o comando `/usage` do Claude mostrar antes e depois | |

| Retomada | Precisou explicar de novo? | O que faltou |
| --- | --- | --- |
| 1 | | |
| 2 | | |
| 3 | | |
| 4 | | |
| 5 | | |

**Meta das retomadas:** cinco em cinco sem nova explicação. A meta de velocidade sai desta primeira medição, porque ainda não há referência anterior.

## Em aberto
Perguntas para a descoberta, uma ou duas por vez: onde os custos são controlados hoje, quantos prédios, quem vai usar, quais decisões o painel precisa apoiar, se há orçamento previsto para comparar e onde Marcus quer acessar.
