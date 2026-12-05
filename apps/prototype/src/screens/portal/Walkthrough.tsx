import { EmptyState, PageHeader, Stack } from "@dna/web"
import { OVERVIEW } from "../../routes.ts"

/** Deliverable 5. The recorded video goes here once it exists. */
export function Walkthrough() {
  return (
    <main style={{ maxWidth: "calc(var(--dna-size-dialog-lg) * 2)", marginInline: "auto" }}>
      <Stack padding="lg" gap="xl">
        <PageHeader
          back={{ label: "Overview", href: OVERVIEW }}
          eyebrow="Deliverable 5"
          title="Walkthrough"
          description="A 3 to 5 minute video: the reasoning behind the design, what we would do with more time and what we got wrong."
        />
        <EmptyState title="Video coming soon" description="The recording is not ready yet." />
      </Stack>
    </main>
  )
}
