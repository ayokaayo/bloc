/**
 * Bloc brand lockup: geometric shift-block symbol + bold lowercase/small-caps wordmark in Inter
 * with a custom curved lowercase "l" glyph so the curve renders crisply in every browser.
 */
export function BlocLogo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  return (
    <span className="bl-logo" data-size={size} role="img" aria-label="Bloc">
      <svg className="bl-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="12.5" height="12.5" rx="3.5" fill="var(--dna-color-teal-700)" />
        <rect x="2" y="17.5" width="12.5" height="12.5" rx="3.5" fill="var(--dna-color-teal-600)" />
        <rect x="17.5" y="17.5" width="12.5" height="12.5" rx="3.5" fill="var(--dna-color-teal-300)" />
        <rect
          x="17.5"
          y="2"
          width="12.5"
          height="12.5"
          rx="3.5"
          fill="var(--dna-color-teal-100)"
          stroke="var(--dna-color-teal-500)"
          strokeWidth="1.6"
          strokeDasharray="2.8 2"
        />
        <rect className="bl-mark-cover" x="19.25" y="3.75" width="9" height="9" rx="2.2" fill="var(--dna-color-teal-500)" />
      </svg>
      <span className="bl-wordmark" aria-hidden="true">
        <span>b</span>
        <svg className="bl-curved-l" viewBox="1.5 0.1 6.8 15.6" fill="currentColor" aria-hidden="true">
          <path d="M1.8 0.25h3.5v10.65c0 0.96 0.4 1.46 1.32 1.46 0.48 0 0.92-0.08 1.38-0.24v2.66c-0.66 0.26-1.46 0.42-2.38 0.42-2.42 0-3.82-1.22-3.82-3.74V0.25Z" />
        </svg>
        <span>oc</span>
      </span>
    </span>
  )
}
