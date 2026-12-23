# AI-DLC Factory

Complemento em português para o [aidlc-workflows](https://github.com/awslabs/aidlc-workflows) da AWS, que conduz o desenvolvimento com agentes no Claude Code. O motor, os agentes e as etapas são da AWS. Este repositório acrescenta:

- **As regras do prompt mestre:** idioma, os três gates, rastreabilidade, evidência e documentação, em [`complemento/regras.md`](complemento/regras.md).
- **Aprovação do plano antes do código em todos os perfis**, inclusive no `express`, que viria sem ela.
- **Confirmação obrigatória** para comandos conhecidos de produção e destrutivos, em [`complemento/configuracao.json`](complemento/configuracao.json).

## Instalar no Windows
Você precisa de uma conta paga do Claude (Pro, Max, Ultra, Team, Enterprise ou Console). Use o PowerShell normal, não como administrador.

1. Instale o [Git para Windows](https://git-scm.com/downloads/win) e o [Node.js](https://nodejs.org) 20.11 ou mais novo. O Node só é usado pelo instalador deste complemento.
2. Instale o Claude Code e o aidlc:
   ```powershell
   irm https://claude.ai/install.ps1 | iex
   irm https://github.com/awslabs/aidlc-workflows/releases/download/v2.12.0/install.ps1 | iex
   ```
3. Abra um novo PowerShell, baixe este repositório e configure o seu projeto, que já deve ser um repositório Git:
   ```powershell
   git clone https://github.com/MarcusMore/ai-dlc-factory.git
   node ai-dlc-factory\instalar.mjs C:\caminho\do\seu-projeto
   ```

No Mac e no Linux, troque o passo 2 por:
```bash
curl -fsSL https://claude.ai/install.sh | bash
curl -fsSL https://github.com/awslabs/aidlc-workflows/releases/download/v2.12.0/install.sh | sh
```

## Usar
Na pasta do projeto, rode `claude`, aceite confiar na pasta e escreva `/aidlc` seguido do que você quer construir.

| Para | Escreva |
| --- | --- |
| Continuar de onde parou, em qualquer conversa | `/aidlc` |
| Ver a situação | `/aidlc --status` |
| Fazer uma mudança pequena | `/aidlc-express` e a descrição |
| Ver duração e etapas do trabalho | `/aidlc-session-cost` |
| Conferir a instalação, no terminal | `aidlc doctor` |

Alguns botões aparecem em inglês: `Approve` aprova e `Request Changes` pede ajustes.

Guarde no Git as pastas `.claude` e `aidlc` e os arquivos `.gitattributes` e `.gitignore`. É na pasta `aidlc` que ficam as decisões e o ponto em que o trabalho parou.

## Atualizar
Rode o instalador de novo para receber mudanças deste complemento. Ele troca apenas os trechos marcados com `ai-dlc-factory` e mantém o que você escreveu. A versão do aidlc é fixa: para subir, mude `VERSION` em `instalar.mjs` e a versão no teste automático, e só adote se os testes passarem.

## Remover
Siga [Remove AI-DLC from a Project](https://github.com/awslabs/aidlc-workflows/blob/v2.12.0/docs/guide/18-install-and-lifecycle.md#remove-ai-dlc-from-a-project). Depois, em `.claude/settings.json`, apague a lista `ask` e a variável `CLAUDE_CODE_USE_POWERSHELL_TOOL`.

## Limites conhecidos
- **As aprovações dependem de hooks.** Eles só funcionam em uma pasta confiável, no seu computador. Nas sessões de nuvem deste projeto, eles não rodam.
- **A lista de confirmação reconhece comandos conhecidos.** Um script próprio que publica em produção não é reconhecido. Acrescente o comando dele à lista. A proteção principal continua sendo não deixar credenciais de produção no ambiente de desenvolvimento.
- **No Windows, o Git para Windows é obrigatório.** O bloqueio do aidlc só observa a ferramenta Bash, então o complemento desliga a ferramenta PowerShell do Claude.
- **Os registros guardam suas respostas e decisões.** Use repositórios privados e não coloque dados sensíveis nas conversas.
- **Ainda não houve uso completo com um modelo real.** Qualidade, custo e ganho de tempo serão medidos no [piloto](docs/piloto.md).

## Documentos
- [Plano de adoção](docs/plano-de-adocao.md) e [roteiro do piloto](docs/piloto.md)
- [Decisões](decisions/registro.md) e [diagnóstico inicial](docs/diagnostico.md)

A fábrica própria, criada antes desta escolha, está no histórico do Git, no commit `51d76af`.
