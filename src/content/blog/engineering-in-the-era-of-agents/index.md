---
title: Engineering in the Era of Agents
publishDate: 2026-12-08
description: 'Notes from a talk on what software engineering means when agents enter production, and how we keep up with them.'
tags:
  - AI
  - Agents
  - Software Engineering
  - Talk
heroImage: { src: './thumbnail.jpg', color: '#7a8ca8' }
language: 'English'
---

<div class="not-prose my-6">
<a href="/talks/engineering-in-the-era-of-agents" data-astro-reload class="gh-card">
  <span class="gh-card-icon" aria-hidden="true">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"></rect><path d="M8 21h8"></path><path d="M12 17v4"></path></svg>
  </span>
  <span class="gh-card-body">
    <span class="gh-card-title">Open Interactive Slides ↗</span>
    <span class="gh-card-desc">Engineering in the Era of Agents · Visual slide deck (keyboard navigation &amp; dark/light mode)</span>
  </span>
</a>
</div>

You hear a common take these days: *AI is here, so software engineering is dead.*

That statement is half right. As a traditional employment category, software engineering is clearly past its old peak. Yet the *need* for software engineering has not gone anywhere—in fact, as coding agents become more capable, it is moving closer to everyone's daily work.

Recently, a friend invited me to give a talk for SJTU's Zhiyuan Heritage series (*致远传承*). I spent a while thinking about what to speak on—life, research, projects—and eventually realized the most distinct thing I had lived through was watching software engineering, something I used to obsess over, get solved and reshaped in real time by agents. Old habits were replaced by new ones almost overnight. This post puts down the thoughts from that talk: how we got here, what software engineering actually means now, and how we keep up with agents going forward.

## How We Got Here

Before talking about what changed, it helps to remember *why* classical software engineering looked the way it did.

Traditional engineering placed heavy emphasis on modularity, maintainability, and design patterns—not because earlier generations enjoyed complexity, but because of a very simple physical constraint: **a human's context window is small**.

None of us can hold hundreds of thousands of lines of code in working memory at once. To work around that limit, we stacked layer upon layer of abstraction so an engineer only had to reason about one interface at a time without worrying about what lay underneath. And when a project grew to dozens or hundreds of contributors, unified abstractions and clear boundaries served as guardrails—stopping teams from reinventing the same wheel, allowing parallel work, and keeping codebases from decaying over years of iteration. That paradigm made complete sense, and it carried the industry smoothly for decades.

Then, within just a few years, the way we write software crossed four stages in rapid succession:

1. **Writing everything ourselves.** Full keyboard, every line and bracket typed by hand. Code was scarce, so typing speed and mental clarity mapped almost directly to output.
2. **Correcting tabbed results.** Copilot and chatbots shifted our busiest keys to `Tab` and `Ctrl+C / V`. The machine began predicting lines and drafting snippets, while humans remained the authors—mostly reviewing and fixing what it gave us.
3. **Planning ahead for agents.** The real jump came with agents. Compared to traditional IDEs, they have intelligence; compared to chatbots, they interact directly with the environment—reading files, running builds, executing tests, reading errors, and experimenting in a closed loop. That shifted humans from *executors* to *orchestrators*: writing specs, setting boundaries, and hitting `Proceed`.
4. **Agents entering production.**

Not long ago, most of us still drew a comfortable line at stage three. Agents were great for prototypes, frontends, and personal utilities, we told ourselves; serious, low-level, production-grade systems would still belong to humans.

Yet every boundary we drew kept receding—first *"they can't write real logic,"* then *"they can't navigate big repos or debug,"* then *"they aren't production-grade."* Today, even **Linux** is seeing agent-assisted contributions in serious workflows, and in **SGLang**, a production LLM serving engine, **the top contributor is Claude**.

Once Linux and SGLang have crossed that threshold, treating "writing code" itself as the moat no longer holds up. Which brings us to the real question: if production code is no longer written exclusively by hand, what does software engineering actually mean?

## What Engineering Means

A frequent criticism of AI-assisted programming is that the code it produces is not production-ready—prone to excessive abstractions and defensive boilerplate.

That criticism is one-sided. On one hand, agents are already doing high-quality work with minimal human intervention, as projects like SGLang demonstrate. On the other hand, it is worth asking a different question altogether: **does the code you are writing actually need to be production-ready?**

The answer depends on what you are trying to build.

