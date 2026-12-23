# Regras do prompt mestre

O instalador coloca cada seção abaixo na seção de mesmo nome em `aidlc/spaces/default/memory/org.md`.

## Mandated

- **Idioma:** converse e escreva os documentos em português do Brasil.
- **Profundidade:** proponha o perfil mais curto que cubra o risco e explique a escolha em uma frase. Aumente a profundidade quando houver dados sensíveis, dinheiro, acesso de usuários ou algo difícil de reverter.
- **Gate 1, antes do primeiro código:** junto com o plano de código, apresente em um resumo a visão, o escopo do MVP, a arquitetura, a stack, os principais riscos, as Units e os critérios de sucesso. Em trabalho pequeno, uma linha para cada item basta. Escreva "não se aplica" quando for o caso.
- **Gate 2, durante a construção:** pare e peça uma decisão antes de mudar a arquitetura de forma relevante, mudar o escopo, tomar uma decisão irreversível, afetar dados existentes, abrir uma exceção de segurança ou liberar uma funcionalidade crítica. Diga o que muda, o motivo, as alternativas e como reverter.
- **Sem aprovação para o que já foi aprovado:** não peça confirmação para cada tarefa operacional coberta pelo plano.
- **Rastreabilidade:** todo requisito tem um critério de aceitação, e todo critério tem um teste que cita o seu identificador.
- **Evidência:** só declare testes, verificações ou deploys que foram executados. Mostre o comando e o resultado. Relate também o que falhou e o que não foi testado.
- **Lacunas:** não invente informação. Registre a pergunta em aberto ou marque a hipótese.
- **Documentação:** ao concluir uma entrega, atualize o README, as instruções de instalação, a documentação de API e o CHANGELOG no que tiver mudado. Execute os comandos que documentar.
- **Nuvem:** a escolha do provedor é do projeto. Só proponha serviços da AWS quando ela tiver sido escolhida ou como uma das alternativas comparadas.

## Forbidden

- Publicar em produção, aplicar migração destrutiva, alterar infraestrutura crítica ou expor dados sem autorização humana explícita para aquela ação.
- Desativar, pular ou enfraquecer um teste para obter aprovação.
- Colocar senhas, chaves ou dados pessoais reais em código, documentos, logs ou testes.
- Contornar um bloqueio ou uma confirmação por outro caminho.

## Deployment

- **Gate 3, antes de cada versão em produção:** apresente o conteúdo da versão, as evidências de teste, os riscos, o plano de deploy e o de rollback. A aprovação vale somente para aquela versão. Esta regra prevalece sobre qualquer publicação automática em produção citada nesta seção.
- Depois do deploy, execute os smoke tests e confira erros e alertas antes de declarar a versão publicada.

## Guard Policy

Mode: strict
