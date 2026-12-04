# Assumptions and questions

To do: the full list for the delivery. Data assumptions made so far, for the mock ward in `packages/domain`:

- **Annual hours.** 1,726 h a year on day shifts and 1,704 h on nights: verified in the Catalan private health agreement (art. 31.2, from 2025). It expired in 2025 and stays in force while the next one is negotiated; the 2026 partial deal changed pay only. Assumed unchanged for 2027. Question: will the XIII agreement change hours for 2027? See [rules.md](rules.md), C-HOURS-YEAR.
- **Hours.** Expected hours are annual hours spread evenly over the days of the year, less days on leave. Question: do wards pace hours monthly, or balance them over the year?
- **Vacation.** Verified: 30 calendar days if taken May to October, 34 if all outside it, plus 3 personal days, 24 recoverable hours, a medical day and an extra day near Easter and Christmas (agreement arts. 34, 35, 38). The mock data uses 30, since the booked blocks fall in summer. See [rules.md](rules.md), C-VACATION.
- **The month.** The prototype plans February 2027: four whole weeks from a Monday, four Sundays, no public holidays, and the peak of the flu season. January 2027 is the month before, already worked, so hours and fairness so far this year are real.
- **Leave in February.** Lucía is on 20 weeks of birth leave from 1 January, the statutory length since RDL 42/2026, and Biel takes a week of vacation from 15 February, outside summer by his own choice. Both were known when the plan was made.
- **Restrictions.** The three pregnant nurses carry an occupational health restriction to mornings only (no work after 22:00). The plan checks the restriction, never the pregnancy. Question: what does occupational health usually restrict, and how soon does the supervisor know?
- **Which day a shift belongs to.** A shift belongs to the day it starts, as rosters read it: a Saturday night is Saturday's, and leave starting on a day blocks the shifts that start that day.
- **Float pool.** Six float nurses, each already booked by other wards on about 3 days in 5. Float nurses can supervise a new graduate; agency nurses cannot, since they do not know the ward.
- **Students.** Two students on weekday placements, one on mornings and one on afternoons. They never count towards minimums.
- **Base plan.** Staffed to a target above the minimum (6 mornings, 5 afternoons, 4 nights against minimums of 5, 4 and 3), so a single absence rarely leaves a shift below its minimum, but it eats the margin. In February 5 shifts start at their minimum, all on Sundays: with 2 Sundays off in 4, Sundays are always the thinnest days.
- **Rules.** Every rule, its tier and whether it is verified or assumed is in [rules.md](rules.md). Hospital policies (tier 3) and the fairness and preference weights (tiers 4 and 5) are all assumed.
- **Rest status.** "Resting" means inside the 12h rest after a shift. Weekly rest and night limits are not shown yet.
