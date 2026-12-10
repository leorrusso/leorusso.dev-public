---
title: "Python Lands in Copilot Studio Workflows. Let Code Do the Math, Not the Agent"
description: "Microsoft added a Python Code node to Copilot Studio workflows and, two days later, let the Agent node hand back Word, Excel, PDF and CSV files. Together they change how you should split a business process between deterministic code and AI. Here is what the sandbox can and can't do."
pubDate: "2026-12-07T23:45:00.000Z"
tags: ["microsoft", "copilot-studio", "workflows", "python", "ai-agents"]
heroImage: "/images/blog/copilot-studio-workflows-python-code-node-hero.jpg"
---

Every low-code automation eventually hits the same wall: a messy file, a rounding rule nobody can express in the expression builder, a date format from a supplier that changes every quarter. Until now, Copilot Studio gave you two ways around it. Chain twenty actions, or ask an AI step to "figure it out" and hope it does the same thing every time.

This week Microsoft added a third option. According to Message Center post [MC1561862](https://mc.merill.net/message/MC1561862), the **Code node** that runs Python as a step in Copilot Studio workflows was scheduled for general availability on December 1. A companion change, [MC1561859](https://mc.merill.net/message/MC1561859), scheduled for December 3, lets the **Agent node** return files it generates (PDF, Word, Excel, PowerPoint and CSV) as workflow outputs.

Individually, both look like small maker features. Together, they give you a clean way to split a process: code for the parts that must be exact, an agent for the parts that need judgment.

## What the Code node does

The [Microsoft Learn page for the code node](https://learn.microsoft.com/en-us/microsoft-copilot-studio/workflows-experience/code-node-workflow) is specific. You add a **Code** step in the workflow designer, then either describe what the code should do and let AI generate it, or write it yourself. The rules:

- **Runtime:** Python 3.12, with your logic inside `main(inputs)`.
- **One call per run:** each run makes one synchronous call and returns one JSON result, which later steps use as dynamic content.
- **Time limit:** 1 to 300 seconds, 60 by default. Past the limit, the run fails.
- **Libraries are preinstalled:** pandas, numpy, openpyxl, python-docx, python-pptx, pdfplumber, pypdf, reportlab, Pillow, OpenCV and an OCR library, among others.

Microsoft's own guidance on when to use it is the part I'd frame and hang on the wall: use the code node when "the logic is deterministic and must produce the same result every time for the same inputs."

Josh Cook put the everyday version of this well on X:

> "That vendor CSV with 'Calgary, AB' in one field. Anyone who's tried to parse that with split(',') knows exactly why I want a Python Code node on the canvas."
> [@FlowAltDelete on X](https://x.com/FlowAltDelete/status/2127038872479580616)

## What the sandbox won't do

This is where the announcement and the documentation need a careful read.

The Message Center post lists "calls to APIs that don't have a connector" as a use case, and then, a few lines later, says "Code steps are unable to make outbound API calls." Those two sentences contradict each other. The Learn page settles it:

- **No network access.** Sockets and DNS are blocked, so `requests` can't reach anything. Call services with connector actions before or after the code step.
- **No package installation.** You get the preinstalled libraries, nothing else.
- **No shell, no subprocesses, no Node.js.**
- **No persistent files.** Files your code writes exist only during the run, and "you can't attach files to the node or return files from it."

So plan for a pure function: data comes in from earlier steps, a JSON result goes out. If your plan depended on Python calling an internal API with no connector, it doesn't work. Build a custom connector or use an HTTP action.

Two smaller traps from the docs. Literal inputs arrive as strings, so `10` is `"10"` until you convert it, and passing an unconverted string to pandas fails with a `DynamicInvocationFailed` error. And structured output "doesn't validate or transform the value that your code returns," so a schema in the designer is a label, not a guarantee.

One more thing: on December 7 the Learn page still carries a "(preview)" label, while the Message Center item says GA. If you need a production sign-off, check the status in your own tenant before promising anything.

## Where files come from: the Agent node

Since the Code node can't return files, the report, spreadsheet or deck has to come from somewhere else. That is the December 3 change.

The [Agent node documentation](https://learn.microsoft.com/en-us/microsoft-copilot-studio/workflows-experience/agent-node-workflow) shows how. In the node's output, choose **Structured output**, add a property of type **File**, pick Word, Excel, PowerPoint, PDF or CSV, and tell the agent what to put in it. Each file becomes two tokens, File Name and File Content, which you map to a SharePoint "Create file" or an Outlook "Send an email (V2)" step. You can return several files and mix them with text fields, for example a Word report plus a short summary for the email body.

## Why the split matters for cost

The [credit consumption guide for workflows](https://learn.microsoft.com/en-us/microsoft-copilot-studio/guidance/workflows-credit-consumption) explains the pricing model:

- **Every action costs 0.13 Copilot Credits**, deterministic or not. A Code step is an action.
- **AI nodes add usage-based charges on top**, driven by model, context, tools and runtime. Inline agent instructions are resent on every turn, and long reasoning loops resend accumulated context.
- **Testing is billed too.** Node tests, end-to-end runs and evaluations consume credits, even before you publish.

That makes the design choice concrete. Asking an agent to clean a CSV, total it and decide which invoices are overdue means paying for reasoning on every run, and the result can vary. Doing the cleanup and totals in a Code step costs a flat 0.13 credits and gives the same answer every time. The agent then only does what needs judgment: write the summary, draft the email, produce the PDF.

Microsoft's own advice on that page says the same: "Map the process with deterministic steps first, and add AI only to the decisions that you can't express as rules." If you are still budgeting the move away from AI Builder, I covered the [Copilot Credits transition](/blog/ai-builder-credits-end-of-life-copilot-credits/) earlier.

## A practical pattern

Here's a workflow shape that fits what shipped:

1. **Trigger and fetch** with connectors: a new email with a supplier statement, or a file landing in SharePoint.
2. **Code node** to parse, normalize and calculate: fix the CSV, apply the rounding rule, flag the rows over the threshold. Return clean JSON.
3. **Agent node** with a File output: "Create a one-page PDF summary of the flagged rows for the finance lead," plus a text field with the three-line version.
4. **Connector steps** to save the PDF to SharePoint and send the email.

Before you build it:

- **Read the generated code.** "Generate code" is a draft. Someone on the team must be able to say what it does.
- **Convert every input explicitly** with `int()`, `float()` or `json.loads()`.
- **Keep the 60-second default** unless you've measured a reason to raise it. If you cancel a run, the code can keep going until the time limit.
- **Benchmark one run, then multiply** by expected volume, as Microsoft recommends, including test runs.
- **Confirm GA in your tenant** before calling it production.

## My take

The Code node is not a back door to the internet, and that's the right call. A sandbox with no network, no packages and no state is easy to reason about and easy to govern.

The more important shift is the message behind it. Microsoft is telling makers to stop asking AI to do arithmetic. Put the rules in code, put the judgment in the agent, and you get workflows that are cheaper, more predictable, and much easier to explain when someone asks why a number is what it is.
