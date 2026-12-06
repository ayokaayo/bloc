# AI tools used and why

The brief asks which AI-assisted tools were used and why. I directed the work, reviewed every change and decided what shipped.

| Tool | Used for | Why | How it was checked |
| --- | --- | --- | --- |
| Claude Code (Opus) | Desk research, the rules with sources, the re-planning model, the February data generator and checker, the workflow canvas, the first build of the workspace, the site's navigation and the Alternatives and Assumptions pages. | Fast synthesis across law, the collective agreement and design, with code to test the reasoning against data. | Every legal claim links to the BOE or the agreement; every scenario fact is computed from the data, not written by hand. |
| Codex | Iterations on the workspace: the nurse app, resolving the remaining gaps and the side-by-side cover preview. | Implementation speed on the design system. | Claude reviewed the changes; I checked behaviour in the browser before merging. |
| Claude, Codex and Fable as independent reviewers | Blind reviews of the repository and of each other's work, reconciled into one set of changes. | A second opinion that is not anchored on the first. | Where reviewers disagreed, the sources and the data decided. |
| Image generation | Fictional staff portraits. | The roster reads as people, not IDs. | Appearance is illustrative, not demographic or clinical data. |

**The two alternatives** were deliberately given to different tools: Codex conceived and built the Coverage board, Claude conceived and built Open-shift offers.
