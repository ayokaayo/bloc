import type { Contract, ContractId } from "./types.ts"

/**
 * Contracts under the Catalan collective agreement for private health establishments.
 * The annual hours are assumptions (see docs/assumptions.md), not figures read from the agreement.
 */
export const CONTRACTS: Record<ContractId, Contract> = {
  rotating: { id: "rotating", label: "Rotating mornings and afternoons", pattern: ["M", "T"], annualHours: 1688 },
  "night-only": { id: "night-only", label: "Nights only", pattern: ["N"], annualHours: 1470 },
  float: { id: "float", label: "Hospital float pool", pattern: ["M", "T", "N"] },
  agency: { id: "agency", label: "External agency", pattern: ["M", "T", "N"] },
  student: { id: "student", label: "Nursing student", pattern: ["M", "T"] },
}

/** Monthly share of a contract's annual hours. */
export function monthlyHoursTarget(contract: Contract): number | undefined {
  return contract.annualHours === undefined ? undefined : contract.annualHours / 12
}
