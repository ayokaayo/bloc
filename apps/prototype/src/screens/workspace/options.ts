import type { Plan, Shift } from "@bloc/domain"
import { figuresOf, person, ruleCount, staffedOn, withCover } from "./model.ts"

/**
 * Sample cover options for the afternoon of Wednesday 10 February. The ranking is not computed yet: the order,
 * reasons and facts come from docs/scenarios.md (scenario A). What each option changes in the month IS computed,
 * by applying it to the plan and running the domain's figures.
 */

export type ToneValue = "neutral" | "accent" | "danger" | "success" | "warning" | "info"

export type OptionKind = "extra" | "move" | "agency" | "leave"

export interface Tag {
  label: string
  tone: ToneValue
}

export interface CoverOption {
  id: string
  kind: OptionKind
  staffId?: string
  /** For a move: the shift the nurse leaves. */
  from?: Shift
  title: string
  /** How they would cover it: extra shift, move, agency. */
  how: string
  /** Why it ranks where it does, in one line. */
  reason: string
  /** What the option needs before anything changes: the four enforcement levels. */
  needs: Tag[]
  facts: { label: string; value: string }[]
  /** What the nurse is owed, as the request will say. */
  owed?: string
  /** A side effect the manager should see before choosing. */
  warning?: string
  /** Agency only: the cost the manager approves on the spot. */
  cost?: string
}

export const GAP = { date: "2027-02-10", shift: "T" as Shift }

export const OPTIONS: CoverOption[] = [
  {
    id: "n13",
    kind: "extra",
    staffId: "n13",
    title: "Ainhoa Larrañaga",
    how: "Extra shift",
    reason: "Furthest behind on her hours, 1 extra shift this year.",
    needs: [{ label: "Needs her yes", tone: "info" }],
    facts: [
      { label: "Hours in Feb after it", value: "112 of 132 h" },
      { label: "Extra shifts this year", value: "1" },
      { label: "Weekends worked", value: "6" },
    ],
    owed: "8 h, paid as hours still due",
  },
  {
    id: "n04",
    kind: "extra",
    staffId: "n04",
    title: "Jordi Casals",
    how: "Extra shift",
    reason: "Next furthest behind on his hours, 1 extra shift this year.",
    needs: [{ label: "Needs his yes", tone: "info" }],
    facts: [
      { label: "Hours in Feb after it", value: "120 of 132 h" },
      { label: "Extra shifts this year", value: "1" },
      { label: "Weekends worked", value: "5" },
    ],
    owed: "8 h, paid as hours still due",
  },
  {
    id: "n10",
    kind: "extra",
    staffId: "n10",
    title: "Amara Okafor",
    how: "Extra shift",
    reason: "Same effect on the month; nearly at her hours.",
    needs: [{ label: "Needs her yes", tone: "info" }],
    facts: [
      { label: "Hours in Feb after it", value: "128 of 132 h" },
      { label: "Extra shifts this year", value: "1" },
      { label: "Weekends worked", value: "4" },
    ],
    owed: "8 h, paid as hours still due",
  },
  {
    id: "n16",
    kind: "extra",
    staffId: "n16",
    title: "Gemma Batlle",
    how: "Extra shift",
    reason: "Same effect on the month; 2 extra shifts already this year.",
    needs: [{ label: "Needs her yes", tone: "info" }],
    facts: [
      { label: "Hours in Feb after it", value: "112 of 132 h" },
      { label: "Extra shifts this year", value: "2" },
      { label: "Weekends worked", value: "4" },
    ],
    owed: "8 h, paid as hours still due",
  },
  {
    id: "n17",
    kind: "move",
    staffId: "n17",
    from: "M",
    title: "Sofia Rossi",
    how: "Move from this morning",
    reason: "Already on the ward and costs no hours, but the morning loses its spare.",
    needs: [{ label: "Needs her yes", tone: "info" }],
    facts: [
      { label: "Hours in Feb after it", value: "Unchanged" },
      { label: "Extra shifts this year", value: "0" },
    ],
    owed: "A change inside 5 days, no extra hours",
    warning: "This morning drops from 6 to 5: no spare.",
  },
  {
    id: "f5",
    kind: "agency",
    staffId: "f5",
    title: "Pilar Romero",
    how: "Agency nurse",
    reason: "Knows the ward best of the 4 agency nurses free that afternoon.",
    needs: [
      { label: "Needs your OK on cost", tone: "warning" },
      { label: "Needs her yes", tone: "info" },
    ],
    facts: [
      { label: "Shifts on this ward (12 mo)", value: "22" },
      { label: "Usually confirms in", value: "~45 min" },
      { label: "Rate", value: "€40/h" },
    ],
    cost: "€320 for 8 h",
  },
  {
    id: "leave",
    kind: "leave",
    title: "Leave it open",
    how: "No cover",
    reason: "The afternoon stays safe at its minimum, with no spare. Logged; a margin gap needs no reason.",
    needs: [],
    facts: [],
  },
]

/** Nurses who were checked and cannot take the shift. Counted, never offered. */
export const BLOCKED: { count: number; why: string; rule: string }[] = [
  { count: 4, why: "Would break their 12 h rest", rule: "L-REST-12H" },
  { count: 1, why: "On birth leave", rule: "L-UNAVAILABLE" },
  { count: 3, why: "Night nurses: outside their pattern, and their rest", rule: "H-PATTERN" },
  { count: 8, why: "Agency nurses booked elsewhere", rule: "L-UNAVAILABLE" },
]
export const blockedTotal = BLOCKED.reduce((a, b) => a + b.count, 0)

/** The plan if this option is applied. */
export function applyOption(plan: Plan, o: CoverOption): Plan {
  if (!o.staffId || o.kind === "leave") return plan
  return withCover(plan, o.staffId, GAP.date, GAP.shift, o.from)
}

export interface Change {
  label: string
  /** The value now, and with the option applied. */
  now: number
  after: number
  /** Lower is better, except for the shift's count. */
  better: "lower" | "higher"
  /** Shown as a count of new items rather than a level. */
  delta?: boolean
}

/** What an option changes in the month, against the plan as it stands. Arithmetic only. */
export function changesOf(plan: Plan, o: CoverOption): Change[] {
  const after = applyOption(plan, o)
  const [a, b] = [figuresOf(plan), figuresOf(after)]
  const rows: Change[] = [
    { label: "This afternoon", now: staffedOn(plan, GAP.date, GAP.shift), after: staffedOn(after, GAP.date, GAP.shift), better: "higher" },
    { label: "Shifts with no spare", now: a.noSpare, after: b.noSpare, better: "lower" },
    { label: "Shifts below minimum", now: a.belowMinimum, after: b.belowMinimum, better: "lower" },
    { label: "Rules touched", now: ruleCount(a), after: ruleCount(b), better: "lower" },
    { label: "Extra shifts", now: a.extraShifts, after: b.extraShifts, better: "lower", delta: true },
    { label: "Agency shifts", now: a.outsideShifts, after: b.outsideShifts, better: "lower", delta: true },
  ]
  if (o.from) rows.splice(1, 0, { label: "This morning", now: staffedOn(plan, GAP.date, o.from), after: staffedOn(after, GAP.date, o.from), better: "higher" })
  return rows
}

export const optionPerson = (o: CoverOption) => (o.staffId ? person(o.staffId) : undefined)
