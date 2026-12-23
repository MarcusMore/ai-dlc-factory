# ADR-0002: Adotar o aidlc-workflows da AWS

- **Status:** ACEITA. Substitui a ADR-0001
- **Data:** 2026-12-23
- **Decidido por:** Marcus, no cartão de decisão do diagnóstico inicial

## Contexto
Marcus quer resolver a perda de contexto entre conversas e a lentidão no desenvolvimento. O [aidlc-workflows](https://github.com/awslabs/aidlc-workflows) já implementa o AI-DLC para o Claude Code, com licença MIT-0.

## O que foi testado
Versão 2.12.0, instalada em uma pasta isolada em 2026-12-23. Os hooks foram chamados diretamente, sem um modelo real.

| Verificação | Resultado |
| --- | --- |
| Instalação e configuração de um projeto novo | Funcionou. `aidlc doctor`: 0 problemas |
| Configuração sobre uma cópia da nossa base | Funcionou e manteve as nossas configurações |
| Sessão nova com trabalho em andamento | Recebeu fase, etapa, último passo e próxima ação |
| Clone do repositório | Mostrou o trabalho pendente e onde parou |
| Escrever código antes de aprovar o plano, na etapa Code Generation | Bloqueado para edição, comando de shell e agente |
| Escrever código na etapa de requisitos | Não foi bloqueado no teste, feito antes de vincular a sessão. A documentação do hook diz que ele só atua na etapa Code Generation |
| Comandos de produção | Nenhum bloqueio específico encontrado no código |

Não foi testado: o fluxo completo com um modelo real, a qualidade das entregas, o custo e o ganho de velocidade.

## Cobertura do prompt mestre
| Prompt mestre | aidlc-workflows | Situação |
| --- | --- | --- |
| Orquestrador | Condutor do `/aidlc`, com um motor que decide a próxima etapa | Coberto |
| Product Manager e Business Analyst | `aidlc-product-agent` | Coberto, em um só papel |
| UX/UI, Architect e QA | `design`, `architect` e `quality` | Coberto |
| Backend e Frontend | `aidlc-developer-agent` | Coberto, em um só papel |
| Security | `devsecops` e `compliance` | Coberto |
| DevOps & SRE | `pipeline-deploy` e `operations` | Coberto |
| Technical Writer | Sem papel próprio | Complementar com uma regra |
| Inception, Construction e Operations | Cinco fases: inclui Initialization e Ideation | Coberto |
| Execução adaptativa | 11 perfis, do `express` ao `enterprise` | Coberto |
| Gate 1 | Aprovação por etapa e bloqueio de código sem plano aprovado, exceto em `express` e `poc` | Coberto, com configuração |
| Gate 2 | Aprovação por etapa | Complementar com uma regra |
| Gate 3 | Aprovação na etapa de deploy, sem bloqueio específico | Complementar com confirmação obrigatória |
| Contexto persistente e auditoria | Estado e auditoria em `aidlc/`, no Git | Coberto |
| Aprendizado entre ciclos | Regras gravadas em `aidlc/spaces/default/memory/` | Coberto |
| Métricas de entrega e de produto | Resumo de duração e etapas | Parcial |

## Decisão
Usar o aidlc-workflows como base, na versão 2.12.0 fixada. Da nossa base ficam só os complementos: as regras do prompt mestre, escritas nos arquivos de memória dele, e a confirmação obrigatória de comandos de produção e destrutivos. Os 11 agentes, os quatro comandos, os modelos e a ferramenta de governança são retirados, para não haver dois processos concorrentes.

### Ajuste feito na conversão
A decisão previa um hook para produção e comandos destrutivos. Ele foi trocado por regras `ask` nas permissões do Claude Code. Nos testes, elas pediram confirmação até no modo que dispensa permissões e em uma pasta ainda não confiável, casos em que o hook não ajudaria. A lista reconhece comandos conhecidos, não toda forma possível de publicar.

No Windows, o Claude Code também pode usar a ferramenta PowerShell. O bloqueio do aidlc-workflows só observa a ferramenta Bash, então o complemento desliga a PowerShell e exige o Git para Windows, que traz o Bash.

## Consequências
- A AWS mantém o motor. Atualizações são escolhidas por nós, com teste antes.
- São cerca de 16 MB de arquivos em cada projeto.
- Conversa e documentos seguem o idioma de quem usa. Alguns botões ficam em inglês, como `Approve` e `Request Changes`.
- Há um agente voltado à AWS. Se o projeto usar outra nuvem, isso precisa estar nas regras.
- Os registros ficam no repositório, com respostas e decisões. Em um repositório público, eles também ficam públicos.
- As aprovações dependem de hooks, que não rodam nas sessões de nuvem deste projeto. O uso deve ser no computador de Marcus.
- Para reverter, basta remover `.claude/`, `aidlc/` e os blocos marcados. A nossa base continua no histórico do Git.
