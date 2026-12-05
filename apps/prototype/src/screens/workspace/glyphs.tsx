import {
  ArrowsClockwise,
  Baby,
  BookOpen,
  Equals,
  Gavel,
  Globe,
  GraduationCap,
  Island,
  Moon,
  MoonStars,
  PlusCircle,
  Star,
  Sun,
  SunHorizon,
  TrendDown,
  UserMinus,
  WarningOctagon,
  type Icon,
} from "@phosphor-icons/react"
import type { AbsenceReason, Shift, StaffMember } from "@bloc/domain"
import type { ReactNode } from "react"

/**
 * Bloc's glyphs for the roster, from the Phosphor family DNA's icons come from, so they draw in the same style.
 * DNA's icon set has no sunrise, island or minus-person, so Bloc picks them here.
 */

/** What a roster cell can hold: a shift, or a reason the nurse is away. */
export type CellKind = Shift | "V" | "P" | "A" | "F"

export const CELL: Record<CellKind, { label: string; Glyph: Icon }> = {
  M: { label: "Morning, 07:00 to 15:00", Glyph: SunHorizon },
  T: { label: "Afternoon, 15:00 to 23:00", Glyph: Sun },
  N: { label: "Night, 23:00 to 07:00", Glyph: Moon },
  V: { label: "Vacation", Glyph: Island },
  P: { label: "Birth leave", Glyph: Baby },
  A: { label: "Absence", Glyph: UserMinus },
  F: { label: "Training", Glyph: BookOpen },
}

export const LEGEND_ORDER: CellKind[] = ["M", "T", "N", "V", "P", "A", "F"]
export const SHORT: Record<CellKind, string> = { M: "Morning", T: "Afternoon", N: "Night", V: "Vacation", P: "Birth leave", A: "Absence", F: "Training" }

export const ABSENCE_KIND: Record<AbsenceReason, CellKind> = {
  "annual-leave": "V",
  maternity: "P",
  "sick-leave": "A",
  absence: "A",
  training: "F",
}

/** What the roster says about a person, as icons with a hint. The same set drives the filters. */
export type Attr = "rotating" | "nights" | "mornings" | "newgrad" | "student" | "agency"
export const ATTR: Record<Attr, { label: string; hint: string; Glyph: Icon }> = {
  rotating: { label: "Rotating", hint: "Rotating: mornings and afternoons", Glyph: ArrowsClockwise },
  nights: { label: "Nights only", hint: "Night-only contract", Glyph: MoonStars },
  mornings: { label: "Mornings only", hint: "Mornings only: occupational health restriction", Glyph: SunHorizon },
  newgrad: { label: "New graduates", hint: "New graduate: needs a senior on the shift", Glyph: Star },
  student: { label: "Students", hint: "Student: not counted in staffing", Glyph: GraduationCap },
  agency: { label: "Agency", hint: "Agency nurse", Glyph: Globe },
}
export const ATTR_ORDER: Attr[] = ["rotating", "nights", "mornings", "newgrad", "student", "agency"]

export function attrsOf(s: StaffMember): Attr[] {
  if (s.role === "student") return ["student"]
  if (s.role === "agency") return ["agency"]
  const out: Attr[] = [s.contract === "night-only" ? "nights" : "rotating"]
  if (s.flags.restriction === "mornings-only") out.push("mornings")
  if (s.flags.newGrad) out.push("newgrad")
  return out
}

/** The month's figures, each with a muted colour of its own for highlighting its dates. */
export type FigureKey = "belowMinimum" | "noSpare" | "belowTarget" | "rules" | "extra" | "agency"
export const FIGURE: Record<FigureKey, { label: string; hint: string; Glyph: Icon }> = {
  belowMinimum: { label: "Below minimum", hint: "Shifts with fewer nurses than the minimum the ward must have", Glyph: WarningOctagon },
  noSpare: { label: "No spare", hint: "Shifts exactly at their minimum: safe, but one more absence makes them short", Glyph: Equals },
  belowTarget: { label: "Below target", hint: "Shifts below the target the plan aims for, one nurse above the minimum", Glyph: TrendDown },
  rules: { label: "Rules touched", hint: "Shifts where a scheduling rule is broken, such as rest or weekly hours", Glyph: Gavel },
  extra: { label: "Extra shifts", hint: "Shifts covered by a ward nurse working an extra shift", Glyph: PlusCircle },
  agency: { label: "Agency shifts", hint: "Shifts covered by an agency nurse", Glyph: Globe },
}
export const FIGURE_ORDER: FigureKey[] = ["belowMinimum", "noSpare", "belowTarget", "rules", "extra", "agency"]

/** A hint on hover and focus, for icons that are not buttons. DNA's Tooltip only takes a Button. */
export function Tip({ text, children, place = "end" }: { text: string; children: ReactNode; place?: "end" | "top" }) {
  return (
    <span className="bw-tip" tabIndex={0} role="img" aria-label={text} data-tip={text} data-place={place}>
      {children}
    </span>
  )
}
