---
title: "AI Builder Credits Hit End of Life. Nothing Converts Automatically to Copilot Credits"
description: "November 1, 2026 was end of life for AI Builder capacity add-ons and seeded credits on future premium licenses. The features stay. The currency changes. Here is what Microsoft says happens if you do nothing."
pubDate: "2026-11-16T16:10:00.000Z"
tags: ["microsoft", "power-platform", "ai-builder", "copilot-studio", "licensing"]
heroImage: "/images/blog/ai-builder-credits-end-of-life-copilot-credits-hero.jpg"
---

If your company still thinks AI Builder has "some credits included in the Power Apps license," the clock you are watching is probably the wrong one.

On November 1, 2026, Microsoft reached [end of life for AI Builder credits](https://learn.microsoft.com/en-us/ai-builder/endofaibcredits): both capacity add-ons and the seeded credits that used to come with eligible Power Platform and Dynamics 365 licenses. A [Microsoft 365 Message Center notice, MC1526652](https://msmessagecenter.com/MC1526652/), published on October 26, reminded admins to prepare Copilot Credit capacity before those entitlements run out.

The features are not being retired. The unit of payment is.

## What November 1 actually changed

Microsoft announced a progressive end of AI Builder credits in October 2025. The [official calendar](https://learn.microsoft.com/en-us/ai-builder/endofaibcredits) has two different dates, and they do not mean the same thing.

**November 1, 2025** was end of sales of AI Builder capacity add-ons for *new* add-on customers. Existing customers could keep using, renewing and buying more add-ons.

**November 1, 2026** is end of life:

- Existing add-on customers can still use the credits tied to active AI Builder capacity add-ons until those contracts expire. Microsoft tells them to turn off auto-renew in the Microsoft 365 admin center or Partner Center.
- Existing seeded customers will **not** receive seeded AI Builder credits with *future* premium licenses. Credits they already have remain usable through the end of the current contract term.

MC1526652 is blunt about the part people miss: "November 1, 2026, is not a universal cutoff for existing credits. Your transition deadline depends on when your applicable contracts expire."

After that date, customers with active add-ons keep using those AI Builder credits until the licenses expire. There is no hard stop on every tenant on the same morning.

## The fine print that will surprise finance

Three details from Microsoft's FAQ matter more than the headline date.

**Nothing converts.** There is no automatic conversion or migration of AI Builder credits to Copilot Studio Credits. Microsoft invites customers to purchase Copilot Credits instead. There is also no single conversion ratio. Rates differ by scenario, and Microsoft points you to the [AI Builder capability rate table](https://learn.microsoft.com/en-us/ai-builder/message-management). Do not assume that "the same number" of Copilot Credits will cover what you used last month. MC1526652 says that directly.

**Dual-mode, then a block.** In Power Apps and Power Automate, AI Builder features consume AI Builder credits first. If those credits are exhausted or unavailable, the system tries Copilot Credits. If neither currency is available, usage is blocked. Consumption resets every month, so if both currencies are assigned to an environment, features go back to consuming AI Builder credits at the start of the next month.

**Overage is delayed, and it is not billed.** AI Builder credit consumption is computed regularly. Microsoft says this is ideally daily, but it can be delayed by five or more days. Fallback to Copilot Credits, or a block, is based on that computation. If the computation is late, the last result still stands, which can produce "important overage." That overage "only affects the current environment, and is never billed." Once the computation catches up, later runs are blocked or licensed based on it.

In other words: a flow can keep running on stale capacity data, then stop. Plan for the stop, not for a surprise invoice.

## What still consumes what

[Licensing and Copilot Credits](https://learn.microsoft.com/en-us/ai-builder/message-management) draws a clean line:

- In **Copilot Studio**, AI tools and AI Builder capabilities (prompts in topics or actions, and models or prompts inside agent flows) consume Copilot Credits. Access in an environment requires Copilot Studio capacity.
- In **Power Apps and Power Automate**, prompts and models consume Copilot Credits when AI Builder credits are gone or in computed overage.

Microsoft also publishes consumption rules that are easy to miss during a pilot:

- Prompts triggered from an agent's embedded test panel are free.
- Prompts and models in **agent flows always consume Copilot Credits**, even when you trigger them from that test panel or from the flow designer.
- When a classic flow becomes an agent flow, its prompts and models can only consume Copilot Credits.
- Testing a prompt in prompt builder, or a model on the AI models page, is free.
- Training a custom model does not require either currency. Running the published model in an agent flow does, and it consumes Copilot Credits.

The published Copilot Credit rates for these tools are grouped into four bands: text and generative AI tools at basic (0.1 credit), standard (1.5) and premium (10) per 1K tokens, 1K characters, 1 image or 1 page, and content processing tools at 8 credits per image or page. Microsoft's own example: a custom document-processing model on a three-page attachment in an agent cloud flow consumes 24 Copilot Credits for the documents, on top of the agent flow actions.

If you use bring-your-own-model inside a text and generative AI tool, Copilot Studio treats the invocation as an agent action. It does not charge extra Copilot Credits for the tool's own processing, because that work runs on the Foundry-hosted model and is billed there.

## What to do this week

MC1526652 lists admin work, not a product tour:

1. **Read the contracts.** Find when AI Builder capacity add-ons and licenses that still seed credits expire. Turn off auto-renew on the add-ons.
2. **Measure the last 30 days.** In the Power Platform admin center, go to Licensing > Capacity add-ons > Download reports > + New > AI Builder, and download usage by date, user and environment.
3. **Find the workloads that will stop.** In the Power Automate portal, open Automation Center > Monitor > AI Builder activity. System administrators and system customizers can see the whole environment; makers see the models they can access. The same activity also lives in the AI Event table in Dataverse.
4. **Estimate Copilot Credits from the rate table**, then purchase and assign enough capacity to the affected environments *before* the old entitlements expire or run out.
5. **Tell makers which flows are critical.** If neither currency is available, apps and flows that call these models stop.

AI Builder is not disappearing. The quieter risk is a document-processing flow that has been "included" in a premium license for years, and that fails the morning after the leftover credits finally run out.
