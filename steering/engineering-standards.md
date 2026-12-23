# Padrões de engenharia

Valem para qualquer stack. As regras específicas da linguagem entram aqui depois que a stack for aprovada no Gate 1.

## Código
- Prefira a solução mais simples que atende à especificação. Não construa para um futuro hipotético.
- Siga os padrões já existentes no repositório antes de criar outro.
- Use nomes que expliquem a intenção. Comente o motivo, não o que o código já diz.
- Valide a entrada nas bordas do sistema e trate erros de forma explícita.
- Remova código morto. Não deixe `TODO` sem uma atividade registrada.

## Mudanças
- Uma mudança, um objetivo. Refatoração e comportamento novo vão em commits separados.
- Mensagens de commit no imperativo, com a Unit: `UNIT-001: valida o e-mail no cadastro`.
- Trabalhe em um branch por Unit, `unit/001-nome-curto`, e integre com frequência.
- Atualize teste, especificação e documentação na mesma mudança.

## Dependências
- Adicione somente com justificativa. Confira manutenção, licença e vulnerabilidades.
- Fixe versões com o arquivo de lock.

## Comandos do projeto
A preencher após o Gate 1: instalar, executar, testar, verificar tipos, analisar o código e gerar o build.
