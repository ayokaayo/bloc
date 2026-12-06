# Assumptions and questions

These decisions rest mostly on desk research and informal conversations with registered nurses. If one of these five assumptions is wrong, the design changes. The page at `/assumptions` shows the same five.

1. **We built the scenario ourselves.** The ward, its staffing numbers and the incidents are ours, made from data we considered reasonable. The legal framing was sourced and used as a reference.
   - If wrong: the context is easy to adjust, but the conclusions would likely be different.
   - Ask nursing management and IT: how is this context stored and kept current, when staff, rules and demand change so often?
2. **Managers work on a desktop; nurses use their phone.** Absences and time-off requests arrive entirely through an app, and nurses answer cover requests there too.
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
