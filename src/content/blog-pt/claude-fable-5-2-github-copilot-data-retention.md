---
title: "Fable 5.2 chega ao GitHub Copilot, e a segurança vem com retenção por padrão"
description: "O Fable 5.2 da Anthropic está em disponibilidade geral no GitHub Copilot para Pro+, Max, Business e Enterprise. O GitHub diz que ele resolve mais tarefas difíceis de código do que o Fable 5.1, e que usá-lo faz a Anthropic reter prompts e outputs, a menos que a empresa se qualifique para uma isenção temporária."
pubDate: "2026-11-23T16:20:00.000Z"
tags: ["github-copilot", "anthropic", "claude", "governance", "ai-agents"]
---

Trocar o modelo no seletor do Copilot é rápido. Voltar atrás é mais difícil, principalmente quando a pergunta jurídica é quem guarda os prompts.

Em 9 de novembro, o GitHub [anunciou que o Claude Fable 5.2 está em disponibilidade geral no GitHub Copilot](https://github.blog/changelog/2026-11-09-claude-fable-5-2-in-github-copilot/). A promessa de capacidade é familiar. O padrão de retenção não é.

## O que o GitHub afirma que o modelo faz

O GitHub descreve o Fable 5.2 como o modelo Fable mais novo da Anthropic, feito para tarefas de código complexas, com várias etapas, em bases de código grandes. Em testes iniciais, o GitHub diz que ele resolveu mais tarefas do que o Claude Fable 5.1, com menos passos e menos tool calls, e concluiu tarefas difíceis que os modelos anteriores deixaram passar.

Esses números são teste inicial do próprio GitHub, não um benchmark independente. Trate como afirmação de fornecedor e experimente o modelo num repositório que você já conhece.

A cobrança segue o preço de lista do provedor, no usage-based billing. O GitHub aponta a [documentação de modelos e preços](https://docs.github.com/en/copilot/reference/copilot-billing/models-and-pricing) em vez de listar as tarifas no changelog.

## Onde dá para escolher, e quem ainda não pode

O Fable 5.2 está disponível para usuários de Copilot **Pro+, Max, Business e Enterprise**. O GitHub lista estas superfícies:

- Visual Studio Code
- Visual Studio
- Copilot CLI
- GitHub Copilot coding agent
- GitHub Copilot app
- github.com
- GitHub Mobile no iOS e no Android
- JetBrains IDEs
- Xcode
- Eclipse

Dois limites ficam ao lado dessa lista. O rollout é gradual, então o modelo pode ainda não aparecer no seletor. E o Copilot Pro não é citado, o que importa se o time padronizou nesse plano.

Em Copilot Business e Enterprise, um administrador precisa habilitar a política do Claude Fable 5.2 nas configurações do Copilot. **A política nasce desligada.** Ligá-la é um reconhecimento (o changelog chama de "constitutes acknowledgment") da exigência de retenção abaixo. Deixá-la desligada mantém o modelo indisponível para a organização.

## A letra miúda: retenção é o padrão

Este é o parágrafo que deve ir para segurança e jurídico antes de alguém "só testar" num repositório de cliente. Em empresa brasileira, prompt e código de cliente que saem do tenant também são conversa de contrato e de LGPD.

O GitHub diz que o Claude Fable 5.2 exige retenção de dados por padrão para operar os safety classifiers da Anthropic. Quando o modelo é usado, a Anthropic retém dados, inclusive prompts e outputs, para operar classificadores que detectam uso prejudicial. O GitHub também diz que os dados retidos não são usados para treinar os modelos da Anthropic.

Os outros modelos Claude no Copilot, **exceto Fable 5, Fable 5.1 e Fable 5.2**, continuam em zero data retention (ZDR). Se a organização já liberou um Fable anterior, ela já está nessa família de retenção. Se o time vinha usando os outros modelos Claude *porque* eles eram ZDR, o Fable 5.2 não é um substituto direto.

## Zero data retention é isenção, não um interruptor

Clientes elegíveis podem usar Fable 5.2, Fable 5.1 e Fable 5 com zero data retention até o fim do ano-calendário, numa isenção com prazo, enquanto a Anthropic distribui o Enterprise Frontier Safeguards (EFS). Depois disso, continuar usando os modelos vai exigir EFS. O GitHub diz que o EFS vai permitir monitoramento automático de segurança e dar a clientes elegíveis mais opções de como os dados são retidos, inclusive a opção de usar armazenamento e chaves de criptografia sob o próprio controle.

A elegibilidade não se resolve sozinha na página de admin do Copilot:

- Fale com o time de conta do GitHub para saber se a organização se qualifica.
- **O GitHub Support não consegue determinar elegibilidade nem liberar o acesso.**
- A aprovação não liga o modelo. Depois da aprovação, um administrador de Copilot Enterprise ou Business ainda precisa habilitar a política do Claude Fable 5.2. Os pedidos aprovados passam então a ser roteados para endpoints de zero data retention.

"Até o fim do ano-calendário" quer dizer que a isenção é temporária. Se a empresa depende de ZDR, coloque um lembrete antes de 31 de dezembro de 2026 e pergunte ao time de conta o que acontece em 1º de janeiro se o EFS ainda não estiver no lugar. O GitHub não descreve esse modo de falha além de dizer que o uso contínuo dos modelos vai exigir EFS.

## O que isso muda para quem constrói com Copilot

Sem alarde, a leitura prática:

1. **Não trate o Fable 5.2 como mais um Claude na lista.** O padrão de retenção é uma diferença de produto, não uma nota de rodapé. Habilitar a política no Business ou no Enterprise é reconhecer essa diferença.
2. **Decida quem pode mandar código para ele.** Prompts e outputs incluem trechos, diffs e logs de erro que as pessoas colam no chat e no coding agent. Se um repositório não pode sair do tenant, deixe a política desligada até o jurídico ler a nota do GitHub e as práticas de retenção da classe Mythos da Anthropic.
3. **Se você precisa de ZDR, use o caminho do time de conta.** Não abra ticket no Support esperando que eles liguem isso, e não assuma que aprovação é o mesmo que acesso.
4. **Meça nas tarefas difíceis da sua base.** O teste inicial do GitHub é motivo para experimentar o modelo, não para padronizar nele. Compare com o Fable 5.1 na mesma mudança em vários arquivos, e olhe a quantidade de passos e de tool calls, além de o código compilar.
5. **Fique de olho no usage-based billing.** Preço de lista do provedor significa que um modelo mais forte também pode virar o padrão mais caro, se as pessoas trocam o seletor e deixam assim.

O ponto desta release não é mais um modelo de ponta dentro do Copilot. É o GitHub colocando em disponibilidade geral um modelo de código cuja história de segurança depende de o provedor guardar os prompts, a menos que a empresa se qualifique para uma saída temporária.
