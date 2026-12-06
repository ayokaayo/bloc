# Assumptions and questions

These decisions rest mostly on desk research and informal conversations with registered nurses. The page at `/assumptions` shows the same five.

1. **We built the scenario ourselves.** Ward size, staffing numbers and incidents are plausible estimates. Spanish and Catalan labour law was sourced as a reference.
   - If wrong: easy to swap the data, though the conclusions could shift.
   - Ask nursing management and IT: how is this context stored and kept current, when staff, rules and demand change so often?
2. **Managers work on desktop, and nurses answer on their phone.** Absences arrive through the nurse app, and cover requests are answered there too.
   - If wrong: managers need a phone-first flow, and calls or messages must still be typed in by hand.
   - Ask ward managers: where are you normally when a sick-leave call comes in? Ask nurses: how do you receive cover requests today, and what would be the ideal channel?
3. **Staffing levels and minimums are hospital policy.** The base plan staffs one spare nurse above each shift's minimum.
   - If wrong: gaps, priorities and "leave it open" are measured against the wrong line.
   - Ask nursing management: how are staffing levels and minimums normally set, and by whom?
4. **Losing the spare is a choice, not an emergency.** At minimum staffing, covering or leaving it open is the manager's call, with no reason required.
   - If wrong: margin gaps become mandatory work and leaving them open needs a reason or approval.
   - Ask ward managers: are minimums a hard limit or a reference? Ask nurses: the last time your shift ran at its minimum, what did you have to leave undone?
5. **One manager handles every incident and approves agency cost.** No second approval role or out-of-hours hand-off is modelled.
   - If wrong: agency options need a second approver, and nights or weekends need a hand-off.
   - Ask nursing management: who handles a sick call at 19:00 on a Sunday, and who must approve agency cost?

The mock ward's data and rule notes, including the Sunday and short-notice rules, are in [data-notes.md](data-notes.md).

## What I think I got wrong

- **Bulk approvals don't scale.** Shift-by-shift cover works for a few days, while long absences multiply into tedious one-by-one approvals.
- **Too much rests on the roster.** The Incidents view helps, but most decisions still happen inside a dense grid.
- **Cognitive load is high.** Managers decide under time pressure, and the interface still asks them to parse a lot at once.
- **No mobile experience.** A major gap for managers on the ward floor, left out due to time.
- **Few other directions explored.** Self-pick shifts, exception-only auto-fill, or predictive staffing could have led somewhere stronger.
