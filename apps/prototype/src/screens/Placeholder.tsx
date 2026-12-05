import { EmptyState, Link, Stack } from "@dna/web"
import type { GraphNode } from "../canvas/graph.ts"

/** Stands in for a screen that is on the canvas but not built yet. */
export function Placeholder({ node }: { node: GraphNode }) {
  return (
    <Stack padding="xl" gap="lg" align="center">
      <EmptyState title={node.title} description={node.description ?? "This screen is not built yet."} />
      <Link label="Back to the canvas" href="/flow" />
    </Stack>
  )
}
