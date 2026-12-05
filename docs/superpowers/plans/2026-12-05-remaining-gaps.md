# Remaining-gap implementation plan

1. Add tested, framework-free extra-cover eligibility and application helpers in packages/domain. Check actual date, full absence period, existing assignments, pattern/restrictions, cross-month rest, working hours and the current plan; offer only ward volunteers whose extra hours remain within the prototype's paced allowance. Reject duplicate/stale/unsafe application.
2. Add follow-up decision state and pure reducers beside the workspace. Accumulate confirmed assignments; retain per-gap requests, declines, leave-open outcomes and audit entries. Test state transitions and accumulated eligibility.
3. Add a compact follow-up panel composed from the existing DNA primitives and Bloc cards. Wire actionable gap cards in Today, applied summary and incident detail, plan versions, roster markers and incident settlement. Preserve the existing first-shift mobile flow. Keep one active request and provide a visible resume path.
4. Reconcile prototype, scenarios, walkthrough and HANDOFF with the implemented scope and bulk-cover limitation.
5. Run domain/state checks, typecheck and build. Browser-check all three covers, left-open/reopen, declines/timeouts, pending versus applied, navigation/reset and Meritxell's knock-on. Inspect the panel visually, then commit and open a reviewable PR; do not merge without approval.
