# Assumptions and questions

To do: the full list for the delivery. Data assumptions made so far, for the mock ward in `packages/domain`:

- **Annual hours.** 1,726 h a year on day shifts and 1,704 h on nights: verified in the Catalan private health agreement (art. 31.2, from 2025). It expired in 2025 and stays in force while the next one is negotiated; the 2026 partial deal changed pay only. Assumed unchanged for 2027. Question: will the XIII agreement change hours for 2027? See [rules.md](rules.md), C-HOURS-YEAR.
- **Hours (Jan).** Expected hours are the monthly share of annual hours (a twelfth), paced evenly through the month, less days on leave. Question: do wards pace hours monthly, or balance them over the year?
- **Vacation.** Verified: 30 calendar days if taken May to October, 34 if all outside it, plus 3 personal days, 24 recoverable hours, a medical day and an extra day near Easter and Christmas (agreement arts. 34, 35, 38). The mock data uses 30, since the booked blocks fall in summer. See [rules.md](rules.md), C-VACATION.
- **Leave in January.** Lucía (pregnant) is on 19 weeks of birth leave from 1 January, the statutory length since RDL 9/2025, and Xavier on a week of vacation from the 11th, both known when the plan was made. Elena went on sick leave on the 8th until the 24th: her shifts up to the 11th were covered, the rest are still open.
- **Float pool.** Six float nurses, each already booked by other wards on about 3 days in 5. Float nurses can supervise a new graduate; agency nurses cannot, since they do not know the ward.
- **Students.** Two students on weekday placements, one on mornings and one on afternoons. They never count towards minimums.
- **Base plan.** Staffed to a target above the minimum (6 mornings, 5 afternoons, 4 nights against minimums of 5, 4 and 3), so a single absence rarely leaves a shift below its minimum, but it eats the margin.
- **Rules.** Every rule, its tier and whether it is verified or assumed is in [rules.md](rules.md). Hospital policies (tier 3) and the fairness and preference weights (tiers 4 and 5) are all assumed.
- **Rest status.** "Resting" means inside the 12h rest after a shift. Weekly rest and night limits are not shown yet.
