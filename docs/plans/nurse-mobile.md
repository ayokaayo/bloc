# Nurse mobile preview: lean implementation plan

Approved scope: one supporting nurse schedule screen with cover-request detail. The walkthrough spends 15–20 seconds here during Ask, then returns to the manager. 

Approach: an integrated secondary view of the existing React workspace, not a separate app or a resized ward grid. Personal roster only, initially Ainhoa (n13), the recommended option for scenario A. DNA components/tokens and existing portraits, no dependencies or vendor edits. No absence-report form, login, notifications service, manager-mobile redesign or planning engine.

1. Add NurseApp.tsx + nurse-app.css beside workspace files. On desktop display a phone-width surface; on a phone use the available width. Header: nurse identity, My schedule. February week navigation, seven date buttons, selected day's scheduled shift/off state, next scheduled shifts from the existing Plan. Pending cover appears as a separate request, never as an assigned shift. Request detail names shift, ward, 10:20 deadline, day off → 15:00–23:00, +8 h paid as hours still due, optional acceptance and decline without reason. No other nurse's absence details. After yes: Waiting for manager to apply, original schedule remains. After no: response recorded, schedule unchanged. After manager applies: assigned shift appears.
2. Add /prototype/nurse-app to workspace View/path routing. A direct visit seeds the same sample waiting state as ?step=waiting; internal navigation preserves current Flow. Add a secondary Case study entry and an Open nurse app action in Waiting only for Ainhoa. Return to manager preserves state. Reuse the current yes/no transitions; no new request store or persistence. Only this one nurse is previewed, even if a different candidate is chosen. Explicit empty state when no request exists for Ainhoa. Browser Back exits the preview; restart clears prior response.
3. Verify with existing browser tooling at 375/390 px and desktop: week boundaries, data matches plan, no horizontal overflow, keyboard focus, accept does not apply or change coverage, return/apply updates roster, decline returns manager to remaining options, withdrawn/different-candidate requests cannot be answered. Run typecheck, domain tests, build; update HANDOFF, docs/prototype and walkthrough; commit to current PR21 branch without merging.

Files: new workspace/NurseApp.tsx, nurse-app.css; edit Workspace.tsx and Panel.tsx, docs/prototype.md, docs/walkthrough.md, HANDOFF.md. App.tsx already routes /prototype/* to Workspace. No permanent additional test framework; use existing temporary Playwright checks plus project checks.

## Claude second opinion and decisions

Claude endorsed the scope. Adopted: one request-state helper (closed is neutral because the existing declined list also includes timeouts); direct visits alone seed the waiting sample; live plan data and February-only navigation; nurse view outside the manager shell; replace Ainhoa's simulated Yes/No buttons with the phone entry, retaining timeout simulation. Rewrite the stale walkthrough around the implemented workspace, placing the mobile beat immediately after Send request. Refresh resets the demo, as elsewhere. No extra product scope.

## Completion checks

- [x] Personal schedule and request screen, using the live plan.
- [x] Manager handoff, accept/decline and applied-state round trip.
- [x] Mobile/desktop browser checks, project checks and updated walkthrough/handoff.

## Result

Built in PR 21. Typecheck, 24 domain tests and production build pass. Browser checks cover 375/390/1440 px, data fidelity, week boundaries, accept/pending/apply, decline/next candidate, withdrawal, timeout wording and browser Back. Claude's final source/screenshot review found no blockers. Deferred minor: illustrative demo times are still screen-based and can move backwards after a decline, an inherited manager-demo limitation. No request or schedule state depends on that display clock.
