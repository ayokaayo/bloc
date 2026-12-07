import { Icon, Link } from "@dna/web"
import {
  ArrowDown,
  ArrowRight,
  ArrowSquareOut,
  Clock,
  DeviceMobile,
  Funnel,
  Hospital,
  IdentificationBadge,
  Kanban,
  Megaphone,
  PlayCircle,
  Ranking,
  Scales,
  Tag,
  UsersThree,
  WarningCircle,
  Shuffle,
  ChatsCircle,
  Star,
  type Icon as PhosphorIcon,
} from "@phosphor-icons/react"
import { useRef, useState, type ReactNode } from "react"
import { OVERVIEW } from "../../routes.ts"
import { alternativeB } from "../alternatives/claude/AlternativeB.tsx"
import { alternativeA } from "../alternatives/codex/CoverageBoard.tsx"
import { GOT_WRONG } from "../assumptions/Assumptions.tsx"
import { OPTIONS, SCENARIO } from "../workspace/options.ts"
import { OptionItem } from "../workspace/Panel.tsx"
import { planWithIncident } from "../workspace/Workspace.tsx"
import "./walkthrough.css"

/** The YouTube video id, the part after `v=` in its link. Empty until the video is uploaded: the page shows a placeholder. */
const YOUTUBE_ID = ""

/** Where each part starts in the video, in seconds. Placeholders from the script's timings: set them from the final cut. */
const AT = {
  impact: 75,
  cover: 100,
  apply: 135,
  alternatives: 160,
  moreTime: 215,
  gotWrong: 235,
} as const

