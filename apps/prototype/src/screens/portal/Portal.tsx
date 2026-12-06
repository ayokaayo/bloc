import { Badge, Card, Link, button } from "@dna/web"
import { CalendarBlank, GitBranch, Play, Stack, UsersThree } from "@phosphor-icons/react"
import { REFERENCE } from "../../routes.ts"
import { HeroIllustration } from "./HeroIllustration.tsx"
import "./portal.css"

/** The brief's five deliverables, in the brief's order. Everything else sits behind Reference. */
const deliverables = [
  { title: "Workflow", type: "Diagram", text: "How the system supports re-planning end to end: steps, decisions and the states of a gap.", href: "/flow", Glyph: GitBranch },
  { title: "Clickable prototype", type: "Three key moments", text: "Sergi is off sick for a week. See the impact, compare ranked cover, ask a nurse and apply the change.", href: "/prototype", Glyph: CalendarBlank },
  { title: "Two alternative directions", type: "Low fidelity", text: "A coverage board and open-shift offers: two other ways to organise the same work.", href: "/alternatives", Glyph: Stack },
  { title: "Assumptions, questions and improvements", type: "Missing context", text: "What the brief leaves open, what we assumed, what we would ask the hospital, and what I would improve.", href: "/assumptions", Glyph: UsersThree },
  { title: "Walkthrough", type: "Video · 3 to 5 minutes", text: "The reasoning, what we would do with more time and what we got wrong.", href: "/walkthrough", Glyph: Play, soon: true },
]

export function Portal() {
  return (
    <div className="bp-site">
      <main className="bp-main">
        <section className="bp-hero">
          <div className="bp-hero-copy">
            <span className="bp-eyebrow">A design exercise · December 2026</span>
            <h1>Workforce planning<br />for hospitals</h1>
            <p>Study case for a scheduling tool for nurse managers.</p>
            <div className="bp-hero-ctas">
              <a href="/prototype" className={`bp-cta ${button({ variant: "primary", size: "lg", iconOnly: false })}`}>Open the prototype</a>
              <a href="/walkthrough" className={`bp-cta ${button({ variant: "secondary", size: "lg", iconOnly: false })}`}>Watch the walkthrough</a>
            </div>
          </div>
          <HeroIllustration />
        </section>
        <section aria-label="Deliverables" className="bp-card-grid">
          {deliverables.map(({ title, type, text, href, Glyph, soon }, i) => (
            <Card
              key={href}
              title={title}
              href={href}
              eyebrow={`${i + 1} · ${type}`}
              description={text}
              visual={<span className="bp-card-icon"><Glyph size={24} weight="fill" aria-hidden /></span>}
              {...(soon ? { meta: <Badge label="Coming soon" tone="neutral" /> } : {})}
              actions={<Link label="Open" href={href} iconEnd="arrow-right" style="label.md" />}
            />
          ))}
        </section>
        <footer className="bp-reference">
          <nav aria-label="Reference">
            <Link label="Reference: documents, research and staff" href={REFERENCE} iconEnd="arrow-right" style="label.sm" />
            <Link label="AI tools used" href="/ai-tools" iconEnd="arrow-right" style="label.sm" />
          </nav>
          <span className="bp-author">Created by: <a href="https://www.miguelangelo.tech">Miguel Angelo</a></span>
        </footer>
      </main>
    </div>
  )
}
