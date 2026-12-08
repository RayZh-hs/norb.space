# Engineering in the Era of Agents

- Lang: Zh (slides in En, bilingual transcript in Zh / En)
- Time: ~20min
- Core Shift: From **"How to Engineer (Best Practices Now)"** → **"What Engineering Means"** and **"How to Keep Up with Agents in the Future"**
- Audience: Mixed experience — from people who have never tried coding agents to daily practitioners already orchestrating them.

## Core Thesis

Any tactical "best practice" written today has a half-life of months. Within a few years we went from writing every line by hand, to correcting tabbed completions, to planning ahead for agents, to watching agents lead production-grade contributions in real systems like Linux and SGLang (where Claude is the top contributor).

Rather than clinging to temporary limitations of models—or abandoning engineering principles altogether—we need to ask two durable questions:
1. **When code stops being scarce, what does engineering actually mean?**
2. **How do we keep up with collaborators that evolve faster than our habits?**

---

## Opening: Not a Playbook for Today

- Acknowledge the room: some have never seriously tried an agent; some use Tab or Chat daily; some already orchestrate agents across whole repos.
- Why this talk is **not** "10 prompting tips for 2026": tactical recipes expire faster than we can teach them.
- The real goal: tell the story of how the ground moved under us, separate what was *accidental* in classical software engineering from what is *timeless*, and leave every listener with a concrete next step for their own relationship with agents.

---

## Act I: How We Got Here

### 1. Where We Started: Bounded Minds, Tall Stacks
- Classical software engineering emphasized **modularity**, **maintainability**, and **unified abstractions**.
- Not out of dogma, but because of physics: **each human's context window is small**, and large teams need clear boundaries to work in parallel without collapsing into chaos.
- Respect those foundations before examining what is shifting.

### 2. Four Chapters in Five Years (The Evolution)
```
Write by ourselves -> Correct tabbed results -> Plan ahead for agents -> Agents lead in production
All keys              Tab / Copilot             Specs & Proceed          Direction & Verification
```
- Stage 1: Writing every line and bracket ourselves.
- Stage 2: Tabbing and correcting autocomplete suggestions (and copy-pasting from chatbots).
- Stage 3: Agents gained intelligence *plus* an environment loop (files, shell, tests, debugging). Humans stepped up to planning ahead—writing specs and blueprints while agents executed.
- Stage 4: Today, agents are no longer confined to toys or boilerplate. They are leading work inside production-grade projects.

### 3. Into Production: Linux & SGLang
- Every 6–12 months, the boundary we drew around "what only humans can do" retreated.
- Concrete reality check:
  - Even **Linux** now sees agent-assisted contributions entering serious kernel workflows.
  - In **SGLang**, a production-grade LLM serving engine, the **top contributor is Claude**.
- Narrative turn: Once even Linux and SGLang cross that threshold, treating "writing code" itself as the barrier no longer holds. So what does engineering mean?

---

## Act II: What Engineering Actually Means

