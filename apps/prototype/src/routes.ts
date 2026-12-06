/**
 * The sitemap. The portal at / leads to the brief's five deliverables; everything else is reference.
 *
 *   /                      Overview: the five deliverables and one Reference link
 *   /flow                  1 Workflow
 *   /prototype/...         2 Clickable prototype: Roster, Incidents, Nurse app, Staff (the only rail)
 *   /alternatives          3 Two alternative directions
 *   /assumptions           4 Assumptions and stakeholder questions
 *   /walkthrough           5 Walkthrough video
 *   /ai-tools              AI tools used (linked beside Reference)
 *   /reference             Documents, research, staff sheet, presenter, source
 *   /documents/<slug>      One reference document
 *   /walkthrough/present   Presenter mode, linked from Reference only
 */
export const OVERVIEW = "/"
export const REFERENCE = "/reference"

const STEP_ROUTES: Record<string, string> = {
  "/prototype/incident": "/prototype?step=report",
  "/prototype/cover": "/prototype?step=options",
  "/prototype/review": "/prototype?step=recheck",
}
const MOVED: Record<string, string> = {
  "/index": REFERENCE,
  "/prototype/documents": REFERENCE,
  "/prototype/flow": "/flow",
  "/prototype/alternatives": "/alternatives",
  "/prototype/assumptions": "/assumptions",
  "/documents/assumptions": "/assumptions",
  "/documents/ai-tools": "/ai-tools",
  "/nurses": "/prototype/staff",
  ...STEP_ROUTES,
}

/** Where an older address lives now, or undefined when it is already current. */
export function canonical(pathname: string): string | undefined {
  const path = pathname.replace(/\/+$/, "") || "/"
  if (MOVED[path]) return MOVED[path]
  const doc = path.match(/^\/prototype\/documents\/([\w-]+)$/)?.[1]
  if (doc) return doc === "assumptions" ? "/assumptions" : `/documents/${doc}`
  return undefined
}

/** Replaces an older address with its current one, so Back never lands on a page that moves again. */
export function redirectLegacy(): void {
  const to = canonical(window.location.pathname)
  if (!to) return
  const keep = to.includes("?") ? "" : window.location.search
  window.history.replaceState(null, "", to + keep + window.location.hash)
}

/** The browser tab names the page. */
export function setTitle(page?: string): void {
  document.title = page ? `${page} · Bloc` : "Bloc"
}
