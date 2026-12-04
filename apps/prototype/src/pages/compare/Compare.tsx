import { Badge, Grid, Icon, Link, Section, Select, Stack, Surface, Text } from "@dna/web"
import { useState } from "react"
import { REPO_URL } from "../../canvas/graph.ts"
import { proposals, safeguards, scenarios, type Proposal, type Scenario } from "./comparison.ts"

function ProposalColumn({ proposal }: { proposal: Proposal }) {
  return (
    <section aria-labelledby={`proposal-${proposal.id}`}>
      <Surface background={proposal.recommended ? "raised" : "canvas"} border padding="md">
        <Stack gap="md">
          <div style={{ minHeight: "calc(var(--dna-space-3xl) * 1.5)" }}>
            <Stack gap="xs">
              <Stack direction="row" align="center" justify="between" gap="sm" wrap>
                <div id={`proposal-${proposal.id}`}><Text style="heading.md" level={2}>{proposal.name}</Text></div>
                {proposal.recommended && <Badge label="Recommended for v1" tone="accent" />}
              </Stack>
              <Text style="heading.sm">{proposal.stance}</Text>
              <Text style="body.sm" color="muted">{proposal.structure}</Text>
            </Stack>
          </div>

          <ol style={{ display: "grid", gap: "var(--dna-space-xs)", listStyle: "none", padding: 0, margin: 0 }}>
            {proposal.steps.map((step, index) => (
              <li key={step.event}>
                <Stack gap="xs">
                  {index > 0 && <Stack align="center"><Icon name="arrow-down" color="muted" /></Stack>}
                  <div style={{ display: "grid", minHeight: "calc(var(--dna-space-3xl) * 2)" }}>
                    <Surface border padding="sm" background={step.approval ? "raised" : "surface"} {...(step.approval ? { shadow: "raised" as const } : {})}>
                      <Stack gap="xs">
                        <Stack direction="row" justify="between" align="center" gap="xs" wrap>
                          <Text style="label.sm" color="muted">{step.event}</Text>
                          {step.approval && <Badge label="Approval here" tone="accent" iconStart="hand" />}
                        </Stack>
                        <Text style="heading.sm" level={3}>{step.title}</Text>
                        <Text style="body.sm" color="muted">{step.description}</Text>
                        <Text style="label.sm">{step.actor}</Text>
                      </Stack>
                    </Surface>
                  </div>
                </Stack>
              </li>
            ))}
          </ol>

          <Stack gap="xs">
            <Text style="body.sm"><strong>Gains:</strong> {proposal.strength}</Text>
            <Text style="body.sm" color="muted"><strong>Trade-off:</strong> {proposal.cost}</Text>
          </Stack>
        </Stack>
      </Surface>
    </section>
  )
}

export function Compare() {
  const [scenario, setScenario] = useState<Scenario>("accepted")
  return (
    <main style={{ paddingBottom: "calc(var(--dna-space-3xl) * 2)" }}>
      <Stack padding="lg" gap="lg">
        <Stack direction="row" align="center" justify="between" gap="md" wrap>
          <Link label="Back to the flow comparison" href="/compare" iconStart="arrow-left" style="label.md" />
          <Badge label="Design comparison · Proposal" tone="neutral" />
        </Stack>

        <Stack gap="xs">
          <Text style="heading.lg" level={1}>Where should the decision sit?</Text>
          <Text style="body.md" color="muted">Independent proposals, aligned by the same four events. The key difference is when the supervisor authorises a roster change.</Text>
        </Stack>

        <Surface border padding="md" background="sunken">
          <Stack gap="xs">
            <Text style="heading.sm">My verdict: Claude’s two loops, with an explicit Apply for v1.</Text>
            <Text style="body.sm">One issue panel, one response list and one decision history. Preview before asking; recheck before applying. Defer automatic application until its authority is validated.</Text>
          </Stack>
        </Surface>

        <Grid columns={3} gap="lg">
          {proposals.map((proposal) => <ProposalColumn key={proposal.id} proposal={proposal} />)}
        </Grid>

        <Section title="Test the difference" description="The same situation, handled by each proposal. These examples illustrate the designs; they do not change the roster.">
          <Stack gap="md">
            <div style={{ maxWidth: "var(--dna-size-dialog-md)" }}>
              <Select label="Situation" options={scenarios} defaultValue={scenario} onChange={(value) => setScenario(value as Scenario)} />
            </div>
            <div aria-live="polite" aria-atomic="true">
              <Grid columns={3} gap="lg">
                {proposals.map((proposal) => (
                  <Surface key={proposal.id} border padding="md" background={proposal.recommended ? "raised" : "surface"}>
                    <Stack gap="xs">
                      <Text style="label.sm" color="muted">{proposal.name}</Text>
                      <Text style="heading.sm" level={3}>{proposal.situations[scenario].title}</Text>
                      <Text style="body.sm">{proposal.situations[scenario].description}</Text>
                    </Stack>
                  </Surface>
                ))}
              </Grid>
            </div>
          </Stack>
        </Section>

        <Section title="Simplify the process, preserve the safeguards">
          <Grid columns={3} gap="lg">
            {safeguards.map((item) => (
              <Stack key={item.title} gap="xs">
                <Text style="heading.sm" level={3}>{item.title}</Text>
                <Text style="body.sm" color="muted">{item.description}</Text>
              </Stack>
            ))}
          </Grid>
        </Section>

        <Surface border padding="md">
          <Stack gap="xs">
            <Text style="heading.sm">Build first; automate later.</Text>
            <Text style="body.sm">Start with explained options, recorded phone or message agreements, and supervisor Apply. Defer parallel broadcasts, learned acceptance scoring and agency integrations.</Text>
            <Text style="body.sm" color="muted">Still to settle: when lost staffing margin needs action, who can accept a residual gap, and which changes invalidate an earlier agreement.</Text>
          </Stack>
        </Surface>

        <Stack gap="sm">
          <Text style="body.sm" color="muted">Codex and Claude analysed the same source material independently. This is a design hypothesis based on desk research; the approval model still needs validation with a supervisor.</Text>
          <Stack direction="row" gap="md" wrap>
            <Link label="Supervisor journey" href={`${REPO_URL}/blob/main/docs/journey.md`} external style="label.sm" />
            <Link label="Cover-ranking research" href={`${REPO_URL}/blob/main/docs/cover-ranking.md`} external style="label.sm" />
          </Stack>
        </Stack>
      </Stack>
    </main>
  )
}
