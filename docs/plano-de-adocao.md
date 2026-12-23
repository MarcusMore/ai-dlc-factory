# Plano de adoção do aidlc-workflows

> Aprovado por Marcus em 2026-12-23. Substitui os passos 2 a 4 do plano original. Base da decisão: [ADR-0002](../decisions/architecture-decision-records/0002-adotar-aidlc-workflows.md).

## 1. Converter o nosso repositório em complemento
- Retirar os agentes, os comandos, os modelos e a ferramenta de governança que passam a ser duplicados.
- Escrever as regras do prompt mestre nos arquivos de memória do aidlc-workflows: seus gates, documentação, rastreabilidade e idioma.
- Exigir confirmação para comandos de produção e destrutivos. A proposta era um hook; os testes mostraram que regras de permissão do Claude Code resolvem com menos peças.
- Escrever um guia curto de instalação, com a versão 2.12.0 fixada.

**Pronto quando** uma instalação limpa passar no `aidlc doctor` e os testes passarem no Linux e no Windows. Feito em um branch, para revisão antes de chegar ao `main`.

## 2. Rodar um piloto real
- Instalar no computador de Marcus (Windows), em um projeto novo: o painel de custos das obras. Roteiro em [piloto.md](piloto.md).
- Levar uma mudança pequena do pedido ao teste, em um perfil curto e com aprovação do plano de código ligada.
- Interromper de propósito e retomar em conversas novas.

**Pronto quando** a mudança estiver concluída com testes. São medidos o tempo de ciclo, as interrupções e quantas retomadas dispensaram nova explicação, em cinco tentativas.

## 3. Ajustar e adotar nos outros projetos
- Corrigir as regras com o que o piloto mostrar e escolher o perfil padrão.
- Decidir com os números se o ganho compensa. Se não compensar, rever a escolha.

**Pronto quando** Marcus aprovar o padrão e ele estiver instalado no segundo projeto.

## Gates
| Gate | Momento | O que será decidido |
| --- | --- | --- |
| GATE-1 | Aprovado em 2026-12-23 | Este plano e o projeto piloto |
| GATE-2 | Aprovado em 2026-12-23 | Levar a conversão para o `main` |
| GATE-3 | Antes de publicar algo do piloto | A versão que vai para produção |
