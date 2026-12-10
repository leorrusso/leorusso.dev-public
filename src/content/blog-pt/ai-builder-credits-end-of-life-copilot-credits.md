---
title: "Fim de vida dos AI Builder credits: nada vira Copilot Credits automaticamente"
description: "1º de novembro de 2026 foi o fim de vida dos add-ons de capacidade do AI Builder e dos créditos inclusos em licenças premium futuras. Os recursos continuam. A moeda muda. O que a Microsoft diz que acontece se ninguém fizer nada."
pubDate: "2026-11-16T16:10:00.000Z"
tags: ["microsoft", "power-platform", "ai-builder", "copilot-studio", "licensing"]
---

Se na sua empresa ainda se fala que o AI Builder "tem uns créditos inclusos na licença de Power Apps", o relógio que o time está olhando provavelmente é o errado.

Em 1º de novembro de 2026, a Microsoft chegou ao [fim de vida dos AI Builder credits](https://learn.microsoft.com/en-us/ai-builder/endofaibcredits): tanto os add-ons de capacidade quanto os créditos que vinham inclusos (seeded credits) em licenças elegíveis de Power Platform e Dynamics 365. Um aviso no Microsoft 365 Message Center, [MC1526652](https://msmessagecenter.com/MC1526652/), publicado em 26 de outubro, pedia aos admins que preparassem capacidade de Copilot Credits antes de esses direitos acabarem.

Os recursos continuam disponíveis. O que muda é a unidade de cobrança.

## O que 1º de novembro mudou de fato

A Microsoft anunciou o fim progressivo dos AI Builder credits em outubro de 2025. O [calendário oficial](https://learn.microsoft.com/en-us/ai-builder/endofaibcredits) tem duas datas, e elas não significam a mesma coisa.

**1º de novembro de 2025** foi o fim da venda de add-ons de capacidade do AI Builder para clientes *novos* de add-on. Quem já era cliente pôde continuar usando, renovando e comprando mais add-ons.

**1º de novembro de 2026** é o fim de vida:

- Clientes de add-on que já existiam ainda podem usar os créditos ligados a add-ons de capacidade do AI Builder ativos até esses contratos vencerem. A Microsoft orienta a desligar a renovação automática no centro de administração do Microsoft 365 ou no Partner Center.
- Quem já recebia créditos inclusos (seeded credits) **não** vai recebê-los em licenças premium *futuras*. Os créditos que já estão na conta continuam utilizáveis até o fim do contrato vigente.

O MC1526652 é direto na parte que passa batido: 1º de novembro de 2026 não é um corte universal dos créditos que já existem. O prazo da transição depende de quando vencem os contratos aplicáveis.

Depois dessa data, quem tem add-on ativo segue usando esses AI Builder credits até a licença expirar. Não existe um desligamento geral de todos os tenants na mesma manhã.

## A letra miúda que o financeiro vai sentir

Três pontos do FAQ da Microsoft pesam mais do que a data do título.

**Nada se converte.** Não há conversão nem migração automática de AI Builder credits para Copilot Studio Credits. A Microsoft convida o cliente a comprar Copilot Credits. Também não existe uma taxa única de conversão. Os valores mudam conforme o cenário, e a referência é a [tabela de tarifas das capacidades do AI Builder](https://learn.microsoft.com/en-us/ai-builder/message-management). Não assuma que "a mesma quantidade" de Copilot Credits cobre o que a empresa usou no mês passado. O MC1526652 diz isso com todas as letras.

**Modo duplo, e depois o bloqueio.** Em Power Apps e Power Automate, os recursos do AI Builder consomem AI Builder credits primeiro. Se esses créditos acabam ou não estão disponíveis, o sistema tenta Copilot Credits. Se nenhuma das duas moedas existe, o uso é bloqueado. O consumo zera todo mês. Se as duas moedas estão atribuídas ao ambiente, no início do mês seguinte os recursos voltam a consumir AI Builder credits.

**O excedente atrasa, e não é cobrado.** O consumo de AI Builder credits é calculado com regularidade. A Microsoft diz que o ideal é diário, mas o cálculo pode atrasar cinco dias ou mais. A queda para Copilot Credits, ou o bloqueio, segue esse cálculo. Se o cálculo atrasa, vale o último resultado, e isso pode gerar um excedente relevante (o que a documentação chama de "important overage"). Esse excedente só afeta o ambiente atual e nunca é faturado. Quando o cálculo alcança a realidade, as execuções seguintes são bloqueadas ou licenciadas com base nele.

Na prática, um flow pode continuar rodando em cima de dado de capacidade velho e, de repente, parar. O plano é para a parada, não para uma fatura surpresa.

## O que ainda consome o quê

A página de [licenciamento e Copilot Credits](https://learn.microsoft.com/en-us/ai-builder/message-management) separa os dois mundos:

- No **Copilot Studio**, ferramentas de IA e capacidades do AI Builder (prompts em topics ou actions, e modelos ou prompts dentro de agent flows) consomem Copilot Credits. O acesso no ambiente exige capacidade de Copilot Studio.
- Em **Power Apps e Power Automate**, prompts e modelos consomem Copilot Credits quando os AI Builder credits acabaram ou estão em excedente já calculado.

A Microsoft também publica regras de consumo que passam despercebidas num piloto:

- Prompts disparados pelo painel de teste embutido de um agente são gratuitos.
- Prompts e modelos em **agent flows sempre consomem Copilot Credits**, mesmo quando o disparo vem desse painel de teste ou do designer do flow.
- Quando um classic flow vira agent flow, os prompts e modelos dele só podem consumir Copilot Credits.
- Testar um prompt no prompt builder, ou um modelo na página AI models, é gratuito.
- Treinar um modelo personalizado não exige nenhuma das duas moedas. Executar o modelo publicado num agent flow exige, e consome Copilot Credits.

As tarifas publicadas de Copilot Credits para essas ferramentas estão em quatro faixas: ferramentas de texto e IA generativa em basic (0,1 crédito), standard (1,5) e premium (10) por 1 mil tokens, 1 mil caracteres, 1 imagem ou 1 página, e ferramentas de processamento de conteúdo a 8 créditos por imagem ou página. O exemplo da própria Microsoft: um modelo personalizado de processamento de documento, num anexo de três páginas dentro de um agent cloud flow, consome 24 Copilot Credits pelos documentos, além das actions do agent flow.

Se você usa bring-your-own-model dentro de uma ferramenta de texto e IA generativa, o Copilot Studio trata a chamada como uma action de agente. Não cobra Copilot Credits extras pelo processamento da ferramenta, porque esse trabalho roda no modelo hospedado no Foundry e é faturado lá.

## O que fazer nesta semana

O MC1526652 lista trabalho de admin, não um tour de produto:

1. **Leia os contratos.** Descubra quando vencem os add-ons de capacidade do AI Builder e as licenças que ainda incluem créditos. Desligue a renovação automática dos add-ons.
2. **Meça os últimos 30 dias.** No Power Platform admin center, vá em Licensing > Capacity add-ons > Download reports > + New > AI Builder e baixe o uso por data, usuário e ambiente.
3. **Ache as cargas que vão parar.** No portal do Power Automate, abra Automation Center > Monitor > AI Builder activity. Quem tem o papel System Administrator ou System Customizer vê o ambiente inteiro. Makers veem os modelos a que têm acesso. A mesma atividade também está na tabela AI Event no Dataverse.
4. **Estime os Copilot Credits pela tabela de tarifas**, compre e atribua capacidade suficiente aos ambientes afetados *antes* de os direitos antigos vencerem ou acabarem.
5. **Avise os makers quais flows são críticos.** Se nenhuma das duas moedas estiver disponível, apps e flows que chamam esses modelos param.

O AI Builder não está sumindo. O risco quieto é um fluxo de processamento de documento que há anos "vinha incluso" numa licença premium e falha na manhã seguinte ao dia em que os créditos restantes finalmente acabam.