### 4. Two Forces Pulling Apart (Failure Cost & Open Source)
- Look at two things happening simultaneously:
  - **High failure cost (Infrastructure, kernels, security-sensitive systems)**: Open-source projects split across three stances—banning AI, requiring explicit disclosure, or welcoming AI—because when code becomes cheap to generate, **review bandwidth, invariants, and accountability** become the bottleneck.
  - **Low failure cost (End products & personal software)**: Critics say AI code is messy or overly defensive—yet ask *whether it needs to be production-ready*.
    - **[ArtCraft](https://getartcraft.com/apps)**: Iterates at lightning speed as a creator-facing Photoshop/Premiere challenger; messy internals are a rational trade-off when a crash isn't catastrophic.
    - **Kairo**: My own personal project—exact fit and instant fixes matter far more than textbook polish.
- > We love abstraction and unity, yet every abstraction carries a cost. Knowing when to pay that cost—and when not to—is engineering judgment.

### 5. VibeOS & My Arch Linux Story
- **[VibeOS](https://www.youtube.com/watch?v=7NfyZhV1dKM)**: Started as a meme, ended up as a quiet reality.
- Switching from Windows to **Arch Linux** last year:
  1. Already lived inside WSL2.
  2. Wanted deep customizability without fighting the OS.
  3. **Linux is agent-native**: plain-text configs, composable CLI tools, transparent filesystem, open source all the way down.
- Forking **KDE → Niri → DMS**: a few general fixes went upstream as PRs; the vast majority stayed personal (e.g., tweaking **DMS Clipboard** to extract text from images via OCR).
- More and more of my daily apps are **local git clones** instead of packed binaries. Open source grants permission; agents drive the marginal cost of customization near zero.

### 6. What Shifted in the Craft
Traditional assumptions built solely around scarce human keystrokes are reorganizing into new patterns:
1. **Extreme Personalization**: Everyone can maintain their own tailored fork, consciously trading universal maintainability for personal fit.
2. **Core & Periphery Modularity**: Extension-based designs bridge the stable core that must not break and the fluid periphery that adapts to each user.
3. **Flatter Abstractions**: With large-context models able to read and rewrite features on demand, **referencability matters more than reusability**.
4. **Legible Environments**: Software and repos designed to be readable, testable, and verifiable by both humans and agents.

### 7. Stripped of Typing, What Endures?
- Typing syntax was never engineering; it was only the slowest bottleneck between intent and reality.
- Four engineering principles that do **not** die—they move to the very center:
  1. **Framing (Observation & Taste)**: Spotting real friction in the world and deciding *what* is worth building.
  2. **Boundaries (Architecture & Trade-offs)**: Knowing where rigidity protects you and where fluidity accelerates you.
  3. **Verification (Truth over Plausibility)**: Tests, invariants, and empirical checks that prove the system works.
  4. **Ownership (Accountability)**: You can delegate writing—and even planning—to an agent. You can never delegate responsibility.

---

## Act III: Keeping Up With Agents in the Future

### 8. Why "Best Practices Now" Isn't Enough
- Prompt tricks, specific harnesses, and claims like "agents can't do architecture" expire quickly.
- Keeping up is not chasing every new tool release; it is **continuously renegotiating the boundary between you and the agent** as capabilities compound.

### 9. If You Haven't Started Yet: Cross the Threshold
- Speak candidly to those who feel skeptical, intimidated, or "too busy to try":
  - Waiting for agents to "stabilize" means waiting forever. Intuition for collaborating with non-deterministic intelligence only comes from mileage.
  - Don't start by handing over your most critical codebase or judging everything from one shallow chat prompt.
  - Pick a real friction in your life—a script, a config, a small tool, a concept you've meant to learn—and stay inside the loop until it clicks.
  - **If you don't know a domain yet, an agent is a patient mentor.**

### 10. If You Already Use Agents: Interrogate the Relationship
- Speak candidly to daily users: don't mistake your current habit for the ceiling.
- Two failure modes to watch for:
  1. **Habitual Micromanagement**: Still using a frontier agent like 2023 autocomplete, refusing to let go of mechanical steps out of comfort.
  2. **Blind Rubber-Stamping**: Clicking "Proceed" on diffs you no longer understand, letting your own judgment quietly decay.
- **Design the collaboration**: Invest in shared context, clear verification loops, and explicit intent—knowing when to write a coherent architectural blueprint (like `norb.space`'s `docs/refactor.md`) and when to iterate in one sentence.

### 11. Never Outsource Your Judgment
- Revisit the fundamentals (e.g., **Git**, systems, architecture):
  - Letting an agent manage commits, rebases, and merges when you don't understand Git still turns into slow, tangled loops.
  - The deeper principle isn't "never delegate until you've suffered manually"—it is: **never delegate beyond your ability to judge the result.**
  - If you can't tell whether the agent's output is right or subtly broken, slow down and let it teach you until you can.

---

## Epilogue: What Stays

- Writing code is no longer scarce, yet engineering principles remain intact: observe problems, set boundaries, verify results, and take responsibility for the system.
- What changes is where we stand and how we work with the tool.
- Final line: **Code gets cheap. Judgment stays.**
