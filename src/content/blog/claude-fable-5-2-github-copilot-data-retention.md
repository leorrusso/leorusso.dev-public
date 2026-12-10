---
title: "GitHub Copilot Ships Fable 5.2, and the Safety Default Is Retention"
description: "Anthropic's Fable 5.2 is generally available in GitHub Copilot for Pro+, Max, Business and Enterprise. GitHub says it is stronger on hard coding tasks than 5.1, and that using it means Anthropic retains prompts and outputs unless your enterprise qualifies for a temporary exemption."
pubDate: "2026-11-23T16:20:00.000Z"
tags: ["github-copilot", "anthropic", "claude", "governance", "ai-agents"]
heroImage: "/images/blog/claude-fable-5-2-github-copilot-data-retention-hero.jpg"
---

A faster model in the Copilot picker is easy to turn on and hard to walk back, especially when the legal question is who keeps your prompts.

On November 9, GitHub [announced that Claude Fable 5.2 is generally available in GitHub Copilot](https://github.blog/changelog/2026-11-09-claude-fable-5-2-in-github-copilot/). The capability claim is familiar. The retention default is not.

## What GitHub says the model does

GitHub describes Fable 5.2 as Anthropic's newest Fable model, intended for "complex, multistep coding tasks across large codebases." In early testing, GitHub says it "solved more tasks than Claude Fable 5.1 while using fewer steps and tool calls" and "completed hard tasks that earlier models missed."

Those figures are GitHub's own early testing, not an independent benchmark. Treat them as a vendor claim, then try the model on a repo you already know.

The model is billed at provider list pricing under usage-based billing. GitHub points to its [models and pricing documentation](https://docs.github.com/en/copilot/reference/copilot-billing/models-and-pricing) for details rather than listing rates in the changelog.

## Where you can pick it, and who cannot yet

Fable 5.2 is available to Copilot **Pro+, Max, Business and Enterprise** users. GitHub lists these surfaces:

- Visual Studio Code
- Visual Studio
- Copilot CLI
- GitHub Copilot coding agent
- GitHub Copilot app
- github.com
- GitHub Mobile on iOS and Android
- JetBrains IDEs
- Xcode
- Eclipse

Two limits sit next to that list. Rollout is gradual, so the model may not appear in your picker yet. And Copilot Pro is not named, which matters if your team standardized on that plan.

For Copilot Business and Enterprise, an administrator must enable the Claude Fable 5.2 policy in Copilot settings. **The policy is off by default.** Enabling it "constitutes acknowledgment" of the retention requirement below. Leaving it off keeps the model unavailable to the organization.

## The fine print: retention is the default

This is the paragraph that should go to security and legal before anyone "just tries it" on a customer repository.

GitHub says Claude Fable 5.2 "requires data retention by default to operate Anthropic's safety classifiers." When the model is used, "Anthropic retains data, including prompts and outputs, to operate safety classifiers that detect harmful use." GitHub also says retained data "is not used to train Anthropic's models."

Other Claude models in Copilot, **except Fable 5, Fable 5.1 and Fable 5.2**, continue to operate under zero data retention (ZDR). If your organization already allowed an earlier Fable model, you are already in this retention family. If you have been using other Claude models *because* they were ZDR, Fable 5.2 is not a drop-in replacement.

## Zero data retention is an exemption, not a toggle

Eligible customers can use Fable 5.2, Fable 5.1 and Fable 5 with zero data retention "through the end of the calendar year" under a time-bound exemption, while Anthropic rolls out Enterprise Frontier Safeguards (EFS). After that point, continued use of the models will require EFS. GitHub says EFS will enable automated safety monitoring and give eligible customers more options for how data is retained, "including the option to use storage and encryption keys under their own control."

Eligibility is not something you self-serve in the Copilot admin page:

- Contact your GitHub account team to ask whether the organization qualifies.
- **GitHub Support cannot determine eligibility or enable access.**
- Approval does not turn the model on. After approval, a Copilot Enterprise or Business administrator still has to enable the Claude Fable 5.2 policy. Approved requests are then routed to zero data retention endpoints.

"Through the end of the calendar year" means this exemption is temporary. If you depend on ZDR, put a reminder on the calendar before December 31, 2026, and ask your account team what happens on January 1 if EFS is not in place yet. GitHub does not spell that failure mode out beyond "continued use of the models will require EFS."

## What this means if you build with Copilot

No hype, just the practical read:

1. **Do not treat Fable 5.2 as another Claude in the list.** The retention default is a product difference, not a footnote. Enabling the Business or Enterprise policy is an acknowledgment of that difference.
2. **Decide who is allowed to send code to it.** Prompts and outputs include the snippets, diffs and error logs people paste into chat and into the coding agent. If a repository cannot leave your tenant, keep the policy off until legal has reviewed GitHub's note and Anthropic's Mythos-class retention practices.
3. **If you need ZDR, use the account-team path.** Do not open a Support ticket expecting them to flip it, and do not assume approval equals access.
4. **Measure it on your own hard tasks.** GitHub's early testing is the reason to try the model, not the reason to standardize on it. Compare it with Fable 5.1 on the same multi-file change, and watch step count and tool calls as well as whether the change compiles.
5. **Watch usage-based billing.** Provider list pricing means a stronger model can also be a more expensive default if people switch the picker and leave it there.

The interesting part of this release is not that another frontier model landed in Copilot. It is that GitHub is now shipping a generally available coding model whose safety story depends on the provider keeping your prompts, unless you qualify for a temporary way out.