Take [ArtCraft](https://getartcraft.com/apps), a creator-facing app aiming to rival Photoshop and Premiere across platforms. Its codebase is messy, yet it iterates remarkably fast and reached surprising maturity within months. That trade-off makes sense because of its risk profile: an occasional bug in a personal editing tool does not cause a catastrophe, so trading internal polish for iteration speed is a completely rational engineering decision.

The same goes for my own personal project, **Kairo**. Fitting my workflow closely matters far more than slowing down to craft a ten-year maintainable architecture. If something breaks, I can fix it on the spot.

### The Cost of Abstraction

Looking back at classical engineering, we are fond of abstraction and unity—yet almost every abstraction carries a cost.

> Some abstractions block extensibility; others make software hard to fit around an individual's actual needs.

When software is designed to serve everyone in general, it rarely fits any single person quite right.

### VibeOS and Arch Linux

Speaking of tailoring software to yourself, you may have seen [VibeOS](https://www.youtube.com/watch?v=7NfyZhV1dKM)—the idea of vibe-coding every application inside an operating system. At first glance it looks like a joke. In a quieter form, it is already happening.

Last year, I switched my main machine from Windows to **Arch Linux**. The reasons were practical: I was already living inside WSL2, Windows kept getting in the way of deep customization, and most importantly, **Linux is agent-native**. Plain-text configs, composable CLI tools, a transparent filesystem, and an open-source stack from top to bottom mean an agent does not have to guess behind opaque interfaces—it can read the system, modify it, and verify the result immediately.

Not long after switching, I noticed that even great open-source applications always had a few small edges that did not quite match my habits. So I started forking them: first **KDE**, then **Niri**, then **DMS**. A handful of general improvements went back upstream as pull requests, while **the vast majority stayed strictly personal**. One small example: I modified **DMS Clipboard** so that whenever an image lands in my clipboard, it can extract the text directly via OCR. That feature probably does not belong upstream, yet I use it every day.

Since then, more and more of the daily software on my laptop is no longer installed as packed binaries from a package manager, but kept as **local git clones**. Open source gave me the right to modify my tools; agents drove the cost of doing so down to nearly nothing. Push that idea all the way, and you arrive at the *Vibe Anything* experience of VibeOS.

### Emerging Trends

Putting Linux and SGLang on one end and ArtCraft and local Arch clones on the other, the old foundations built solely around long-term universal maintainability are clearly loosening, and new patterns are taking shape. (These are simply trends I see right now; software engineering is moving fast enough that the next generation of agents may overturn them too, so there is no need to be dogmatic about them.)

1. **Extreme Personalization.** Everyone can maintain their own fork, deliberately trading universal maintainability for exact fit with their workflow.
2. **Core and Periphery.** Extension-based architectures become the cleanest bridge between a stable core that must stay reliable and a rapidly shifting periphery of personal needs.
3. **Flat Abstractions.** When large-context models can read a codebase and rewrite a feature on demand, **referencability** often matters more than rigid **reusability**. **Rust** is an interesting case here: its flat, file-separated module structure was initially criticized for bloating agent context, yet as context windows grew, that same flat layout turned out to be noticeably agent-native.
4. **Interface-Oriented Design.** Humans specify the conditions and constraints a deliverable must satisfy, and agents search for a solution that meets them.

### Code Is Cheap. Show Me the Idea.

> ~~Talk is cheap. Show me the code.~~  
> **Code is cheap. Show me the idea.**

At its core, software engineering is about **judgment**: you notice a *mismatch* in reality, propose a new abstraction to resolve it, and want that abstraction to be genuinely useful to yourself or others.

In that process, writing code was never the truly scarce part—*ideas always come before code*. What agents do is turn ideas into code; what makes a good engineer is the ability to spot the mismatch. Lowering the barrier to software engineering is a good thing, because it quietly lets everyone participate and shape the tools in their own lives.

## Keeping Up With Agents

Looking back across those four stages, one pattern stands out: not long ago, it felt safe to declare that *"agents are terrible at architectural design."* Today, models already discuss architecture with us, run experiments, and lead commits in production repositories.

In other words, **anchoring your habits to what AI cannot do today expires quickly.** Keeping up with agents is not about chasing every new tool release or memorizing this quarter's prompting tricks—it is about continuously renegotiating the boundary between you and the agent as capabilities change.

Because people are starting from very different places, it helps to split this into two cases.

### If You Haven't Started Yet

If you have never seriously used an agent—or tried once or twice, found it underwhelming, and walked away—start by simply getting comfortable working with one.

Intuition for collaborating with a non-deterministic tool cannot be picked up from reading articles; it only comes from use. You do not need to hand over your most important project on day one. Pick one small friction you genuinely care about—a script, a config, a small personal utility—and stay through a few full cycles of reading files, hitting errors, and iterating until working together starts to feel natural.

And if there is a tool or domain you do not understand yet, **an agent is a patient mentor**. Asking it to walk through the underlying concepts and explain why it made each change will not make you lazy; it will help you build your own mental model much faster.

### If You Already Use Agents

If you already work with agents every day, pause periodically and look closely at your relationship with them. It is surprisingly easy to drift toward either extreme:

- **Too tight:** still treating a capable agent like old autocomplete out of habit, micromanaging every step and turning yourself into the bottleneck.
- **Too loose:** hitting `Proceed` without looking, gradually losing your grip on the system and no longer verifying that what the agent delivered actually matches what you wanted.

One useful exercise is to trace how your own habits have shifted over time: what you now trust agents to run autonomously, when you first started running tasks in parallel across multiple agents, and when you last pushed back and rejected an agent's work. Tracking those shifts keeps you deliberate about redesigning the boundary as models continue to improve.

---

Embrace agents. Work together. Be proactive.
