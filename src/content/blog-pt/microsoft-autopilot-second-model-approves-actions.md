---
title: "O Autopilot da Microsoft deixa um segundo modelo de IA aprovar as próprias ações. E esse revisor ainda não tem ajuste"
description: "O Autopilot, agente pessoal sempre ligado da Microsoft, está chegando aos clientes Frontier. Ele envia, compartilha e apaga sem pedir confirmação a cada passo, e quem decide é outro modelo, sem nenhuma configuração para o admin. O que preparar antes de ligar."
pubDate: "2026-11-30T23:45:00.000Z"
tags: ["microsoft", "copilot", "autopilot", "agents", "governance"]
---

A maioria das demos de agentes ainda termina com alguém clicando em "aprovar" a cada passo. O Autopilot é a aposta da Microsoft de que isso não escala.

No Ignite, em 17 de novembro, a Microsoft anunciou que [o Autopilot começou a chegar aos clientes Frontier](https://www.microsoft.com/en-us/copilot/blog/2026/11/17/copilot-at-microsoft-ignite-expanding-whats-possible-with-intelligence-built-for-work/). É um agente pessoal dentro do Microsoft Copilot que roda na nuvem e continua trabalhando depois que você fecha o notebook. Em 24 de novembro entrou em public preview para o Autopilot o [Microsoft 365 Resources for Agents](https://learn.microsoft.com/en-us/office365/servicedescriptions/office-365-platform-service-description/microsoft-365-resources-for-agents), a parte que dá a cada Autopilot conta, caixa de e-mail, agenda e OneDrive próprios, cobrados em Copilot Credits.

As demos são caprichadas. A documentação é mais útil: ela diz exatamente quem decide quando o agente age sem você.

## O que é o Autopilot

Segundo a [visão geral no Microsoft Learn](https://learn.microsoft.com/en-us/copilot/autopilot/overview), o Autopilot tem "identidade de trabalho, memória, computador e espaço de trabalho próprios". Cada pessoa pode ter um. Você descreve resultados e rotinas em linguagem natural, e ele trabalha no Teams, Outlook, OneDrive e SharePoint dentro das suas permissões. Ele não amplia os dados que você já acessa.

No [vídeo do Microsoft Mechanics](https://techcommunity.microsoft.com/blog/microsoftmechanicsblog/introducing-autopilot-your-personal-and-proactive-agent/4575030), o Autopilot da demo monta um relatório de despesas a partir dos recibos que estão na caixa de entrada, preenche um formulário web num Remote Computer e pergunta antes de enviar. Numa conversa do Teams, ele escreve um documento de decisão e marca uma reunião com o grupo. Ele aparece no organograma, subordinado ao dono.

Ou seja, não é uma janela de chat. É um colega com caixa de e-mail que age por agenda.

## O trecho para ler duas vezes: quem aprova

O Autopilot não pergunta a cada passo. A página da Microsoft sobre [como o Autopilot revisa ações](https://learn.microsoft.com/en-us/copilot/autopilot/approval) explica que um segundo modelo de IA revisa cada ação antes de ela rodar. Esse modelo compara a ação com o que você pediu, incluindo os passos que o pedido claramente implica e os limites que você colocou, como "só visualizar" ou "não envie ainda".

As regras, segundo essa página:

- **Ler, buscar e rascunhar** roda direto. Uma pequena parte passa por checagem por amostragem.
- **Enviar, compartilhar, apagar ou alterar** e-mails, agendas, arquivos, chats ou conteúdo em outros apps, e criar ou mudar automações, fica a cargo do revisor. Se a ação bate com o pedido, ela roda, sem cartão de aprovação.
- **Pagamentos e outros passos sensíveis no navegador** sempre pedem sua aprovação, mesmo que você tenha pedido a ação.

Dois detalhes são bom design. Só as suas mensagens contam como pedido: instruções dentro de um e-mail, documento ou página web não autorizam nada, mesmo que digam vir de você. É uma resposta direta a prompt injection. E se você não responder ao cartão de aprovação antes de ele expirar, a ação não roda.

O detalhe que deveria orientar o seu rollout é esta frase:

> "There are no user or administrator settings for the automatic review system in this release."

Ou seja: nesta versão não há configuração nenhuma, nem para o usuário nem para o admin. Não dá para deixar o revisor mais rígido para o time financeiro, nem exigir um clique humano em todo e-mail externo. O [guia do admin](https://learn.microsoft.com/en-us/copilot/autopilot/admin-configure) admite que o Autopilot pode interpretar um pedido de forma mais ampla do que a pretendida, e que um pedido para limpar arquivos antigos de projeto pode afetar mais conteúdo do que o usuário espera. O próprio assistente de ativação mostra um aviso de que o Autopilot pode agir sem confirmação a cada passo.

## O que você controla

Os controles existem. Só que ficam em volta do agente, não dentro do revisor.

**Quem recebe.** O Autopilot vem desligado. O [guia do admin](https://learn.microsoft.com/en-us/copilot/autopilot/admin-configure) lista três passos obrigatórios: incluir os usuários no Frontier, criar uma política de gastos que cubra o Autopilot e ativar o agente Autopilot (Frontier) no Microsoft 365 admin center. Só ligar o Frontier não faz nada.

**Quanto pode gastar.** O Autopilot é cobrado por uso em Copilot Credits. A política de gastos permite limite mensal, limite por usuário, ou os dois, além de alertas por e-mail. Além do uso, o [Resources for Agents](https://learn.microsoft.com/en-us/office365/servicedescriptions/office-365-platform-service-description/microsoft-365-resources-for-agents) cobra 100 Copilot Credits por agente por mês pela conta, caixa de e-mail e armazenamento. Uma armadilha da documentação: se o usuário não estiver coberto, ou se a política ficar sem créditos, o Autopilot para de funcionar para ele e não mostra nenhuma explicação. Prepare-se para chamados que só dizem "parou".

**Onde roda.** O admin escolhe se as sessões do agente rodam só na nuvem ou também em dispositivos gerenciados. No Edge do usuário, ele só age em pedidos feitos no chat privado.

**Qual modelo.** O guia do admin diz que o Autopilot usa um modelo da OpenAI, processado pela OpenAI como subprocessadora da Microsoft. Se você desligar esse provedor na configuração de AI providers, ele passa a usar um modelo hospedado no Azure OpenAI. Se você tem exigências de residência de dados ou EU Data Boundary, confira isso antes de liberar em larga escala.

**Quem pode usar.** O dono precisa de licença Microsoft 365 Copilot e cobrança por consumo habilitada. No começo, a disponibilidade se limita a clientes elegíveis nos Estados Unidos.

## Checklist prático de rollout

Se o seu tenant está no Frontier e alguém quer testar o Autopilot, eu começaria assim:

1. **Comece com um grupo pequeno**, e mantenha o escopo da ativação igual ao da política de gastos, como a documentação recomenda.
2. **Defina limite de créditos por usuário e alertas** antes de ativar, não depois da primeira fatura.
3. **Explique aos usuários que "limpe minha caixa de entrada" é um pedido amplo.** Pedido amplo gera a comparação mais fraca. Prefira pedidos estreitos: o quê, onde, quem e o que não fazer ("rascunhe, não envie").
4. **Confira a pilha de segurança.** O assistente de ativação lista proteções do Entra, Purview e Defender, e a Microsoft avisa que elas podem não estar ligadas. Verifique cada uma no próprio produto.
5. **Revise a configuração de AI providers** contra as suas regras de residência de dados.
6. **Peça que as pessoas confiram o resultado no destino.** A visão geral diz isso com todas as letras: verifique o resultado real em vez de tratar uma aprovação ou mensagem de progresso como prova de que foi feito.

## Minha leitura

O desenho da aprovação é cuidadoso: só as palavras do dono autorizam ações, pagamento sempre passa por uma pessoa e aprovação expirada significa que nada acontece. É melhor do que a maioria dos agentes que o pessoal está montando na mão hoje.

Mas, nesta versão, a linha entre "roda sozinho" e "pergunta antes" é traçada por um modelo que você não configura. Para um agente de produtividade pessoal, isso pode bastar. Para quem tem acesso a e-mail de cliente, drives compartilhados ou fluxos financeiros, os controles reais hoje são escopo, gasto e instruções estreitas. Ajuste isso primeiro e depois deixe ele trabalhar.
