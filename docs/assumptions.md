# Assumptions and questions

No manager was interviewed: everything here comes from desk research, the brief and the mock ward. These five assumptions shape the design most. If any is wrong, the design changes.

## The five that shape the design

- **The phone is the tool today, and nurses would answer a request from Bloc.** Managers find cover by calling and messaging nurses on their days off, and a message from a tool, with the shift, the reason and what is owed, would get an answer as fast. Question: who do you ask first today, and would your nurses answer a request sent by a tool?
- **Minimums are the hospital's, and one spare nurse is the aim.** No binding nurse-to-patient ratio applies to the ward, so 5, 4 and 3 nurses per shift are hospital policy, and planning one above them is a goal, not a rule. Question: who sets the minimums, and is one spare per shift what you plan for?
- **Losing the spare is a choice, not an emergency.** When an incident takes a shift below its target but not its minimum, the manager decides whether to cover it or leave it open, and leaving it needs no reason. Question: when a shift is down to its minimum, do you look for cover, or wait?
- **A nurse cannot give up a Sunday off or confirmed vacation, and nobody can be ordered in at short notice.** Bloc blocks the first and turns every change inside 5 days into a request the nurse can refuse. Question for HR: can a nurse agree to work a third Sunday in four, and is there any case where short-notice cover can be required?
- **One manager handles every incident and can approve an agency nurse on the spot.** The brief speaks of managers, so Bloc uses one manager role for every incident and agency-cost decision. Question: who handles a sick call at 19:00 on a Sunday, and who has to say yes before you book an agency nurse?

## Data and rules notes

For the mock ward in `packages/domain`:

- **Annual hours.** 1,726 h a year on day shifts and 1,704 h on nights: verified in the Catalan private health agreement (art. 31.2, from 2025). It expired in 2025 and stays in force while the next one is negotiated; the 2026 partial deal changed pay only. Assumed unchanged for 2027. Question: will the XIII agreement change hours for 2027? See [rules.md](rules.md), C-HOURS-YEAR.
- **Hours.** Expected hours are annual hours spread evenly over the days of the year, less days on leave. Question: do wards pace hours monthly, or balance them over the year?
- **Vacation.** Verified: 30 calendar days if taken May to October, 34 if all outside it, plus 3 personal days, 24 recoverable hours, a medical day and an extra day near Easter and Christmas (agreement arts. 34, 35, 38). The mock data uses 30, since the booked blocks fall in summer. See [rules.md](rules.md), C-VACATION.
- **The month.** The prototype plans February 2027: four whole weeks from a Monday, four Sundays, no public holidays, and the peak of the flu season. January 2027 is the month before, already worked, so hours and fairness so far this year are real.
- **Leave in February.** Lucía is on 20 weeks of birth leave from 1 January, the statutory length since RDL 42/2026, and Biel takes a week of vacation from 15 February, outside summer by his own choice. Both were known when the plan was made.
- **Restrictions.** The three pregnant nurses carry an occupational health restriction to mornings only (no work after 22:00). The plan checks the restriction, never the pregnancy. Question: what does occupational health usually restrict, and how soon does the manager know?
- **Which day a shift belongs to.** A shift belongs to the day it starts, as rosters read it: a Saturday night is Saturday's, and leave starting on a day blocks the shifts that start that day.
- **Outside cover.** The only outside source in Bloc is an agency, with a list of 12 nurses, each free about 1 day in 4 (booked by other clients the rest), so only 2 to 4 are free on a given date. Ward and agency nurses share one ranked list. A finite list means a shortage or fit gap can remain when the shift starts; it stays visible and cover can still be sought during the shift. Agency nurses need the manager's approval, given on the spot, and cannot supervise a new graduate. Question: does the hospital have a float pool or an internal bank, and how often does the agency fail to send someone?
- **Students.** Two students on weekday placements, one on mornings and one on afternoons. They never count towards minimums.
- **Base plan.** Staffed to a target above the minimum (6 mornings, 5 afternoons, 4 nights against minimums of 5, 4 and 3), so a single absence rarely leaves a shift below its minimum, but it eats the margin. In February 5 shifts start at their minimum, all on Sundays: with 2 Sundays off in 4, Sundays are always the thinnest days.
- **Rules.** Every rule, its tier and whether it is verified or assumed is in [rules.md](rules.md). Source tiers do not decide enforcement; [model.md](model.md) does. Hospital policies and the fixed comparison order for fairness and preferences are assumed; there are no numerical ranking weights.
- **Rest status.** "Resting" means inside the 12h rest after a shift. Weekly rest and night limits are not shown yet.
