# Scenarios

The two core incidents were chosen by the owner. Scenario A and B facts come from the February 2027 plan in `packages/domain`, run through `checkPlan`, `figures` and `gapsAt`. If the data is rebuilt, check them again. The additional low-fidelity fixture at the end is explicitly an illustrative assumption.

| | A · Sergi's sick week | B · Sunday night with no spare |
| --- | --- | --- |
| **Used for** | The prototype's three moments and Open-shift offers | The Coverage board alternative |
| **Gap** | Three margin gaps across the week: Soon, This week, Later | Shortage, priority Now |
| **Shows** | Problems ahead in the month, cover it or leave it open, Best fit against the intuitive choice, a cover that moves the problem to tomorrow, the request loop, review | Every ward option blocked, outside cover as the best fit, several nurses asked at once |

## A · Sergi's sick week

**Wednesday 10 February 2027, 06:40.** Sergi Moreno (n12) reports from his app that he is off sick from today to Tuesday 16 February. No diagnosis is recorded.

**Why a week, not one shift.** The published plan has exactly one spare nurse on 79 of its 84 shifts, and the other 5 sit at their minimum. Its slack is in hours: 415 shifts planned against about 474 the contracts allow. So one lost shift only ever opens that one gap, and taking work away never breaks a rule later in the month. A period of leave, and a cover with a knock-on, are what make problems ahead visible.

**The gaps.** Three of his shifts come off, and each shift drops from target to its minimum, so all three are **margin gaps**: still safe, but the spare nurse is gone. Across February, shifts with no spare go from 5 to 8.

| Gap | Staffed | Starts in | Priority |
| --- | --- | --- | --- |
| Afternoon, Wed 10 Feb | 4 (minimum 4, target 5) | 8 h | **Soon** |
| Afternoon, Fri 12 Feb | 4 (minimum 4, target 5) | 2 d 8 h | This week |
| Morning, Mon 15 Feb | 5 (minimum 5, target 6) | 5 d | Later |

Carme handles the first today; the other two wait on the roster and in "Coming up", rising in priority as they near. If a second nurse fell ill the same week (say Ainhoa), Sunday 14's afternoon would drop below its minimum: one more absence turns a margin into a shortage four days out.

**Cover it or leave it open.** "Leave it open" is the last of the options below. In the prototype, Carme, the ward's manager, covers it. Left open, it would be logged with no reason needed, and rise in priority as the shift nears.

**The options for the first gap, after the checks.** Ward nurses who are free that afternoon and on the call list, plus the two moves the rules allow:

| Option | Allowed? | Hours this month after it (pace: 132 h) | Extra shifts this year | Weekends worked so far | What it changes in the month |
| --- | --- | --- | --- | --- | --- |
| **Ainhoa Larrañaga** (n13), extra shift | Ask her (inside 5 days) | 112 h | 1 | 6 | Afternoon back to 5; shifts with no spare down to 7; +1 extra shift, paid as hours still due |
| Jordi Casals (n04), extra shift | Ask him | 120 h | 1 | 5 | The same |
| Amara Okafor (n10), extra shift | Ask her | 128 h | 1 | 4 | The same |
| Gemma Batlle (n16), extra shift | Ask her | 112 h | 2 | 4 | The same |
| Meritxell Riera (n11), covers and gives up her Thursday morning | Ask her | unchanged | 0 | | Afternoon back to 5, but she would finish at 23:00 and is due at 07:00, so to keep her 12 h rest **her morning on Thu 11 Feb comes off: it drops from 6 to 5, a new gap tomorrow.** The month's count of shifts with no spare does not move: the problem moves a day ahead |
| Sofia Rossi (n17), moved from this morning to the afternoon | Ask her | unchanged | | | Afternoon back to 5, but **this morning drops from 6 to 5: no spare.** Shifts with no spare stay at 8 |
| Nurses not on the call list, the agency | Not asked first | | | | In the same list, below reachable call-list options for this Soon gap |

Blocked, and only counted: 3 more rotating nurses who would break their 12 h rest (L-REST-12H), Lucía on birth leave (L-UNAVAILABLE), and the night nurses free that afternoon, who would break both their pattern and their rest (H-PATTERN, L-REST-12H).

**The order** ([model.md](model.md), section 4) decides it:

