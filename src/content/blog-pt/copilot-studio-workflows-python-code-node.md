---
title: "Python chega aos workflows do Copilot Studio. Deixe a conta com o código, não com o agente"
description: "A Microsoft colocou um Code node com Python nos workflows do Copilot Studio e, dois dias depois, deixou o Agent node devolver arquivos Word, Excel, PDF e CSV. Juntos, eles mudam a forma de dividir um processo entre código determinístico e IA. O que o sandbox faz e o que ele não faz."
pubDate: "2026-12-07T23:45:00.000Z"
tags: ["microsoft", "copilot-studio", "workflows", "python", "ai-agents"]
---

Toda automação low-code uma hora bate no mesmo muro: um arquivo bagunçado, uma regra de arredondamento que ninguém consegue escrever no construtor de expressões, um formato de data do fornecedor que muda a cada trimestre. Até agora, o Copilot Studio oferecia dois jeitos de contornar isso. Encadear vinte ações, ou pedir para um passo de IA "dar um jeito" e torcer para ele fazer a mesma coisa toda vez.

Nesta semana a Microsoft liberou uma terceira opção. Segundo o post [MC1561862](https://mc.merill.net/message/MC1561862) do Message Center, o **Code node**, que roda Python como um passo dos workflows do Copilot Studio, estava previsto para chegar em disponibilidade geral (GA) em 1º de dezembro. Uma mudança irmã, a [MC1561859](https://mc.merill.net/message/MC1561859), prevista para 3 de dezembro, permite que o **Agent node** devolva os arquivos que gera (PDF, Word, Excel, PowerPoint e CSV) como saída do workflow.

Separadas, parecem duas funcionalidades pequenas para makers. Juntas, dão um jeito limpo de dividir um processo: código para o que precisa ser exato, agente para o que precisa de julgamento.

## O que o Code node faz

A [página do Microsoft Learn sobre o code node](https://learn.microsoft.com/en-us/microsoft-copilot-studio/workflows-experience/code-node-workflow) é bem objetiva. Você adiciona um passo **Code** no designer do workflow e escolhe entre descrever o que o código deve fazer e deixar a IA gerar, ou escrever você mesmo. As regras:

- **Runtime:** Python 3.12, com a lógica dentro de `main(inputs)`.
- **Uma chamada por execução:** cada execução faz uma chamada síncrona e devolve um único resultado em JSON, que os passos seguintes usam como conteúdo dinâmico.
- **Tempo limite:** de 1 a 300 segundos, 60 por padrão. Passou disso, a execução falha.
- **Bibliotecas pré-instaladas:** pandas, numpy, openpyxl, python-docx, python-pptx, pdfplumber, pypdf, reportlab, Pillow, OpenCV e uma biblioteca de OCR, entre outras.

A orientação da própria Microsoft sobre quando usar é a parte que eu emolduraria: use o code node quando "a lógica é determinística e precisa produzir o mesmo resultado toda vez para as mesmas entradas".

O Josh Cook resumiu bem a versão do dia a dia no X:

> "That vendor CSV with 'Calgary, AB' in one field. Anyone who's tried to parse that with split(',') knows exactly why I want a Python Code node on the canvas."
> [@FlowAltDelete no X](https://x.com/FlowAltDelete/status/2127038872479580616)

Ou seja: quem já tentou separar um CSV de fornecedor com "Calgary, AB" dentro de um campo usando `split(',')` sabe por que um passo em Python faz falta.

## O que o sandbox não faz

Aqui o anúncio e a documentação pedem leitura atenta.

O post do Message Center cita "chamadas a APIs que não têm conector" como caso de uso e, poucas linhas depois, diz que os passos de código não conseguem fazer chamadas de API para fora. As duas frases se contradizem. A página do Learn resolve a dúvida:

- **Sem acesso à rede.** Sockets e DNS são bloqueados, então o `requests` não alcança nada. Chame serviços com ações de conector antes ou depois do passo de código.
- **Sem instalar pacotes.** Você tem as bibliotecas pré-instaladas e mais nada.
- **Sem shell, sem subprocessos, sem Node.js.**
- **Sem arquivos persistentes.** Arquivos que o código grava só existem durante a execução, e não dá para anexar arquivos ao node nem devolver arquivos a partir dele.

Então pense numa função pura: os dados chegam dos passos anteriores e sai um resultado em JSON. Se o seu plano dependia do Python chamar uma API interna sem conector, não vai funcionar. Crie um conector personalizado ou use uma ação HTTP.

Duas armadilhas menores da documentação. Entradas literais chegam como texto: `10` vira `"10"` até você converter, e passar texto sem conversão para o pandas falha com erro `DynamicInvocationFailed`. E a saída estruturada não valida nem transforma o que o código devolve. O schema no designer é um rótulo, não uma garantia.

Mais um ponto: em 7 de dezembro a página do Learn ainda mostra o selo "(preview)", enquanto o item do Message Center fala em GA. Se você precisa de aprovação para produção, confirme o status no seu próprio tenant antes de prometer qualquer coisa.

## De onde saem os arquivos: o Agent node

Como o Code node não devolve arquivos, o relatório, a planilha ou a apresentação precisam vir de outro lugar. É aí que entra a mudança de 3 de dezembro.

A [documentação do Agent node](https://learn.microsoft.com/en-us/microsoft-copilot-studio/workflows-experience/agent-node-workflow) mostra o caminho. Na saída do node, escolha **Structured output**, adicione uma propriedade do tipo **File**, selecione Word, Excel, PowerPoint, PDF ou CSV e diga ao agente o que colocar no arquivo. Cada arquivo vira dois tokens, File Name e File Content, que você liga a um passo "Create file" do SharePoint ou "Send an email (V2)" do Outlook. Dá para devolver vários arquivos e misturar com campos de texto, por exemplo um relatório em Word mais um resumo curto para o corpo do e-mail.

## Por que essa divisão pesa no custo

O [guia de consumo de créditos para workflows](https://learn.microsoft.com/en-us/microsoft-copilot-studio/guidance/workflows-credit-consumption) explica o modelo de cobrança:

- **Toda ação custa 0,13 Copilot Credits**, determinística ou não. Um passo Code é uma ação.
- **Nodes de IA somam cobrança por uso em cima disso**, conforme modelo, contexto, ferramentas e tempo de execução. As instruções de um agente inline são reenviadas a cada turno, e loops longos de raciocínio reenviam todo o contexto acumulado.
- **Teste também é cobrado.** Testes de node, execuções de ponta a ponta e avaliações consomem créditos, mesmo antes de publicar.

Isso deixa a decisão bem concreta. Pedir para um agente limpar um CSV, somar tudo e decidir quais faturas estão vencidas significa pagar por raciocínio a cada execução, com resultado que pode variar. Fazer a limpeza e as somas num passo Code custa 0,13 crédito fixo e dá a mesma resposta sempre. O agente fica só com o que exige julgamento: escrever o resumo, rascunhar o e-mail, gerar o PDF.

A própria Microsoft recomenda isso na mesma página: mapear o processo primeiro com passos determinísticos e colocar IA só nas decisões que não dá para expressar como regra. Se você ainda está planejando a saída do AI Builder, eu falei da [transição para Copilot Credits](/pt/blog/ai-builder-credits-end-of-life-copilot-credits/) num post anterior.

## Um padrão prático

Um formato de workflow que combina com o que foi lançado:

1. **Gatilho e busca** com conectores: um e-mail novo com o extrato de um fornecedor, ou um arquivo que caiu no SharePoint.
2. **Code node** para ler, padronizar e calcular: arrumar o CSV, aplicar a regra de arredondamento, marcar as linhas acima do limite. Devolve JSON limpo.
3. **Agent node** com saída do tipo File: "Crie um resumo em PDF de uma página com as linhas marcadas para o responsável financeiro", mais um campo de texto com a versão em três linhas.
4. **Passos de conector** para salvar o PDF no SharePoint e mandar o e-mail.

Antes de montar:

- **Leia o código gerado.** O "Generate code" entrega um rascunho. Alguém do time precisa saber explicar o que ele faz.
- **Converta toda entrada explicitamente** com `int()`, `float()` ou `json.loads()`.
- **Mantenha o padrão de 60 segundos** até ter medido um motivo para aumentar. Se você cancelar uma execução, o código pode continuar rodando até o tempo limite.
- **Meça uma execução e multiplique** pelo volume esperado, como a Microsoft recomenda, contando as execuções de teste.
- **Confirme o GA no seu tenant** antes de chamar de produção.

## Minha leitura

O Code node não é uma porta dos fundos para a internet, e isso é acertado. Um sandbox sem rede, sem pacotes e sem estado é fácil de entender e fácil de governar.

A mudança mais importante é o recado por trás dele. A Microsoft está dizendo aos makers para pararem de pedir à IA que faça conta. Coloque as regras no código e o julgamento no agente, e você ganha workflows mais baratos, mais previsíveis e muito mais fáceis de explicar quando alguém perguntar por que um número deu o que deu.
