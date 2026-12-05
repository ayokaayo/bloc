# Alternatives rethink Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Claude independently owns the offer exploration at the owner's request.

**Goal:** Replace both low-fidelity explorations and explain why the roster remains the selected hypothesis.
**Architecture:** Two independent local React storyboards; shared host renders metadata and rationale. No changes to the main roster state or domain rules.
**Tech Stack:** React 19, strict TypeScript, @dna/web, DNA CSS tokens; existing temporary Chrome/Playwright checks.
**Spec:** [Approved design](../specs/2026-12-05-alternatives-rethink-design.md)

## Global Constraints

- Three grayscale frames per alternative, English only, sampled data explicitly labelled.
- No new dependencies, domain engine, vendor/dna edits or main-branch merge.
- Nurses' willingness is separate from application; keep all unfilled needs visible.

## Review Focus

- A reply or waiting request must not increment staffing; test before/after Apply.
- Switching selected needs must preserve the original request; test timeout after another decision.
- Zero replies must leave the need open; test fallback and reset.
- Repeated actions must not apply twice; test completed-state controls.
- Narrow layout and keyboard focus must stay usable; inspect 390/1440 px and focus after transitions.

## Tasks

- [x] **Coverage board (Codex):** replace `screens/alternatives/codex/GuidedWorklist.tsx` with `CoverageBoard.tsx`, reuse token-only sketch CSS; export `alternativeA` metadata and `CoverageBoard()`. Add a temporary browser regression that fails against the old screen, then verify the new multi-need/timeout and accepted/apply paths. Update the local rationale.
- [x] **Open-shift offers (Claude):** replace `screens/alternatives/claude/AlternativeB.tsx` and its CSS/rationale. Preserve `AlternativeB()` and `alternativeB` exports, with title/premise/strength/tradeoff/test string fields. Claude tests its own transitions. Codex checks integration independently.
- [x] **Host and delivery:** update `Alternatives.tsx`, portal/presenter, graph metadata, `docs/alternatives.md`, `docs/scenarios.md`, walkthrough and HANDOFF. Explain the three hypotheses and retrospective choice; link resource destinations through `/prototype/...` while preserving portal and presenter.
- [x] **Verify and review:** typecheck, domain tests, build, browser both storyboards and presenter navigation; Claude integrated review and bounded fixes. Commit/push to existing PR22, refresh its description, do not merge.

## Execution notes

Navigation interpretation: the owner's later portal request establishes a presentation entry outside the app; content destinations inside it use the existing workspace rail. Legacy aliases remain usable. This preserves both intentions without deleting the requested portal.

Coverage board: browser regression failed on the missing entry before implementation, then passed multi-need/timeout and accepted/apply paths. Offers: Claude reported 32 checks passing; independent production test confirmed out-of-order replies and deliberate selection. Review identified premature closure after only two declines and stale status/focus issues; Claude fixed and browser-checked these. Codex independently verified pending invitations and timely agreements at deadline. Typecheck, 24 domain tests and production build pass; existing bundle-size warning remains.

Final review: fixed continued in-shift requests, pending-reply counts and accepted-but-unapplied start-short state. New browser regression failed before the fix and passed afterward; partial-hour charges and historical shortage were checked. Same-minute events are intentional under the explicit illustrative clock. The unused empty-selection branch was removed when simplifying the revised board. Priority boundary is correct. Parent deadline docs were updated during review.
