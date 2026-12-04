import { daysOf } from "./calendar.ts"
import type { ContractId, IsoDate, LanguageCode, Role, StaffFlags, StaffMember, Ward } from "./types.ts"

type Row = [id: string, name: string, years: number, languages: LanguageCode[], open: boolean, flags?: StaffFlags, daysOff?: IsoDate[]]

const person = (role: Role, contract: ContractId, specialty = "Surgical") => ([id, name, yearsExperience, languages, openToExtraShifts, flags = {}, daysOff = []]: Row): StaffMember => ({
  id,
  name,
  role,
  contract,
  flags,
  profile: { specialty: specialties[id] ?? specialty, yearsExperience, languages },
  preferences: { daysOff, openToExtraShifts },
})

/** Float nurses come from other units; ward nurses are surgical. */
const specialties: Record<string, string> = { f1: "ICU", f2: "Medical", f3: "Emergency", f4: "Cardiology", f5: "Medical", f6: "Oncology" }

/**
 * 20 full-time nurses on the rotating morning and afternoon pattern. The first 3 are pregnant: occupational
 * health restricts them to mornings (no work after 22:00), an assumption to confirm. Days off are the ones they
 * asked for when the February plan was made.
 */
const rotating: Row[] = [
  ["n01", "Maite Etxeberria Goñi", 9, ["eu", "es", "ca"], true, { restriction: "mornings-only" }],
  ["n02", "Laia Puig Ferrer", 7, ["ca", "es", "en"], true, { restriction: "mornings-only" }, ["2027-02-15"]],
  ["n03", "Lucía Navarro Ruiz", 11, ["es", "ca"], false, { restriction: "mornings-only" }],
  ["n04", "Jordi Casals Vidal", 22, ["ca", "es"], true, { weekendVolunteer: true }],
  ["n05", "Maria Cristina Santos Reyes", 16, ["tl", "en", "es"], true, {}, ["2027-02-06"]],
  ["n06", "Núria Soler Camps", 28, ["ca", "es"], false],
  ["n07", "Aitor Zubiri Arrieta", 13, ["eu", "es"], true, {}, ["2027-02-22", "2027-02-23"]],
  ["n08", "Neus López Ortega", 33, ["es", "ca"], true],
  ["n09", "Oriol Roca Pujol", 6, ["ca", "es", "en"], false, { weekendVolunteer: true }],
  ["n10", "Amara Okafor", 10, ["en", "es", "ca"], true, {}, ["2027-02-11"]],
  ["n11", "Meritxell Riera Font", 19, ["ca", "es", "fr"], true],
  ["n12", "Javier Moreno Gil", 12, ["es", "ca"], false],
  ["n13", "Ainhoa Larrañaga Uriarte", 6, ["eu", "es", "en"], true, {}, ["2027-02-26"]],
  ["n14", "Rosa Jiménez Prat", 36, ["es", "ca"], true],
  ["n15", "Joseph Bautista Mendoza", 14, ["tl", "en", "es"], false, {}, ["2027-02-06"]],
  ["n16", "Gemma Batlle Serra", 18, ["ca", "es"], true],
  ["n17", "Sofia Rossi", 8, ["it", "es", "en", "ca"], true, {}, ["2027-02-18"]],
  ["n18", "Pau Grau Coll", 4, ["ca", "es", "en"], false],
  ["n19", "Elena Martínez Sala", 24, ["es", "ca"], true],
  ["n20", "Iratxe Agirre Mendizabal", 12, ["eu", "es", "ca"], true, {}, ["2027-02-25"]],
]

/** 8 full-time night nurses. */
const nights: Row[] = [
  ["n21", "Rowena Villanueva Cruz", 20, ["tl", "en", "es"], false],
  ["n22", "Biel Bosch Rovira", 26, ["ca", "es"], true, {}, ["2027-02-01"]],
  ["n23", "Raquel Fernández Mas", 15, ["es", "ca"], true],
  ["n24", "Mikel Arregi Olano", 18, ["eu", "es"], false, {}, ["2027-02-16"]],
  ["n25", "Ioana Popescu", 11, ["ro", "es", "en"], true],
  ["n26", "Montserrat Vila Planas", 30, ["ca", "es"], true],
  ["n27", "Daniel Sánchez Torres", 9, ["es", "ca", "en"], false, {}, ["2027-02-27"]],
  ["n28", "Fatima Benali", 14, ["ar", "fr", "es", "ca"], true],
]

/** 2 new graduates on the rotating pattern: they count, but need a senior on the same shift. */
const newGrads: Row[] = [
  ["n29", "Jasmine Dela Cruz", 0, ["tl", "en", "es"], true, { newGrad: true }],
  ["n30", "Arnau Costa Pons", 1, ["ca", "es", "en"], false, { newGrad: true }],
]

/** 2 nursing students on placement: they never count towards minimums. */
const students: Row[] = [
  ["s1", "Clara Ferrer Mir", 0, ["ca", "es", "en"], true],
  ["s2", "Unai Etxebarria Lasa", 0, ["eu", "es"], true],
]

/** The hospital-wide float pool. */
const float: Row[] = [
  ["f1", "Ángela Ramos Vega", 21, ["es", "ca"], false],
  ["f2", "Marc Vidal Torrent", 10, ["ca", "es"], true],
  ["f3", "Leire Aranburu Ibarra", 7, ["eu", "es", "en"], true],
  ["f4", "Mark Anthony Garcia Lim", 12, ["tl", "en", "es"], false],
  ["f5", "Pilar Romero Castro", 27, ["es", "ca"], true],
  ["f6", "Chiara Bianchi", 5, ["it", "en", "es"], true],
]

/** Days each float nurse is already booked by another ward in January and February 2027: about 3 days in 5. */
const floatUnavailable: Record<string, IsoDate[]> = Object.fromEntries(
  float.map(([id], k) => [id, [...daysOf("2027-01"), ...daysOf("2027-02")].filter((_, d) => (d + 1 + k * 2) % 5 < 3)]),
)

/** The surgical ward the prototype plans for: 32 beds, 30 counting nurses, 2 students, and a float pool of 6. */
export const ward: Ward = {
  id: "surgical-3",
  name: "Surgical ward, 3rd floor",
  beds: 32,
  staff: [...rotating.map(person("nurse", "rotating")), ...nights.map(person("nurse", "night-only")), ...newGrads.map(person("nurse", "rotating")), ...students.map(person("student", "student"))],
  floatPool: float.map(person("float", "float")),
  floatUnavailable,
  minimums: { M: 5, T: 4, N: 3 },
  targets: { M: 6, T: 5, N: 4 },
}

/** An agency nurse, made on demand: the agency always has someone, at a cost. */
export function agencyNurse(n: number): StaffMember {
  return { id: `agency-${n}`, name: `Agency nurse ${n}`, role: "agency", contract: "agency", flags: {}, profile: { specialty: "Agency", yearsExperience: 0, languages: [] }, preferences: { daysOff: [], openToExtraShifts: true } }
}

export const LANGUAGES: Record<LanguageCode, string> = {
  ca: "Catalan",
  es: "Spanish",
  eu: "Basque",
  en: "English",
  tl: "Tagalog",
  fr: "French",
  it: "Italian",
  ro: "Romanian",
  ar: "Arabic",
}

/** Ward nurses who count towards minimums. */
export function countingNurses(w: Ward = ward): StaffMember[] {
  return w.staff.filter((s) => s.role === "nurse")
}
