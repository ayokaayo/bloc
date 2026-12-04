import type { Contract, ContractId } from "./types.ts"

/**
 * Contracts under the Catalan collective agreement for private health establishments (hospitalisation,
 * care, consultation and clinical laboratories). Annual hours are the agreement's figures from 2025,
 * 1,726 h on day shifts and 1,704 h on nights, assumed unchanged for 2027 (see docs/assumptions.md).
 */
export const CONTRACTS: Record<ContractId, Contract> = {
  rotating: { id: "rotating", label: "Rotating mornings and afternoons", pattern: ["M", "T"], annualHours: 1726 },
  "night-only": { id: "night-only", label: "Nights only", pattern: ["N"], annualHours: 1704 },
  float: { id: "float", label: "Hospital float pool", pattern: ["M", "T", "N"] },
  agency: { id: "agency", label: "External agency", pattern: ["M", "T", "N"] },
  student: { id: "student", label: "Nursing student", pattern: ["M", "T"] },
}

/** Monthly share of a contract's annual hours. */
export function monthlyHoursTarget(contract: Contract): number | undefined {
  return contract.annualHours === undefined ? undefined : contract.annualHours / 12
}

/** Paid vacation a year, in calendar days: the Spanish statutory minimum, assumed to be what the agreement grants. */
export const VACATION_DAYS = 30
