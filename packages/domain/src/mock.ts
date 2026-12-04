import { generatePlan } from "./generate.ts"
import type { Incident } from "./types.ts"
import { createWard, DEFAULT_MONTH } from "./ward.ts"

/** The ward, its base plan for January 2027, and incidents for the prototype to replay. Same on every run. */
export const mockWard = createWard({ seed: 7, month: DEFAULT_MONTH })
export const mockPlan = generatePlan(mockWard, { month: DEFAULT_MONTH, seed: 1 })

export const mockIncidents: Incident[] = [
  { id: "inc-1", kind: "sick-leave", staffId: "n05", from: "2027-01-12", to: "2027-01-14", note: "Flu, called in at 06:10." },
  { id: "inc-2", kind: "absence", staffId: "n23", date: "2027-01-09", note: "Family emergency." },
  { id: "inc-3", kind: "training", staffId: "n11", date: "2027-01-20", note: "Mandatory sepsis protocol training." },
  { id: "inc-4", kind: "demand-change", date: "2027-01-18", shift: "M", minimum: 6, note: "Four extra surgical admissions after a theatre backlog." },
]
