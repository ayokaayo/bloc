import { Link } from "@dna/web"
import { OVERVIEW } from "../../routes.ts"
import "../assumptions/assumptions.css"
import "./ai-tools.css"

/** The brief asks which AI-assisted tools were used. Mirrors docs/ai-tools.md. */
const ClaudeCodeLogo = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M21 10.5h3v3h-3v3h-1.5v3H18v-3h-1.5v3H15v-3H9v3H7.5v-3H6v3H4.5v-3H3v-3H0v-3h3v-6h18Zm-15 0h1.5v-3H6Zm10.5 0H18v-3h-1.5z" /></svg>
)
const OpenAiLogo = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z" /></svg>
)
/** DNA's still mark, from vendor/dna/docs/brand/dna-logo.svg (same as on miguelangelo.tech). */
const DnaLogo = () => (
  <svg viewBox="193 130 908 908" fill="currentColor" aria-hidden>
    <path d="M 473.5 294.056 C 405.479 300.719 331.142 338.463 288.724 387.875 C 229.482 456.887 222.609 553.501 271.749 626.5 C 297.406 664.613 335.379 690.085 380.898 699.714 C 399.493 703.648 428.568 703.634 447.256 699.683 C 472.472 694.351 500.853 682.4 524 667.366 C 545.229 653.578 570.706 642.274 590.5 637.861 C 601.065 635.506 624.65 636.268 636.337 639.342 C 672.098 648.747 701.854 675.051 716.351 710.072 C 723.986 728.517 726.564 743.331 727.475 774 C 728.504 808.665 731.996 830.741 740.048 853.5 C 754.202 893.504 781.075 920.624 817.5 931.662 C 830.798 935.692 860.46 935.738 875.228 931.752 C 957.507 909.544 1019.69 818.556 1011.057 733 C 1004.689 669.883 969.726 625.514 915.14 611.276 C 898.792 607.011 869.902 607.232 852.782 611.752 C 831.357 617.409 813.11 626.526 789.5 643.368 C 775.3 653.498 768.934 657.047 759.538 660.07 C 727.012 670.536 688.392 647.011 667.158 603.796 C 650.615 570.128 646.146 536.619 652.515 494 C 669.333 381.454 598.871 292.176 494 293.156 C 487.125 293.22 477.9 293.625 473.5 294.056"/>
    <path d="M 0 -1 C .58 -1.08 1.03 -.53 1 .04 C .97 .63 .45 1.05 -.12 .98 C -.72 .91 -1.05 .48 -.98 -.1 C -.92 -.67 -.48 -.99 0 -1 Z" transform="translate(937 365) rotate(-27) scale(115 132)"/>
  </svg>
)

const NeonLogo = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M12 2c.6 5.2 4.8 9.4 10 10-5.2.6-9.4 4.8-10 10-.6-5.2-4.8-9.4-10-10 5.2-.6 9.4-4.8 10-10Z" />
  </svg>
)

const TOOLS = [
  { name: "Claude Code", logo: <ClaudeCodeLogo />, tone: "claude", use: "Orchestrated the work through different agents, and generated the mock data, the context, the scenario and research. I manually reviewed every piece." },
  { name: "Codex", logo: <OpenAiLogo />, tone: "openai", use: "Ran adversarial reviews, generated the staff portraits, and produced one of the alternative directions and several layout variants." },
  { name: "DNA", logo: <DnaLogo />, tone: "dna", href: "https://www.miguelangelo.tech/work/dna", use: "My own custom-made design harness and prototyping tool. Every component and UX pattern comes from it." },
] as const

export function AiToolsPage() {
  return (
    <>
      <nav className="as-back" aria-label="Back"><Link label="Overview" href={OVERVIEW} iconStart="arrow-left" style="label.md" /></nav>
      <main className="as-page">
        <header className="as-intro">
          <h1>AI tools used</h1>
          <p>Every design decision, cut and review was mine. I used these tools to compress domain research, iterate on the live prototype faster, and pressure-test weak spots.</p>
        </header>
        <ul className="ai-list">
          {TOOLS.map((t) => (
            <li key={t.name} className="ai-card">
              <span className="ai-icon" data-tone={t.tone}>{t.logo}</span>
              <h2>{"href" in t ? <Link label={t.name} href={t.href} external style="heading.lg" /> : t.name}</h2>
              <p>{t.use}</p>
            </li>
          ))}
        </ul>
        <aside className="ai-experiment" aria-label="Experimental addition">
          <div className="ai-experiment-head">
            <span className="ai-icon" data-tone="neon"><NeonLogo /></span>
            <div className="ai-experiment-title">
              <h2>Antigravity · Gemini Neon</h2>
              <span className="ai-exp-pill">Last-minute experiment</span>
            </div>
          </div>
          <p>
            Added at the very end to test the new Neon model inside a live workflow.
            <br />
            Used to create the brand mark and floating hero, trim the presentation down, and run adversarial collaboration alongside Claude.
          </p>
        </aside>
      </main>
    </>
  )
}
