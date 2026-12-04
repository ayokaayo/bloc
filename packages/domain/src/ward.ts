import { daysOf } from "./calendar.ts"
import { pick, seeded, shuffle } from "./random.ts"
import type { IsoDate, Shift, StaffMember, Ward } from "./types.ts"

const FIRST_NAMES = [
  "Montserrat", "Núria", "Laia", "Jordi", "Pau", "Marta", "Mireia", "Anna", "Carla", "Gemma", "Roser", "Meritxell",
  "Arnau", "Oriol", "Clara", "Júlia", "Queralt", "Berta", "Aina", "Marc", "Sergi", "Neus", "Ester", "Lucía", "María",
  "Carmen", "Isabel", "Javier", "Alejandro", "Elena", "Paula", "Sara", "Raquel", "Cristina", "Rocío", "Albert", "Txell",
  "Xavier", "Judit", "Imma", "Pilar", "Daniel", "Irene", "Marina", "Silvia", "Eulàlia", "Ferran", "Joana",
]
const SURNAMES = [
  "Puig", "Vila", "Ferrer", "Soler", "Roca", "Font", "Serra", "Pujol", "Casals", "Riera", "Vidal", "Camps", "Mas",
  "Batlle", "García", "Martínez", "López", "Sánchez", "Fernández", "Romero", "Navarro", "Torres", "Ruiz", "Moreno",
  "Jiménez", "Castells", "Bosch", "Prat", "Sala", "Costa", "Rovira", "Planas", "Grau", "Coll", "Gil", "Ortega",
]

export interface WardOptions {
  /** Seeds names, preferences and float pool availability. */
  seed?: number
  /** The month preferences refer to, such as 2027-01. */
  month?: string
}

export const DEFAULT_MONTH = "2027-01"

/**
 * The surgical ward the prototype plans for: 32 beds, 30 counting nurses (20 rotating, 3 of them pregnant;
 * 8 night-only; 2 new graduates on the rotating pattern), 2 students, and a float pool of 6.
 */
export function createWard({ seed = 7, month = DEFAULT_MONTH }: WardOptions = {}): Ward {
  const rand = seeded(seed)
  const days = daysOf(month)
  const usedNames = new Set<string>()
  const name = () => {
    for (;;) {
      const n = `${pick(rand, FIRST_NAMES)} ${pick(rand, SURNAMES)} ${pick(rand, SURNAMES)}`
      const key = n.split(" ").slice(0, 2).join(" ")
      if (!usedNames.has(key)) {
        usedNames.add(key)
        return n
      }
    }
  }
  /** 0 to 3 requested days off, and a preferred shift for some. */
  const preferences = (pattern: readonly Shift[]): StaffMember["preferences"] => {
    const count = Math.floor(rand() * 4)
    const daysOff: IsoDate[] = shuffle(rand, days).slice(0, count).sort()
    const preferredShift = pattern.length > 1 && rand() < 0.4 ? pick(rand, pattern) : undefined
    return { daysOff, ...(preferredShift ? { preferredShift } : {}) }
  }

  const staff: StaffMember[] = []
  for (let i = 1; i <= 20; i++) {
    staff.push({
      id: `n${String(i).padStart(2, "0")}`,
      name: name(),
      role: "nurse",
      contract: "rotating",
      flags: { ...(i <= 3 ? { pregnant: true } : {}), ...(i === 4 || i === 9 ? { weekendVolunteer: true } : {}) },
      preferences: preferences(["M", "T"]),
    })
  }
  for (let i = 21; i <= 28; i++) {
    staff.push({ id: `n${i}`, name: name(), role: "nurse", contract: "night-only", flags: {}, preferences: preferences(["N"]) })
  }
  for (let i = 29; i <= 30; i++) {
    staff.push({ id: `n${i}`, name: name(), role: "nurse", contract: "rotating", flags: { newGrad: true }, preferences: preferences(["M", "T"]) })
  }
  for (let i = 1; i <= 2; i++) {
    staff.push({ id: `s${i}`, name: name(), role: "student", contract: "student", flags: {}, preferences: { daysOff: [] } })
  }

  const floatPool: StaffMember[] = []
  const floatUnavailable: Record<string, IsoDate[]> = {}
  for (let i = 1; i <= 6; i++) {
    const id = `f${i}`
    floatPool.push({ id, name: name(), role: "float", contract: "float", flags: {}, preferences: { daysOff: [] } })
    // Other wards book float nurses too: each is taken on about 60% of days.
    floatUnavailable[id] = days.filter(() => rand() < 0.6)
  }

  return {
    id: "surgical-3",
    name: "Surgical ward, 3rd floor",
    beds: 32,
    staff,
    floatPool,
    floatUnavailable,
    minimums: { M: 5, T: 4, N: 3 },
    targets: { M: 6, T: 5, N: 3 },
  }
}

/** An agency nurse, made on demand: the agency always has someone, at a cost. */
export function agencyNurse(n: number): StaffMember {
  return { id: `agency-${n}`, name: `Agency nurse ${n}`, role: "agency", contract: "agency", flags: {}, preferences: { daysOff: [] } }
}

/** Ward nurses who count towards minimums. */
export function countingNurses(ward: Ward): StaffMember[] {
  return ward.staff.filter((s) => s.role === "nurse")
}

/** Every person the ward may roster, ward staff first, then the float pool. */
export function allStaff(ward: Ward): StaffMember[] {
  return [...ward.staff, ...ward.floatPool]
}