1. All six options are allowed and reachable.
2. **Effect on the month:** each move leaves a shift with no spare, Sofia's this morning and Meritxell's tomorrow morning; each extra shift restores today without creating another gap; the two later absence gaps remain. The moves drop out, although they look easiest: Sofia is already in the building and costs no hours. **This is the intuitive choice that loses.**
3. Permissions and cost are the same for the four volunteers: a request inside 5 days, paid as hours still due, since all are below their pace.
4. **Fairness:** Gemma has had 2 extra shifts this year, the others 1. Of those, Ainhoa is furthest behind on her hours (112 h against a pace of 132 h).

**Best fit: Ainhoa.** Reason line: "Furthest behind on her hours, 1 extra shift this year." **If Ainhoa says no:** Jordi, with the same effect on the month.

**The three moments in this scenario:**

1. **Report and see the impact** (06:40 to 08:00): Sergi's leave arrives from his app; the impact shows three gaps across the week (Soon, This week, Later), the roster marks 10, 12 and 15 February, and shifts with no spare go from 5 to 8.
2. **Choose cover** (08:15): the options above, Ainhoa marked Best fit, "What it changes" against leaving it and against the move; the request sent at 08:20 with a two-hour deadline of 10:20; then a decline or a yes.
3. **Review and apply** (on her yes): re-checked against the plan as it stands, applied as a new version, the gap closed while the two later ones stay open (and, had Carme picked Meritxell, Thursday's morning joins them), Ainhoa and the afternoon team told, the extra shift logged as hours still due.

**Continue with the later gaps.** After the first decision, Find cover opens date-specific extra-shift candidates for 12 and 15 February. Applied assignments accumulate: with all three covered, shifts with no spare go 8 → 7 → 6 → 5. Leaving a margin open changes its decision state, not its staffing. Reopening it makes the incident actionable again. Meritxell's Thursday knock-on can also be handled. The continuation is intentionally limited to checked ward volunteers within paced hours, rather than copying the first gap's sampled candidate list.

## B · Sunday night with no spare

**Sunday 21 February 2027, 19:00.** Montserrat Vila (n26), a night nurse, calls in sick for tonight (23:00 to 07:00).

**The gap.** The night was published at its minimum of 3, because Biel is on vacation that week. Without Montserrat it has 2: a **shortage**, starting in 4 h, so its priority is **Now**.

**Every ward option is blocked:**

| Who | Why not |
| --- | --- |
| The night nurses off tonight (Rowena, Raquel, Ioana, Daniel) | A third Sunday in four (C-SUNDAYS), which Bloc blocks until the hospital confirms nurses can waive it |
| Biel | On vacation (L-UNAVAILABLE) |
| Rotating nurses | Nights are outside their pattern (H-PATTERN), and each would also break the Sunday rule or their rest after today's shift (C-SUNDAYS, L-REST-12H); the restricted nurses cannot work after 22:00 (L-PREGNANCY) |

**What is left:** 4 of the 12 agency nurses are free tonight, and 2 offer days only under their agency terms (Pilar Romero, Oriol Camps: H-PATTERN, agency availability). That leaves **Ángela Ramos** (f1: 14 shifts on this ward in the last 12 months, confirms in about 15 min, €38/h) and **Irene Navarro** (f9: never worked here, about 10 min, €34/h). Bloc says so before showing them: there is no clean ward option. Either restores the night to its minimum of 3. An agency nurse needs the manager's approval of the cost, given on the spot (H-AGENCY-APPROVAL).

**Best fit: the agency**, as a group. Among agency nurses, knowing the ward ranks before rate ([model.md](model.md), section 4), so Ángela comes first, although Irene is cheaper. A Now gap asks up to 3 at once, so both are asked together. At 19:00, their 15-minute request deadline is 19:15. Later requests follow the final-hour and in-shift exception in [model.md](model.md), section 6. This shift needs one nurse: the first suitable yes applied fills that need, and the other is thanked. There is nobody else on the current list to ask. If no cover is applied by the actual start at 23:00, the shift is **running with an unresolved gap**, logged with what was tried. A newly available option can still be asked and applied during the shift. That branch is how the prototype tests outside sourcing and the contingency.

**What it shows that A does not:** the cost of a rule decision (blocking Sundays empties the ward's options on a Sunday), outside cover as the best fit, and several nurses asked at once.

## Additional low-fidelity fixture

Coverage board adds an explicitly illustrative training conflict on Monday 22 February morning: 6 nurses become 5, still at minimum 5. This is a storyboard assumption, not an incident computed from the generated plan. It lets the manager handle a second need while the Sunday-night request waits, then resume after a timeout. No named nurse assignment or production plan data is changed.
