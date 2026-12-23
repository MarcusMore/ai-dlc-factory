---
phase: INCEPTION
owner: product-manager
reviewers: architect, business-analyst
status: IN_PROGRESS
---
# Relatório da Inception

> Resumo para a decisão do GATE-1. Deve caber em uma leitura de cinco minutos.

## Diagnóstico inicial

Validado por Marcus em 2026-12-23, com a escolha de **adotar o aidlc-workflows da AWS**. Ver a [ADR-0002](../decisions/architecture-decision-records/0002-adotar-aidlc-workflows.md). Profundidade MEDIUM: a fábrica executa comandos dentro de outros repositórios, então complexidade, segurança e operação receberam nota 2.

### Entendimento da intenção
Marcus quer um ambiente em que agentes de IA assumam o trabalho de engenharia, da ideia à operação, enquanto ele decide a direção e os pontos críticos. O primeiro produto da fábrica é ela mesma, e o primeiro usuário é Marcus.

### Problema identificado
Marcus relatou dois problemas:

1. **O contexto se perde entre conversas.** Decisões e o ponto em que o trabalho parou não chegam à conversa seguinte.
2. **O desenvolvimento é lento.** A causa ainda não foi medida. A hipótese é que parte da lentidão venha do primeiro problema: explicar de novo, refazer e corrigir o que foi feito sem contexto.

A base publicada hoje ajuda pouco nos dois. Ela mostra a situação ao abrir uma sessão, mas não registra onde o trabalho parou. Ela também só funciona dentro do próprio repositório.

### Oportunidade de negócio
Retomar qualquer projeto de onde parou e levar mudanças pequenas até o fim com poucas intervenções. O ganho esperado é tempo de Marcus. Ainda não há valor medido, então nenhum número é prometido aqui.

**Já existe uma alternativa pronta.** A AWS mantém o [aidlc-workflows](https://github.com/awslabs/aidlc-workflows), aberto (licença MIT-0) e compatível com o Claude Code.

| | Fábrica própria | aidlc-workflows |
| --- | --- | --- |
| Tamanho | 11 agentes, 3 fases, 4 comandos | 14 agentes, 5 fases, 33 etapas |
| Aderência ao prompt mestre | Direta | Parcial, exige adaptação |
| Contexto entre conversas | A construir | Tem estado persistente e trilha de auditoria |
| Código antes da aprovação | Bloqueado por hook, em pasta confiável | Bloqueado por hook até o plano de código ser aprovado (corrigido após o teste) |
| Manutenção | Nossa | Da AWS |
| Maturidade | Base publicada hoje, sem uso real | Versão 2.12, atualizada em 2026-12-23, com cerca de 6,8 mil estrelas no GitHub |

A comparação vem da documentação. O aidlc-workflows ainda não havia sido testado quando ela foi escrita. O teste de 2026-12-23 corrigiu a linha sobre bloqueio de código, que subestimava a ferramenta.

**Recomendação original, não escolhida:** seguir com a fábrica própria, enxuta e focada nos dois problemas, usando o projeto da AWS como referência. Ela já segue o prompt mestre e é pequena o bastante para ser mantida por uma pessoa. Se o piloto não mostrar melhora nos dois problemas, a adoção do aidlc-workflows volta à mesa.

### Hipóteses iniciais
| Hipótese | Como confirmar |
| --- | --- |
| Um registro curto de onde o trabalho parou, lido no início de cada sessão, evita explicar de novo | Abrir cinco sessões novas no piloto e contar quantas exigiram nova explicação |
| Parte da lentidão vem de retrabalho e falta de contexto | Medir o tempo de ciclo e o retrabalho no piloto |
| Um fluxo curto para mudanças simples acelera sem perder controle | Comparar mudanças simples no fluxo curto e no completo |
| Marcus quer usar a fábrica em mais de um repositório | Perguntar a Marcus |

### Perguntas em aberto
1. Em qual projeto real faremos o piloto?
2. Em que parte do trabalho a lentidão mais pesa: entender o que fazer, escrever, testar ou publicar?
3. Onde Marcus usa o Claude Code: no computador, na nuvem ou nos dois? Isso define como os bloqueios funcionam.
4. Há limite de gasto com IA? Vários agentes em paralelo consomem mais.

### Proposta de MVP
Com a adoção do aidlc-workflows, a retomada, o fluxo expresso e a instalação já vêm prontos. O plano atualizado está em [workflow-plan.md](../docs/workflow-plan.md). O texto abaixo registra a proposta original.

**Objetivo:** Marcus instala a fábrica em um projeto real, conclui uma mudança pequena de ponta a ponta e retoma o trabalho em outra conversa sem explicar tudo de novo.

| Entra | Problema que ataca |
| --- | --- |
| Retomada: ao encerrar, a fábrica registra o que foi feito, as decisões, as pendências e o próximo passo. Ao abrir, a nova sessão lê esse registro | Contexto |
| Fluxo expresso para mudanças de baixo risco: uma especificação de uma página, uma aprovação e testes | Lentidão |
| Pacote instalável em qualquer repositório, no formato de plugin do Claude Code | Os dois |
| Medição do tempo de ciclo e das retomadas | Os dois |

**Fica fora agora:** painel visual, uso por várias pessoas, outras ferramentas de IA e deploy automático em produção.

**Critérios de sucesso propostos:** cinco retomadas em cinco sem nova explicação, e uma mudança real concluída com evidências. A meta de velocidade será definida depois da primeira medição.

### Riscos iniciais
| Risco | Impacto | Mitigação |
| --- | --- | --- |
| O processo deixar o trabalho mais lento | Alto | Fluxo expresso e medição desde o piloto |
| Refazer o que a AWS já oferece | Alto | MVP restrito aos dois problemas e revisão da escolha após o piloto |
| Bloqueios inativos na nuvem ou em pasta não confiável | Médio | Avisar no início da sessão, manter o CI e avaliar se o plugin resolve |
| Registro de contexto desatualizado levar a decisões erradas | Médio | Registro curto, com data, conferido contra o repositório |
| Custo de vários agentes | Médio | Acionar só os papéis necessários e medir o uso |
| A fábrica alterar um repositório importante | Médio | Trabalhar em branch e instalar sem sobrescrever arquivos |

**Observação de governança:** a base foi criada no passo 1 do plano que Marcus aprovou, como preparação do harness, antes deste GATE-1. Como a fábrica é o próprio produto, o bloqueio automático não cobre os arquivos dela. Nenhuma funcionalidade do MVP será implementada antes do GATE-1.

### Próximos passos da Inception
1. Marcus aprova o plano de adoção e escolhe o projeto piloto.
2. O repositório é convertido e o piloto começa.

## Para decidir no GATE-1
### Visão do produto

### Escopo do MVP

### Arquitetura proposta

### Stack tecnológica

### Principais riscos

### Units planejadas

### Critérios de sucesso
