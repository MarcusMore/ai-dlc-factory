# Regras de arquitetura

- Toda escolha estrutural responde a um requisito identificado. Sem requisito, não entra.
- Comece com o menor número de partes implantáveis. Separe serviços apenas por uma necessidade demonstrada.
- Regras de domínio não dependem de framework, banco ou interface.
- Contratos entre partes são escritos em `specs/api/` antes da implementação. Mudança incompatível exige versão nova e revisão.
- Cada dado tem um único dono. As migrações são versionadas e, sempre que possível, reversíveis.
- Integrações externas têm tempo limite, repetição controlada e comportamento definido em caso de falha.
- Configuração vem do ambiente, não do código.
- Decisão difícil de reverter vira ADR, com alternativas e consequências.

## Decisões da stack
A preencher após o Gate 1, com o link para cada ADR.