/** Deliverable 5: the video, then an overview of what it shows for anyone who won't watch it all. */
export function Walkthrough() {
  const [start, setStart] = useState<number | undefined>(undefined)
  const video = useRef<HTMLDivElement>(null)
  const jump = (seconds: number) => {
    if (YOUTUBE_ID) setStart(seconds)
    video.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }
  return (
    <>
      <nav className="wt-back" aria-label="Back"><Link label="Overview" href={OVERVIEW} iconStart="arrow-left" style="label.md" /></nav>
      <main className="wt-page">
        <header className="wt-intro">
          <span className="wt-eyebrow">Deliverable 5 · Walkthrough</span>
          <h1>Walkthrough</h1>
          <p>A short video on the reasoning behind Bloc. Below it, an overview of what the video shows, for a quicker read.</p>
        </header>

        <div ref={video} className="wt-video">
          {YOUTUBE_ID ? (
            <iframe
              key={start}
              src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}?rel=0${start !== undefined ? `&start=${start}&autoplay=1` : ""}`}
              title="Bloc walkthrough"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="wt-video-empty">
              <PlayCircle size={64} weight="fill" aria-hidden />
              <strong>Video coming soon</strong>
              <span>The overview below covers what it will show.</span>
            </div>
          )}
        </div>

        <Intro />

        <Part title="The prototype: three moments" onJump={jump} lead="One story: Sergi is off sick for a week.">
          <ol className="wt-moments">
            <Moment n={1} title="See the impact" at={AT.impact} onJump={jump} href="/prototype?step=impact">
              An alert arrives from his app. One incident opens three gaps. This afternoon is the urgent one. The other two wait under Coming up, so nothing gets lost.
            </Moment>
            <Moment n={2} title="Choose cover" at={AT.cover} onJump={jump} href="/prototype?step=options">
              Ward nurses and agency are ranked in one list. The Best fit comes with a reason, and every option shows what it changes in the month before anyone is asked.
            </Moment>
            <Moment n={3} title="Ask and apply" at={AT.apply} onJump={jump} href="/prototype?step=recheck">
              Ainhoa accepts on her phone. Bloc checks it still fits the plan, then the manager applies it. The two gaps coming up stay visible until they are settled.
            </Moment>
          </ol>
        </Part>

        <Part title="Two alternative directions" at={AT.alternatives} onJump={jump} lead="Sketched at low fidelity, each around a different question.">
          <div className="wt-alts">
            <Alt Glyph={Kanban} name="A · Coverage board" question={alternativeA.question} good="Good at follow-ups." cost="Each nurse's pattern gets lost." />
            <Alt Glyph={Megaphone} name="B · Open-shift offers" question={alternativeB.question} good="Nurses answer in parallel." cost="Only works for extra shifts, and a rushed manager may take the first yes." />
          </div>
          <p className="wt-verdict">
            <Star size={20} weight="fill" aria-hidden />
            <span>The roster stays the main direction, because it shows the monthly impact before anything is applied.</span>
          </p>
          <Link label="See both alternatives" href="/alternatives" iconEnd="arrow-right" style="label.md" />
        </Part>

        <Part title="With more time" at={AT.moreTime} onJump={jump}>
          <ul className="wt-more">
            {MORE_TIME.map((m) => (
              <li key={m.title}>
                <span className="wt-ic"><m.Glyph size={22} weight="fill" aria-hidden /></span>
                <strong>{m.title}</strong>
                <p>{m.text}</p>
              </li>
            ))}
          </ul>
        </Part>

        <Part title="What I think I got wrong" at={AT.gotWrong} onJump={jump} tone="warning">
          <ul className="wt-wrong">
            {WRONG_HERE.map((w) => (
              <li key={w.title}>
                <span className="wt-ic" data-tone="warning"><Icon name={w.icon} size="md" color="warning" /></span>
                <strong>{w.title}</strong>
                <p>{w.text}</p>
              </li>
            ))}
          </ul>
        </Part>
      </main>
    </>
  )
}

const MORE_TIME: { Glyph: PhosphorIcon; title: string; text: string }[] = [
  { Glyph: Ranking, title: "A real ranking engine", text: "Live ranking for any gap, on top of the rule checks and month figures already built." },
  { Glyph: Shuffle, title: "A sandbox mode", text: "Random incidents and adjustable staffing, to stress the design." },
  { Glyph: DeviceMobile, title: "Mobile for managers", text: "Deliberately kept desktop deep rather than shrinking a 30×28 roster onto a phone." },
  { Glyph: ChatsCircle, title: "Test with real managers", text: "Above all: put it in front of the people who would use it." },
]

/** Mobile lives under With more time on this page, so it shows once. */
const WRONG_HERE = GOT_WRONG.filter((w) => !/mobile/i.test(w.title))

/* ---------- The intro slide, as a page section. Wording approved line by line: keep it exact. ---------- */

const CONTEXT: { Glyph: PhosphorIcon; title: string; text: ReactNode }[] = [
  { Glyph: Hospital, title: "32 beds · 30 nurses", text: <>Surgical ward, private hospital<br />in Catalonia. Nursing staff only</> },
  { Glyph: Clock, title: "5 · 4 · 3", text: "Minimum nurses per 8-hour shift. The plan adds one spare to each" },
  { Glyph: UsersThree, title: "2–4 of 12", text: "Agency nurses free on a given day" },
  { Glyph: Scales, title: "Law + agreement", text: "Spanish labour law and the Catalan health agreement set who can work" },
  { Glyph: IdentificationBadge, title: "1 manager", text: "One monthly plan, incidents reported daily (app or manual)" },
]

const ENGINE: { Glyph: PhosphorIcon; title: string; line: string; sub: ReactNode }[] = [
  { Glyph: Funnel, title: "Filter", line: "Remove nurses who can't legally work the shift", sub: "Rest, hours, leave: hard limits, even if the nurse says yes" },
  { Glyph: Ranking, title: "Rank", line: "Order the rest: month impact, cost, fairness", sub: <>Fixed order, no weights.<br />Own staff before agency</> },
  { Glyph: Tag, title: "Label", line: "Mark what each needs and what it changes", sub: <>Needs the nurse's yes<br />The manager's OK</> },
]

const incidentPlan = planWithIncident({ staffId: SCENARIO.staffId, start: SCENARIO.start, end: SCENARIO.end, reason: SCENARIO.reason })
const bestFit = OPTIONS[0]!

function Intro() {
  return (
    <section className="wt-slide" aria-labelledby="wt-slide-title">
      <header>
        <h2 id="wt-slide-title">Nurse staffing changes, with the whole month&rsquo;s impact up front.</h2>
        <p>Even with a plan in place, daily incidents disrupt it. Bloc shows how each change impacts the month.</p>
      </header>
      <div className="wt-cols">
        <section className="wt-col">
          <h3><em>What is it?</em>Context and assumptions</h3>
          <ul className="wt-ctx">
            {CONTEXT.map((c) => (
              <li key={c.title}>
                <span className="wt-ic" data-size="lg"><c.Glyph size={28} weight="fill" aria-hidden /></span>
                <div><strong>{c.title}</strong><p>{c.text}</p></div>
              </li>
            ))}
          </ul>
        </section>
        <section className="wt-col">
          <h3><em>What does it do?</em>How it picks cover</h3>
          <div className="wt-ends">
            <span className="wt-chip"><WarningCircle size={18} weight="fill" aria-hidden />A gap opens</span>
            ward nurses and agency list go in
          </div>
          <div className="wt-engine">
            <ol className="wt-steps">
              {ENGINE.map((s, i) => (
                <li key={s.title}>
                  {i > 0 && <span className="wt-down"><ArrowDown size={22} weight="fill" aria-hidden /></span>}
                  <div className="wt-step">
                    <span className="wt-ic" data-size="lg" data-solid=""><b>{i + 1}</b><s.Glyph size={28} weight="fill" aria-hidden /></span>
                    <div><h4>{s.title}</h4><p>{s.line}</p><small>{s.sub}</small></div>
                  </div>
                </li>
              ))}
            </ol>
            <span className="wt-link"><ArrowRight size={28} weight="fill" aria-hidden /></span>
            <figure className="wt-sees">
              <figcaption>What the manager sees</figcaption>
              <div className="wt-card bw-shell" inert>
                <ol className="bw-options">
                  <OptionItem option={bestFit} rank={1} best selected onSelect={() => {}} plan={incidentPlan} details={false} />
                </ol>
              </div>
              <p>The manager picks, the nurse is asked</p>
            </figure>
          </div>
        </section>
      </div>
    </section>
  )
}

/* ---------- Parts of the video ---------- */

function Stamp({ at, onJump }: { at: number; onJump: (s: number) => void }) {
  const label = `${Math.floor(at / 60)}:${String(at % 60).padStart(2, "0")}`
  return (
    <button type="button" className="wt-stamp" onClick={() => onJump(at)} aria-label={`Watch from ${label}`}>
      <PlayCircle size={16} weight="fill" aria-hidden />{label}
    </button>
  )
}

function Part(props: { title: string; at?: number; onJump: (s: number) => void; lead?: string; tone?: "warning"; children: ReactNode }) {
  return (
    <section className="wt-part" {...(props.tone ? { "data-tone": props.tone } : {})}>
      <header>
        <div className="wt-part-title"><h2>{props.title}</h2>{props.at !== undefined && <Stamp at={props.at} onJump={props.onJump} />}</div>
        {props.lead && <p>{props.lead}</p>}
      </header>
      {props.children}
    </section>
  )
}

function Moment(props: { n: number; title: string; at: number; onJump: (s: number) => void; href: string; children: ReactNode }) {
  return (
    <li className="wt-moment">
      <div className="wt-moment-head">
        <span className="wt-n">Moment {props.n}</span>
        <Stamp at={props.at} onJump={props.onJump} />
      </div>
      <h3>{props.title}</h3>
      <p>{props.children}</p>
      <a className="wt-try" href={props.href}>Try it in the prototype <ArrowSquareOut size={16} weight="fill" aria-hidden /></a>
    </li>
  )
}

function Alt(props: { Glyph: PhosphorIcon; name: string; question: string; good: string; cost: string }) {
  return (
    <div className="wt-alt">
      <span className="wt-ic"><props.Glyph size={22} weight="fill" aria-hidden /></span>
      <span className="wt-n">{props.name}</span>
      <h3>&ldquo;{props.question}&rdquo;</h3>
      <p><strong>Makes easier:</strong> {props.good}</p>
      <p><strong>Tradeoff:</strong> {props.cost}</p>
    </div>
  )
}
