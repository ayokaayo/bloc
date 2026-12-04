# Assumptions and questions

To do: the full list for the delivery. Data assumptions made so far, for the mock ward in `packages/domain`:

- **Annual hours.** Rotating nurses work 1,688 hours a year, night nurses 1,470. Both are placeholders, not figures read from the Catalan private health agreement. Question: what does the agreement set, and how are night hours weighted?
- **Hours due.** Annual hours are expected to accrue at an even pace through the year. Question: do wards pace hours monthly, or balance them over the year?
- **Float pool.** Six float nurses, each already booked by other wards on about 3 days in 5. Float nurses can supervise a new graduate; agency nurses cannot, since they do not know the ward.
- **Students.** Two students on weekday placements, one on mornings and one on afternoons. They never count towards minimums.
- **Base plan.** Staffed to a target above the minimum on days (6 mornings, 5 afternoons) and at the minimum on nights (3). So a single absence on a day shift rarely leaves a gap, but one on nights always does.
- **Rest status.** "Resting" means inside the 12h rest after a shift. Weekly rest and night limits are not shown yet.
