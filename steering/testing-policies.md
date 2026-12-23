# Políticas de teste

- Cada critério de aceitação tem pelo menos um teste, com o identificador no nome: `CA-001: recusa e-mail inválido`.
- Testes unitários cobrem regras de domínio. Testes de integração cobrem banco, APIs e contratos. Testes end-to-end cobrem as jornadas críticas.
- Cubra erro, limite, permissão e estado vazio, além do caminho feliz.
- Correção de defeito começa com um teste que o reproduz.
- Testes são determinísticos e independentes. Teste instável é defeito.
- Não desative, pule nem afrouxe um teste para obter aprovação.
- A meta de cobertura é definida por projeto, no Gate 1. Cobertura mostra o que não foi testado, não prova qualidade.

## Evidência
O relatório em `reports/test-reports/` traz comando, versão do código (commit), data, totais, falhas e o que não foi testado. Só entra o que foi executado.
