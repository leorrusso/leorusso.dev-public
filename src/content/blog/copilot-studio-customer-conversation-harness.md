---
title: "Copilot Studio Now Has a Customer Conversation Harness. Use It When a Human Must Take Over"
description: "Microsoft added a preview harness in Copilot Studio for customer-facing voice and chat agents, with specialist sub-agents and a path back to a person. Here's how it differs from the Copilot harness, and what to check before you put it on a phone number."
pubDate: "2026-11-10T16:00:00.000Z"
tags: ["microsoft", "copilot-studio", "ai-agents", "customer-service", "governance"]
heroImage: "/images/blog/copilot-studio-customer-conversation-harness-hero.jpg"
---

The last Copilot Studio update that most people noticed was about [agents with their own accounts](/blog/copilot-studio-agent-accounts-shared-memory/) for internal work. That is not the only new runtime Microsoft shipped.

In its [October 2026 Copilot Studio update, published on November 4](https://www.microsoft.com/en-us/copilot/blog/copilot-studio/new-and-improved-agents-that-are-persistent-agents-for-customer-conversations-and-improved-maker-experience-in-microsoft-copilot-studio/), the company also introduced a **customer conversation harness**, now in preview. It is built for a different job: answering customers over voice and chat, and handing the conversation to a person when the agent cannot finish it.

If you build contact-center or support experiences, this is the piece worth reading first. It is not a rename of the Copilot harness, and it is not the same as giving an internal agent a mailbox.

## What Microsoft actually shipped

According to [Microsoft Learn](https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/overview-customer-conversation), an agent built on this harness is called a **Customer Assist Agent**. The documentation is marked as prerelease and subject to change.

The [harness overview](https://learn.microsoft.com/en-us/microsoft-copilot-studio/harnesses-overview) now describes three runtimes in Copilot Studio:

- The **GitHub Copilot harness** (the one Microsoft [renamed the Microsoft Copilot harness](https://www.microsoft.com/en-us/copilot/blog/copilot-studio/the-github-copilot-harness-in-copilot-studio-is-now-the-microsoft-copilot-harness/) on October 28) for reasoning-heavy, multi-step work
- The **Customer Conversation harness** for customer-facing voice and chat
- The **standard harness** for rule-based agents and structured flows

Microsoft's comparison is unusually clear about recovery. The Copilot harness "retries and finds alternative paths automatically." The Customer Conversation harness "escalates to a human representative through a defined path." File creation and editing are a focus of the Copilot harness, not of this one. Publishing targets for the customer harness are a **website chat or a phone number**. Agents on this harness use Copilot Credits.

That last point matters if you were about to reuse an internal process agent as a public support bot. Microsoft is telling you to pick the runtime that matches the job.

## How the architecture works

The monthly update describes a multi-agent design that "brings together business knowledge, connected tools, specialized sub-agents, and escalation paths." Learn fills in the parts you configure from the Build tab:

**A primary agent, plus specialists.** You write the primary agent's identity, tone, scope and behavior. Only those primary instructions can include modality-specific guidance, split into Speech and Chat tabs. Specialist work goes to **sub-agents** or **connected agents**. A sub-agent shares configuration, deployment and ALM with the primary agent. A connected agent, such as one hosted in Azure AI Foundry, keeps its own configuration and ALM so it can be reused in more than one orchestration.

**Knowledge, with a voice caveat.** Connected data sources ground answers in your organization's data. [Speech channels do not support end-user sign-in](https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/overview-customer-conversation), so knowledge sources that require the caller's credentials only work in chat. If your support knowledge lives behind per-user sign-in, do not expect the phone channel to see it.

**Contact-center tools.** Prebuilt tools include Escalate, which can route to Teams Phone, email or a live agent through Customer Engagement, and Biometric Authentication for caller authentication. You can also connect the agent to Foundry IQ, which Microsoft describes as a managed knowledge layer that gives permission-aware, cited answers from your organization's data.

**Skills and events.** Skills cover both generative skills and deterministic skills (topics). Built-in events such as Conversation Start, End of Conversation and On Error can be turned on or off.

The authoring surface follows a lifecycle Microsoft already uses elsewhere: Build, Preview, Evaluate, Deploy and Monitor. You can describe the agent in natural language to get a starting primary agent, or start from a blank one.

## Where you can put it, and where you should not

When you publish, Copilot Studio [creates a prebuilt demo website automatically](https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/publication-deploy-customer-conversation). Microsoft is explicit: use that site to test with teammates and stakeholders. "The demo website isn't intended for production use, so don't share the URL with customers."

Production options documented today:

- A **live website**, by adding a code snippet. Microsoft says the live site can be external or internal, such as a SharePoint site.
- **Teams Phone**, so callers can reach a voice agent for specialized workflows. Microsoft's examples include billing, prescription refills and order status. A maker enables the channel in Copilot Studio; a Teams admin still has to provision the number and assign a license. Tenant admins can disable the Teams Phone channel from the Power Platform admin center.
- **Dynamics 365 Contact Center**, so the agent can hand off to a person while web chat and Teams Phone keep working. Connecting the channels in Copilot Studio is only part of the setup. Web chat gets a workstream automatically. Teams Phone only marks the agent's voice status as Connected until a contact-center admin finishes the workstream, queue, resource-account and phone-number steps.

The monthly blog also mentions built-in testing, evaluation, deployment and monitoring. [Microsoft's preview-and-test guidance](https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/preview-test-customer-conversation) is worth following before anyone dials a real number: test Web Chat first (faster, full transcript, reasoning trace), then Voice Call separately, because voice has failure modes that text never shows. Save before you preview. Start a new test session between scenarios, because context carries over.

## What this means if you build agents for a business

No hype, just the practical read:

1. **Do not reuse the internal-teammate design here.** Agent accounts and shared business-process memory are for people inside Microsoft 365. This harness is for customers on a website or a phone line, with a human escalation path as the recovery model.
2. **Treat it as a preview.** The Learn pages are prerelease. Do not promise a client a production cutover date based on the documentation as it stands today.
3. **Design specialists and escalation before you write a friendly greeting.** Billing, account support and troubleshooting should be separate sub-agents, each with a path to a person. If the agent cannot resolve the issue, the documented behavior is to route it, not to improvise forever.
4. **Test chat and voice as two products.** Knowledge that requires sign-in will not follow the caller onto Speech. Confirm that before you advertise a phone number.
5. **Keep the demo URL internal.** Share the demo site with testers. Publish to your own site or Teams Phone when you are ready for customers.
6. **Budget Copilot Credits.** Building, testing and evaluating can consume credits, and agents on this harness are billed that way.

Customer-facing agents fail in public. The useful part of this release is not a better greeting. It is that Microsoft finally gave Copilot Studio a runtime whose planned failure mode is a person, not another retry loop.
