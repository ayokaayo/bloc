import { Badge, Grid, Link, Stack, Surface, Text } from "@dna/web"
import { FlowDiagram } from "../../canvas/Canvas.tsx"
import { currentComparisonNodes, currentComparisonEdges, proposedComparisonNodes, proposedComparisonEdges } from "../../canvas/graph.ts"

export function FlowCompare() {
  return (
    <main style={{ paddingBottom: "calc(var(--dna-space-3xl) * 2)" }}>
      <Stack padding="lg" gap="lg">
        <Stack direction="row" justify="between" align="center" gap="md" wrap>
          <Link label="Back to the canvas" href="/" iconStart="arrow-left" />
          <Link label="Codex / Claude reasoning" href="/compare/proposals" />
        </Stack>
        <Stack gap="xs">
          <Text style="heading.lg" level={1}>The main flow, before and after</Text>
          <Text style="body.md" color="muted">Read both from top to bottom. Same job, fewer working moments; agreements and unresolved needs become visible.</Text>
        </Stack>
        <Grid columns={2} gap="lg">
          <Stack gap="md">
            <Stack direction="row" justify="between" align="center" gap="sm" wrap>
              <Text style="heading.md" level={2}>Current flow</Text>
              <Badge label="11 nodes · Existing canvas" />
            </Stack>
            <Text style="body.sm" color="muted">Separate assessments and cover-source branches. Agreement and waiting are implicit.</Text>
            <FlowDiagram nodes={currentComparisonNodes} edges={currentComparisonEdges} />
          </Stack>
          <Stack gap="md">
            <Stack direction="row" justify="between" align="center" gap="sm" wrap>
              <Text style="heading.md" level={2}>Simplified flow</Text>
              <Badge label="3 moments + states · Proposed" tone="accent" />
            </Stack>
            <Text style="body.sm" color="muted">One roster and one issue panel. Cover sources share a path; the supervisor still applies.</Text>
            <FlowDiagram nodes={proposedComparisonNodes} edges={proposedComparisonEdges} />
          </Stack>
        </Grid>
        <Surface border padding="md" background="sunken">
          <Stack gap="sm">
            <Text style="heading.sm">My verdict: simplify the decisions, make the commitments explicit.</Text>
            <Grid columns={3} gap="lg">
              <Stack gap="xs">
                <Text style="heading.sm" level={2}>Merge the assessment</Text>
                <Text style="body.sm">Plan, incident, impact and the minimum check become Understand. Consider margin, mix and uncertainty as well as minimums.</Text>
              </Stack>
              <Stack gap="xs">
                <Text style="heading.sm" level={2}>Unify the response</Text>
                <Text style="body.sm">Ward, float and agency become options in Resolve. Preview before asking. Track the owner, deadline and every required agreement.</Text>
              </Stack>
              <Stack gap="xs">
                <Text style="heading.sm" level={2}>Keep the final decision</Text>
                <Text style="body.sm">Recheck the live plan before Apply. Changed conditions return to Resolve; declined requests keep their history. Escalated never means covered.</Text>
              </Stack>
            </Grid>
          </Stack>
        </Surface>
        <Text style="body.sm" color="muted">Monitoring retains an owner and review time. Handoffs require acceptance. New facts trigger reassessment in either active state. These diagrams compare designs; the main canvas and roster behavior are unchanged.</Text>
      </Stack>
    </main>
  )
}
