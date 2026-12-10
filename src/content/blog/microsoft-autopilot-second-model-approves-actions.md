---
title: "Microsoft Autopilot Lets a Second AI Model Approve Its Actions. You Can't Tune That Reviewer Yet"
description: "Autopilot, Microsoft's always-on personal agent, is rolling out to Frontier customers. It sends, shares and deletes without asking at each step, and the check that decides is another model with no admin settings. Here is what to set up before you turn it on."
pubDate: "2026-11-30T23:45:00.000Z"
tags: ["microsoft", "copilot", "autopilot", "agents", "governance"]
heroImage: "/images/blog/microsoft-autopilot-second-model-approves-actions-hero.jpg"
---

Most agent demos still end with a person clicking "approve" on every step. Autopilot is Microsoft's bet that this does not scale.

At Ignite on November 17, Microsoft said [Autopilot is beginning to roll out to Frontier customers](https://www.microsoft.com/en-us/copilot/blog/2026/11/17/copilot-at-microsoft-ignite-expanding-whats-possible-with-intelligence-built-for-work/). It is a personal agent in Microsoft Copilot that runs in the cloud and keeps working after you close your laptop. On November 24, the [Microsoft 365 Resources for Agents](https://learn.microsoft.com/en-us/office365/servicedescriptions/office-365-platform-service-description/microsoft-365-resources-for-agents) public preview went live for Autopilot. That is the part that gives each Autopilot its own account, mailbox, calendar and OneDrive, billed in Copilot Credits.

The demos are polished. The documentation is more useful. It tells you exactly who decides when the agent acts without you.

## What Autopilot is

According to the [overview on Microsoft Learn](https://learn.microsoft.com/en-us/copilot/autopilot/overview), Autopilot has "its own workplace identity, memory, computer, and workspace." Each person can have one. You describe outcomes and routines in plain language, and it works across Teams, Outlook, OneDrive and SharePoint within your permissions. It "doesn't expand the data you can access."

In the [Microsoft Mechanics walkthrough](https://techcommunity.microsoft.com/blog/microsoftmechanicsblog/introducing-autopilot-your-personal-and-proactive-agent/4575030), the demo Autopilot builds an expense report from receipts in the inbox. It fills a web form on a Remote Computer and asks before it hits submit. In a Teams thread it drafts a decision doc and books a meeting for the group. It shows up in the org chart, reporting to its owner.

So this is not a chat window. It is a coworker with a mailbox that acts on a schedule.

## The part to read twice: who approves

Autopilot does not ask you at every step. Microsoft's page on [how Autopilot reviews actions](https://learn.microsoft.com/en-us/copilot/autopilot/approval) explains that "a second AI model" reviews each action before it runs. That model compares the action with what you asked for, including the steps your request clearly implies and any limits you set, like "view-only" or "don't send it yet."

The rules, from that page:

- **Reading, searching and drafting** run without interruption. A small share is spot-checked.
- **Sending, sharing, deleting or changing** mail, calendars, files, chats or content in other apps, and creating or changing automations, are decided by the reviewer. If the action matches your request, it runs. No approval card.
- **Payments and other sensitive browser steps** always need your approval, even if you asked for them.

Two details are good design. Only your own messages count as requests: instructions inside an email, a document or a web page "don't authorize an action, even if they claim to come from you." That is a direct answer to prompt injection. And if you don't answer an approval card before it expires, that action does not run.

The detail that should shape your rollout is this line:

> "There are no user or administrator settings for the automatic review system in this release."

You cannot make the reviewer stricter for the finance team. You cannot require a human click for every external email. The [admin guide](https://learn.microsoft.com/en-us/copilot/autopilot/admin-configure) says it plainly: Autopilot "can interpret a request more broadly than intended," and a request to clean up old project files "could affect more content than the user expects." The activation wizard even shows a notice that Autopilot can act without per-step confirmation.

## What you can control

The controls are real. They just sit around the agent, not inside the reviewer.

**Who gets it.** Autopilot is off by default. The [admin guide](https://learn.microsoft.com/en-us/copilot/autopilot/admin-configure) lists three required steps: enroll users in Frontier, create a spending policy that covers Autopilot, and activate the Autopilot (Frontier) agent in the Microsoft 365 admin center. Enabling Frontier alone does nothing.

**How much it can spend.** Autopilot is billed on usage in Copilot Credits. The spending policy lets you set a monthly limit, a per-user limit, or both, plus email alerts. On top of usage, [Resources for Agents](https://learn.microsoft.com/en-us/office365/servicedescriptions/office-365-platform-service-description/microsoft-365-resources-for-agents) charges 100 Copilot Credits per agent per month for the account, mailbox and storage. One trap from the docs: if a user is not covered, or the policy runs out of credits, "Autopilot doesn't work for that user, and Autopilot doesn't show the user an explanation." Expect support tickets that just say "it stopped."

**Where it runs.** Admins choose whether agent sessions run only in the cloud or also on managed devices. In Edge on a user's device, it only acts on requests the user makes in their private chat.

**Which model.** The admin guide says Autopilot runs on an OpenAI model processed by OpenAI as a Microsoft subprocessor. If you turn that provider off in the AI providers setting, it falls back to a model hosted in Azure OpenAI. If you have EU Data Boundary or residency requirements, check this before a broad rollout.

**Who qualifies.** The owner needs a Microsoft 365 Copilot license and consumption billing enabled. Availability is initially limited to eligible US customers.

## A practical rollout checklist

If your tenant is in Frontier and someone wants to try Autopilot, this is what I would do first:

1. **Start with a small group**, and keep the activation scope aligned with the spending policy scope, as the docs recommend.
2. **Set a per-user credit limit and alerts** before activation, not after the first invoice.
3. **Tell users that "Clean up my inbox" is a broad request.** Broad requests get the weakest match. Write narrow ones: what, where, who, and what not to do ("draft, don't send").
4. **Check the security stack.** The activation wizard lists Entra, Purview and Defender protections, and Microsoft notes they "might not be turned on." Check each one in its own product.
5. **Review the AI provider setting** against your data residency rules.
6. **Ask people to verify results at the destination.** The overview says it directly: check the actual result "rather than treating an approval or progress message as proof of completion."

## My take

The approval design is thoughtful: only the owner's words authorize actions, payments always need a human, and an expired approval means nothing happens. That is better than most agents people are wiring up by hand today.

But in this release, the line between "runs on its own" and "asks first" is drawn by a model you cannot configure. For a personal productivity agent, that can be fine. For anyone with access to customer mail, shared drives or finance workflows, the real controls today are scope, spend and narrow instructions. Set those first, then let it work.
