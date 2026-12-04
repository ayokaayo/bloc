import type { Contract, ContractId } from "./types.ts"

/**
 * Contracts under the Catalan collective agreement for private health establishments.
 * The annual hours are assumptions (see docs/assumptions.md), not figures read from the agreement.
 */
export const CONTRACTS: Record<ContractId, Contract> = {
  rotating: { id: "rotating", label: "Full-time, rotating mornings and afternoons", pattern: ["M", "T"], annualHours: 1688 },
  "night-only": { id: "night-only", label: "Full-time, nights only", pattern: ["N"], annualHours: 1470 },
  float: { id: "float", label: "Hospital float pool", pattern: ["M", "T", "N"] },
  agency: { id: "agency", label: "External agency", pattern: ["M", "T", "N"] },
  student: { id: "student", label: "Nursing student", pattern: ["M", "T"] },
}

/** Hours over the monthly share of annual hours that a month may carry, to be balanced later in the year. */
export const MONTHLY_HOURS_TOLERANCE = 8

/** Monthly share of a contract's annual hours. */
export function monthlyHoursTarget(contract: Contract): number | undefined {
  return contract.annualHours === undefined ? undefined : contract.annualHours / 12
}

/** Most nights in a row. */
export const MAX_CONSECUTIVE_NIGHTS = 4
export const MIN_REST_HOURS = 12
export const WEEKLY_REST_HOURS = 36
