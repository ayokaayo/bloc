import { Badge, Card, Link } from "@dna/web"
import { ArrowRight, CalendarBlank, GitBranch, Lightbulb, Play, Stack, UsersThree } from "@phosphor-icons/react"
import { REPO_URL } from "../../canvas/graph.ts"
import "./portal.css"

const deliverables = [
  { n: "01", title: "The workflow", type: "End-to-end diagram", text: "From a daily incident to an applied change, including declines and gaps left open.", href: "/prototype/flow", Glyph: GitBranch },
  { n: "02", title: "The working prototype", type: "Manager + nurse demo", text: "Follow one absence, compare cover, ask a nurse and apply the change to February’s roster.", href: "/prototype", Glyph: CalendarBlank },
  { n: "03", title: "Two alternative directions", type: "Low-fidelity explorations", text: "A coverage board by Codex and open-shift offers by Claude. Different ways to organise the work.", href: "/prototype/alternatives", Glyph: Stack },
  { n: "04", title: "Assumptions & questions", type: "Five design assumptions", text: "What the brief leaves open, what we assumed, and what we would ask the people doing the work.", href: "/prototype/assumptions", Glyph: UsersThree },
  { n: "05", title: "The walkthrough", type: "Presenter · 4–5 minutes", text: "A guided route through the actual resources, with optional speaker notes and a live demo.", href: "/walkthrough", Glyph: Play },
  { n: "06", title: "Decisions & reflection", type: "Tradeoffs & AI tools", text: "Why we chose this direction, what changed along the way and what we deliberately left out.", href: "/walkthrough#reflection", Glyph: Lightbulb },
]

export function Portal() {
  return (
    <div className="bp-site">
      <header className="bp-nav"><a className="bp-brand" href="/" aria-label="Bloc home"><span>B</span>Bloc</a><nav aria-label="Case study navigation"><a href="#deliverables">Deliverables</a><a href="/prototype/documents#doc">Reference library</a><Link label="Source" href={REPO_URL} external style="label.sm" /></nav></header>
      <main className="bp-main">
        <section className="bp-hero">
          <div className="bp-hero-copy"><span className="bp-eyebrow">A case study in hospital workforce planning</span><h1>A clear next step when the roster changes.</h1><p>Nurse managers plan a month ahead. Absences and changing needs happen every day. Bloc explores how to find cover while keeping the impact on the whole month in view.</p><div className="bp-primary-actions"><a className="bp-cta" href="/prototype">Open prototype <ArrowRight size={18} weight="fill" aria-hidden /></a><a className="bp-cta" data-secondary href="/walkthrough"><Play size={18} weight="fill" aria-hidden /> Start walkthrough</a></div><div className="bp-hero-meta"><span>One surgical ward</span><span>February 2027</span><span>Illustrative data</span></div></div>
          <div className="bp-story" role="img" aria-label="Scenario preview: Sergi’s sick week opens three gaps. Today has four nurses against a target of five. Applying Ainhoa’s cover restores today’s spare; two later gaps remain.">
            <div className="bp-story-head"><span>Wed 10 February</span><Badge label="The daily disruption" tone="neutral" /></div>
            <div className="bp-story-row"><span className="bp-step-number">01</span><div><span className="bp-eyebrow">Something changes</span><h2>Sergi is off sick for a week.</h2><p>Three shifts affected. Start with today’s afternoon.</p></div></div>
            <div className="bp-story-metrics"><div><span>Afternoon staffing</span><strong>5 <span>→</span> 4</strong><small>Minimum 4 · target 5</small></div><div><span>Monthly impact</span><strong>+3</strong><small>shifts with no spare</small></div></div>
            <div className="bp-story-row"><span className="bp-step-number">02</span><div><span className="bp-eyebrow">See the tradeoff</span><h2>Cover the gap. Protect the month.</h2><p>Compare an extra shift with moving a nurse from the morning.</p></div></div>
            <div className="bp-story-outcome"><span className="bp-step-number">03</span><div><strong>Ask → review → apply</strong><p>A yes is an agreement. Apply changes the plan.</p></div></div>
          </div>
        </section>
        <section className="bp-deliverables" id="deliverables" aria-labelledby="bp-deliverables-title"><div className="bp-section-head"><div><span className="bp-eyebrow">Explore the proposal</span><h2 id="bp-deliverables-title">Everything for the review, in one place.</h2></div><p>Start with the prototype, or use the walkthrough to present the reasoning in order.</p></div><div className="bp-card-grid">{deliverables.map(({ n, title, type, text, href, Glyph }) => <Card key={n} title={title} href={href} eyebrow={`${n} / ${type}`} description={text} visual={<span className="bp-card-icon"><Glyph size={24} weight="fill" aria-hidden /></span>} />)}</div></section>
        <section className="bp-library" aria-labelledby="bp-library-title"><div><span className="bp-eyebrow">For a closer look</span><h2 id="bp-library-title">The material behind the decisions.</h2><p>The brief, domain model, staff data and desk research remain accessible without getting in the way of the presentation.</p><Link label="Browse the reference library" href="/prototype/documents#doc" iconEnd="arrow-right" style="label.md" /></div><nav aria-label="Supporting resources"><a href="/prototype/documents/brief">Original brief <ArrowRight size={16} aria-hidden /></a><a href="/prototype/documents/context">Ward & planning context <ArrowRight size={16} aria-hidden /></a><a href="/prototype/staff">Staff Sheet <ArrowRight size={16} aria-hidden /></a><a href="/prototype/documents/rules">Rules & evidence <ArrowRight size={16} aria-hidden /></a><a href="/prototype/documents/walkthrough">Presenter script & AI tools <ArrowRight size={16} aria-hidden /></a></nav></section>
      </main>
      <footer className="bp-footer"><span>Bloc · Hospital workforce planning</span><span>A design exercise · prototype and research hypotheses</span><Link label="Source on GitHub" href={REPO_URL} external style="label.sm" /></footer>
    </div>
  )
}
