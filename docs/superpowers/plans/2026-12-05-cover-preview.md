# Cover preview implementation

1. Derive a read-only preview from the current flow and accumulated plan; test added shifts, both move variants, agency, follow-up owner and preview removal on Apply.
2. In Roster, pin and label the involved pair, exclude duplicate rows, override filters only for them, render proposed shift/count differences, and subdue unrelated rows using existing tokens. Include a normal-roster toggle and polite preview announcement.
3. In Workspace, preserve/restore day focus, keep the affected dates visible and reset vertical scroll on candidate change without stealing keyboard focus.
4. Check original and follow-up flows, filters, agency, moves, pending versus applied, day focus, keyboard, scrolling and 1280/1440 layouts. Re-run existing integrity checks; obtain Claude's focused review. Update docs/HANDOFF/PR, then merge with owner authorization and verify production.
