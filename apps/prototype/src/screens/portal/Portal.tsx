import { Card, Link, button } from "@dna/web"
import { CalendarBlank, GitBranch, Play, Stack, UsersThree, X } from "@phosphor-icons/react"
import { useRef } from "react"
import { REFERENCE } from "../../routes.ts"
import { BlocLogo } from "./BlocLogo.tsx"
import { HeroIllustration, type NoticeVariant } from "./HeroIllustration.tsx"
import { YOUTUBE_ID } from "./Walkthrough.tsx"
import "./portal.css"

/** The brief's five deliverables, in the brief's order. Everything else sits behind Reference. */
const deliverables = [
  { title: "Workflow", type: "Diagram", text: "Re-planning end to end: steps, decisions and gap states.", href: "/flow", Glyph: GitBranch },
  { title: "Clickable prototype", type: "Three key moments", text: "Sergi is off sick. See impact, rank cover, ask and apply.", href: "/prototype", Glyph: CalendarBlank },
  { title: "Two alternative directions", type: "Low fidelity", text: "Coverage board and open-shift offers, clickable at low fidelity.", href: "/alternatives", Glyph: Stack },
  { title: "Assumptions and questions", type: "Missing context", text: "Five key assumptions, stakeholder questions and what I got wrong.", href: "/assumptions", Glyph: UsersThree },
  { title: "Walkthrough", type: "Video · 3 to 5 minutes", text: "Design reasoning, key tradeoffs and what comes next.", href: "/walkthrough", Glyph: Play },
]

/** Review only: ?hero=pinned|header and ?mobile=hide pick the notice treatment. Removed once the owner picks one. */
function heroPreview(): { notice: NoticeVariant; hideNoticeOnMobile: boolean } {
  const q = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search)
  return { notice: q.get("hero") === "header" ? "header" : "pinned", hideNoticeOnMobile: q.get("mobile") === "hide" }
}

/** A small poster above the hero text; it plays the walkthrough in place, in a lightbox. */
function VideoChip() {
  const dialog = useRef<HTMLDialogElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const open = () => {
    if (frame.current) frame.current.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}?rel=0&autoplay=1" title="Bloc walkthrough" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`
    dialog.current?.showModal()
  }
  const stop = () => { if (frame.current) frame.current.innerHTML = "" }
  return (
    <>
      <button type="button" className="bp-video-chip" onClick={open}>
        <span className="bp-video-poster">
          <img src="/walkthrough-poster.jpg" alt="" />
          <span className="bp-video-play"><Play size={14} weight="fill" aria-hidden /></span>
        </span>
        <span className="bp-video-copy">
          <strong>Bloc in 5 minutes</strong>
          <span>Video walkthrough · 4:57</span>
        </span>
      </button>
      <dialog
        ref={dialog}
        className="bp-video-dialog"
        aria-label="Bloc walkthrough video"
        onClose={stop}
        onClick={(e) => { if (e.target === dialog.current) dialog.current.close() }}
      >
        <button type="button" className="bp-video-close" aria-label="Close video" onClick={() => dialog.current?.close()}>
          <X size={18} weight="bold" aria-hidden />
        </button>
        <div ref={frame} className="bp-video-frame" />
      </dialog>
    </>
  )
}

export function Portal() {
  const preview = heroPreview()
  return (
    <div className="bp-site">
      <main className="bp-main">
        <section className="bp-hero">
          <div className="bp-hero-copy">
            <BlocLogo size="md" />
            <VideoChip />
            <span className="bp-eyebrow">A design exercise · December 2026</span>
            <h1>Workforce planning<br />for hospitals</h1>
            <p>Scheduling case study for nurse managers handling daily incidents without breaking the monthly plan.</p>
            <div className="bp-hero-ctas">
              <a href="/prototype" className={`bp-cta ${button({ variant: "primary", size: "lg", iconOnly: false })}`}>Open the prototype</a>
              <a href="/walkthrough" className={`bp-cta ${button({ variant: "secondary", size: "lg", iconOnly: false })}`}>Watch the walkthrough</a>
            </div>
          </div>
          <HeroIllustration {...preview} />
        </section>
        <section aria-label="Deliverables" className="bp-card-grid">
          {deliverables.map(({ title, type, text, href, Glyph }, i) => (
            <Card
              key={href}
              title={title}
              href={href}
              eyebrow={`${i + 1} · ${type}`}
              description={text}
              visual={<span className="bp-card-icon"><Glyph size={24} weight="fill" aria-hidden /></span>}
              actions={<Link label="Open" href={href} iconEnd="arrow-right" style="label.md" />}
            />
          ))}
        </section>
        <footer className="bp-reference">
          <nav aria-label="Reference">
            <Link label="Reference: documents, research and staff" href={REFERENCE} external style="label.sm" />
            <Link label="AI tools used" href="/ai-tools" iconEnd="arrow-right" style="label.sm" />
          </nav>
          <span className="bp-author">Created by: <a href="https://www.miguelangelo.tech">Miguel Angelo</a></span>
        </footer>
      </main>
    </div>
  )
}
