import { daysOf } from "./calendar.ts"
import type { AgencyTerms, ContractId, IsoDate, LanguageCode, Role, StaffFlags, StaffMember, Ward } from "./types.ts"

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

/** Agency nurses' usual fields; ward nurses are surgical. */
const specialties: Record<string, string> = {
  f1: "ICU", f2: "Medical", f3: "Emergency", f4: "Cardiology", f5: "Medical", f6: "Oncology",
  f7: "Surgical", f8: "Medical", f9: "Emergency", f10: "Surgical", f11: "Paediatric", f12: "Medical",
}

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
  ["n12", "Sergi Moreno Gil", 12, ["es", "ca"], false],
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

/**
 * The agency nurses the hospital can book. The list is finite on purpose: when they are all booked or say no,
 * outside cover runs out and the shift can start short. Ids keep their old f prefix so the generated plans stay the same.
 */
const agency: Row[] = [
  ["f1", "Ángela Ramos Vega", 21, ["es", "ca"], false],
  ["f2", "Marc Vidal Torrent", 10, ["ca", "es"], true],
  ["f3", "Leire Aranburu Ibarra", 7, ["eu", "es", "en"], true],
  ["f4", "Mark Anthony Garcia Lim", 12, ["tl", "en", "es"], false],
  ["f5", "Pilar Romero Castro", 27, ["es", "ca"], true],
  ["f6", "Chiara Bianchi", 5, ["it", "en", "es"], true],
  ["f7", "Nuria Soler Puig", 15, ["ca", "es"], true],
  ["f8", "Youssef El Amrani", 8, ["ar", "es", "fr"], true],
  ["f9", "Irene Navarro Gil", 4, ["es", "en"], true],
  ["f10", "Oriol Camps Riera", 18, ["ca", "es", "en"], true],
  ["f11", "Andreea Ionescu", 9, ["ro", "es", "en"], true],
  ["f12", "Lucas Moreau", 6, ["fr", "es", "en"], true],
]

/**
 * Days each agency nurse is already booked by another client in January and February 2027: free about 1 day in 4,
 * so a typical date has 2 to 4 agency nurses free and a bad one can have none. A fixed hash, so the data is stable.
 */
const hash = (key: string) => [...key].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261)
const agencyBooked: Record<string, IsoDate[]> = Object.fromEntries(
  agency.map(([id]) => [id, [...daysOf("2027-01"), ...daysOf("2027-02")].filter((date) => hash(`${id}|${date}`) % 4 !== 0)]),
)

/** Each agency nurse's terms. Illustrative figures: rate per hour, minutes to confirm, shifts here in the last 12 months, nights. */
const t = (hourlyRate: number, confirmsInMinutes: number, shiftsOnWard: number, nights = true): AgencyTerms => ({ hourlyRate, confirmsInMinutes, shiftsOnWard, nights })
const terms: Record<string, AgencyTerms> = {
  f1: t(38, 15, 14),
  f2: t(36, 30, 6),
  f3: t(37, 10, 3),
  f4: t(36, 20, 9),
  f5: t(40, 45, 22, false),
  f6: t(35, 15, 0),
  f7: t(39, 30, 18),
  f8: t(36, 20, 2),
  f9: t(34, 10, 0),
  f10: t(39, 60, 11, false),
  f11: t(35, 15, 4),
  f12: t(35, 25, 1),
}

/** The surgical ward the prototype plans for: 32 beds, 30 counting nurses, 2 students, and 12 agency nurses to call on, most of them booked elsewhere on any given day. */
export const ward: Ward = {
  id: "surgical-3",
  name: "Surgical ward, 3rd floor",
  beds: 32,
  staff: [...rotating.map(person("nurse", "rotating")), ...nights.map(person("nurse", "night-only")), ...newGrads.map(person("nurse", "rotating")), ...students.map(person("student", "student"))],
  agency: agency.map(person("agency", "agency")).map((s) => ({ ...s, ...(terms[s.id] ? { agency: terms[s.id] } : {}) })),
  agencyBooked,
  minimums: { M: 5, T: 4, N: 3 },
  targets: { M: 6, T: 5, N: 4 },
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
