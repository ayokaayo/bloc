import { Badge, Card, Link, Text } from "@dna/web"
import { CalendarBlank, GitBranch, Play, Stack, UsersThree } from "@phosphor-icons/react"
import { REFERENCE } from "../../routes.ts"
import { HeroIllustration } from "./HeroIllustration.tsx"
import "./portal.css"

/** The brief's five deliverables, in the brief's order. Everything else sits behind Reference. */
const deliverables = [
  { title: "Workflow", type: "Diagram", text: "How the system supports re-planning end to end: steps, decisions and the states of a gap.", href: "/flow", Glyph: GitBranch },
  { title: "Clickable prototype", type: "Three key moments", text: "Sergi is off sick for a week. See the impact, compare ranked cover, ask a nurse and apply the change.", href: "/prototype", Glyph: CalendarBlank, ai: true },
  { title: "Two alternative directions", type: "Low fidelity", text: "A coverage board and open-shift offers: two other ways to organise the same work.", href: "/alternatives", Glyph: Stack },
  { title: "Assumptions and questions", type: "Five assumptions", text: "What the brief leaves open, what we assumed, and what we would ask the hospital.", href: "/assumptions", Glyph: UsersThree },
  { title: "Walkthrough", type: "Video · 3 to 5 minutes", text: "The reasoning, what we would do with more time and what we got wrong.", href: "/walkthrough", Glyph: Play, soon: true },
]

export function Portal() {
  return (
    <div className="bp-site">
      <header className="bp-nav"><a className="bp-brand" href="/" aria-label="Bloc overview"><span>B</span>Bloc</a></header>
      <main className="bp-main">
        <section className="bp-hero">
          <div className="bp-hero-copy">
            <span className="bp-eyebrow">Bloc · nurse workforce planning</span>
            <h1>Every shift covered, whatever happens.</h1>
            <p>Bloc helps a ward manager handle the day's absences without breaking the month's plan: see the impact, pick the best cover, apply it safely.</p>
            <Link label="Open the prototype" href="/prototype" iconEnd="arrow-right" style="label.md" />
          </div>
          <HeroIllustration />
        </section>
        <section aria-label="Deliverables" className="bp-card-grid">
          {deliverables.map(({ title, type, text, href, Glyph, ai, soon }, i) => (
            <Card
              key={href}
              title={title}
              href={href}
              eyebrow={`${i + 1} · ${type}`}
              description={text}
              visual={<span className="bp-card-icon"><Glyph size={24} weight="fill" aria-hidden /></span>}
              {...(soon ? { meta: <Badge label="Coming soon" tone="neutral" /> } : {})}
              actions={<Link label="Open" href={href} iconEnd="arrow-right" style="label.md" />}
            >
              {ai && <Text style="body.sm" color="muted"><strong>AI tools:</strong> Claude Code for research, rules, data and reviews; Codex for the interface. Used for speed, with every claim checked against sources and the data.</Text>}
            </Card>
          ))}
        </section>
        <nav className="bp-reference" aria-label="Reference">
          <Link label="Reference: documents, research, staff and source" href={REFERENCE} iconEnd="arrow-right" style="label.sm" />
        </nav>
      </main>
    </div>
  )
}
