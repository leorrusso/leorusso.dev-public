---
title: "Copilot Studio Agents Get Their Own Accounts. Read the Shared Memory Fine Print First"
description: "Microsoft is giving Copilot Studio agents their own Microsoft 365 identity, a business process memory and triggers, so they can run recurring work like a teammate. Here's what that means in practice, and why the shared memory rules matter more than the demo."
pubDate: "2026-11-09T23:55:00.000Z"
tags: ["microsoft", "copilot-studio", "ai-agents", "governance", "microsoft-365"]
heroImage: "/images/blog/copilot-studio-agent-accounts-shared-memory-hero.jpg"
---

Most business agents today are reactive. Someone opens a chat, asks a question, gets an answer, and the agent forgets the whole thing the moment the window closes.

Microsoft wants to change that. In its [Copilot Studio update published on November 4](https://www.microsoft.com/en-us/copilot/blog/copilot-studio/new-and-improved-agents-that-are-persistent-agents-for-customer-conversations-and-improved-maker-experience-in-microsoft-copilot-studio/), the headline is agents that are "persistent and proactive": agents with their own account, a memory of how the process works, and triggers that start work without anyone typing a prompt.

It's a real shift. It also comes with a memory model that every business should understand before turning it on.

## What actually shipped

Three pieces work together. They were [first announced on October 15](https://www.microsoft.com/en-us/copilot/blog/copilot-studio/delegate-shared-business-processes-to-agents-that-are-more-persistent-and-proactive-with-microsoft-copilot-studio/) and are rolling out as a **private preview through the Frontier program**, not general availability.

**Agent accounts.** According to [Microsoft Learn](https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/authoring-agent-account), an agent with an account gets "its own Microsoft Entra ID, mailbox, and presence across Microsoft 365." People can @mention it in Teams, Outlook and in comments in Word, Excel and PowerPoint, and hand it work by chat or email like any colleague.

The important part is credentials. The agent works with "its own approved credentials and scoped permissions," without borrowing a user's or the maker's login. Microsoft's point is attribution: you can tell which actions the agent took and which ones a person took.

**Business process memory.** The agent carries context from one cycle of a process to the next, such as preferences, terminology and "how work gets done," so people don't have to explain the same exceptions every week.

**Triggers.** An external signal, such as an incoming email, or a set schedule can start the agent's cycle, "no additional prompt required."

Microsoft's example is a finance agent that prepares a weekly budget review: it gathers the numbers, flags discrepancies, chases budget owners for explanations and tracks open questions before the meeting.

## The fine print: memory is shared, with no privacy boundary

This is the part the demo doesn't show. The [FAQ for agent accounts](https://learn.microsoft.com/en-us/microsoft-copilot-studio/faq-agent-accounts) is unusually direct:

> "The agent is guided not to bring up one person's details with someone else, but shared memory has no privacy boundary between users."

In practice, during this preview:

- **One memory for everyone.** An agent with an account keeps a single shared memory across everyone it works with, even in one-to-one chats.
- **Content can cross permissions.** The agent's People card warns that shared files or chats "can be summarized and included in the agent's responses to any user, even users without permissions to the files or chats and regardless of sensitivity label."
- **No opt-out.** End users can't opt out of shared memory, and admins can't turn it off on its own. The only way is to turn off agent accounts altogether.
- **Anyone can view or delete it.** Everyone who interacts with the agent can see or remove its saved memories.
- **It expires.** If no one talks to the agent for 28 days, its shared memories are deleted.

Microsoft does exclude some categories from memory, including passwords and secrets, ID and card numbers, health information and judgments about anyone's performance. That helps. But it doesn't know your business rules. A negotiated discount, a salary discussion or an unannounced customer deal doesn't fit any of those categories.

There's one more practical limit: agents with an account [can't read documents protected](https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/authoring-agent-account) with labels like Confidential or Internal Only. Microsoft explicitly warns against relabeling sensitive documents just to make testing work.

## Where this makes sense, and where it doesn't

The feature is a good fit for processes where everyone involved should see the same context anyway:

- A weekly status or budget review owned by one team
- Onboarding checklists that follow the same steps for every new hire
- Internal requests (IT, facilities, purchasing) where the rules are shared knowledge

It's a poor fit, at least in this preview, for anything where different people should see different things:

- HR cases, performance or compensation conversations
- Deals or customers that only part of the team is allowed to know about
- Any process where the honest answer to "should the whole team see this?" is "no"

## What to do if you build agents for a business

No hype, just the practical read:

1. **Treat it as a pilot.** It's a Frontier private preview, and the documentation is marked as prerelease and subject to change. Don't promise a client production dates based on it.
2. **Design each agent around one audience.** If everyone who talks to the agent may see everything it remembers, scope one agent per team or process, not one big agent for the whole company.
3. **Write it into the instructions.** Tell users what not to share and tell the agent what not to retain. Microsoft says anything someone asks it not to remember is excluded, so make that a habit.
4. **Use the attribution.** Own credentials and scoped permissions are the best part of this release. Give the agent only the access the process needs, and review its actions like you would a new hire's.
5. **Start with a trigger, not a chatbot.** The real value is the scheduled or event-driven cycle (the Monday report, the invoice that arrives by email), not another chat window.

Agents that remember and act on their own are where this is clearly going. The difference between a helpful digital teammate and a leak is mostly in how you scope it, and right now that scoping is your job, not the platform's.
