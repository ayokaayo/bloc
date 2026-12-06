# Assumptions, questions and improvements

These decisions rest mostly on desk research and informal conversations with registered nurses. The page at `/assumptions` shows the same five.

1. **We built the scenario ourselves.** The ward, its staffing numbers and the incidents are ours, made from data we considered reasonable. The legal framing was sourced and used as a reference.
   - If wrong: the context is easy to adjust, but the conclusions would likely be different.
   - Ask nursing management and IT: how is this context stored and kept current, when staff, rules and demand change so often?
2. **Management work is done on a desktop. Nurses use a mobile phone or direct messages.** Absences and time-off requests arrive entirely through an app, and nurses answer cover requests there too.
   - If wrong: the manager's side needs a phone-first flow, and absences still arrive by call or message and must be typed in.
   - Ask ward managers: where are you normally when a sick-leave call comes in? Ask nurses: how do you receive cover requests today, and what would be the ideal channel?
3. **Staffing levels and minimums are hospital policy.** The numbers in this study are made up, planned for one spare nurse per shift.
   - If wrong: gaps, priorities and the "leave it open" option are measured against the wrong line.
   - Ask nursing management: how are staffing levels and minimums normally set, and by whom?
4. **Losing the spare is a choice, not an emergency.** When a shift drops to its minimum, the manager decides whether to cover it, and leaving it open needs no reason.
   - If wrong: margin gaps become mandatory work and "leave it open" needs a reason or approval.
   - Ask ward managers: are minimums a hard limit or a reference? Ask nurses: the last time your shift ran at its minimum, what did you have to leave undone?
5. **One manager handles every incident and approves agency cost on the spot.** Only managers are mentioned in the brief, so we assumed no further approval is needed.
   - If wrong: agency options need an approval step and a second role, and out-of-hours incidents need a hand-off.
   - Ask nursing management: who handles a sick call at 19:00 on a Sunday, and who must approve agency cost?

The mock ward's data and rule notes, including the Sunday and short-notice rules, are in [data-notes.md](data-notes.md).

## What I think I got wrong

- **Bulk approvals don't scale.** Covering a few days works. A long absence means approving many people, one decision at a time, and that multiplies into a very time-consuming process.
- **Too much rests on the roster.** The Incidents page helps, but the heavy lifting still happens in a crowded interface.
- **Cognitive load is high.** Managers make important decisions in a rush, while other things compete for their attention. The design doesn't do enough to lighten that.
- **No mobile experience.** It's a big limitation, and there wasn't time to design it.
- **Few other directions explored.** Other starting points could have steered the project elsewhere, such as nurses picking up open shifts themselves, the system filling gaps on its own with the manager reviewing only exceptions, or planning ahead for likely absences.
