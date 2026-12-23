# ADR-0001: Harness nativo do Claude Code

- **Status:** SUBSTITUÍDA pela [ADR-0002](0002-adotar-aidlc-workflows.md)
- **Data:** 2026-12-23
- **Decidido por:** Claude, ao executar o passo 1 do plano aprovado por Marcus. Pode ser revista por Marcus.

## Contexto
O prompt mestre pede agentes em `/agents`, regras em `/steering` e gates humanos. O Claude Code carrega agentes de `.claude/agents/`. Regras escritas apenas em texto dependem de o modelo segui-las.

## Alternativas
| Alternativa | Vantagens | Desvantagens |
| --- | --- | --- |
| Só arquivos de texto | Simples | Nada impede código antes do Gate 1 |
| Framework de agentes próprio | Controle total | Muito código para manter antes de haver um produto |
| Recursos nativos do Claude Code com uma ferramenta pequena em Node | Agentes reais e bloqueios automáticos, sem dependências | Ligado ao Claude Code |

## Decisão
- Os agentes ficam em `.claude/agents/`. `/agents` é um link simbólico para essa pasta, para manter a estrutura do prompt mestre.
- A sessão principal é o orquestrador.
- Um hook bloqueia a implementação antes do GATE-1 e os comandos de produção antes do GATE-3.
- `tools/aidlc.mjs` registra atividades, aprovações e auditoria. O CI repete a validação.
- O produto é construído neste mesmo repositório, como pede a estrutura do prompt mestre.

## Consequências
- As aprovações ficam no Git e podem ser conferidas.
- Os bloqueios são uma proteção contra erro, não contra má-fé. O hook reconhece escritas por ferramentas de edição e comandos conhecidos, mas um script pode escrever arquivos sem que ele perceba. O CI detecta depois código criado antes do GATE-1.
- Os hooks só rodam em uma pasta marcada como confiável. Alguns ambientes, como certas sessões na nuvem, ignoram os hooks do repositório. Neles continuam valendo as regras de permissão (`deny` e `ask`), as instruções e o CI, mas o bloqueio de código antes do GATE-1 não é imediato.
- A auditoria detecta edição manual, mas não prova a identidade de quem aprovou.
- No Windows sem suporte a links simbólicos, `/agents` aparece como um arquivo de texto. Os agentes continuam funcionando.
