import { Badge, Card, Grid, Link, List, ListItem, PageHeader, Section, Stack, Text } from "@dna/web"
import { documents } from "../pages/documents/catalog.ts"
import { OVERVIEW } from "../routes.ts"
import { REPO_URL } from "./graph.ts"

// Assumptions and alternatives are deliverables, opened from the overview; their written notes stay here.
const references = documents.filter(doc => doc.category === "Project" && doc.slug !== "assumptions")
const research = documents.filter(doc => doc.category === "Research")

/** Reference: the material behind the five deliverables, out of their way. */
export function Index() {
  return (
    <main style={{ maxWidth: "calc(var(--dna-size-dialog-lg) * 2)", marginInline: "auto", paddingBottom: "calc(var(--dna-space-3xl) * 2)" }}>
      <Stack padding="lg" gap="xl">
        <PageHeader
          title="Reference"
          back={{ label: "Overview", href: OVERVIEW }}
          description="The brief, the domain, the staff data and the desk research behind the five deliverables."
        />
        <Section title="Explore">
          <Grid columns={2} gap="lg">
            <Card
              title="Staff Sheet" href="/prototype/staff" eyebrow="44 people · February 2027 demo"
              description="Browse the ward and the agency list. Open a person to see their profile, availability and workload."
              meta={<Badge label="Interactive" tone="accent" />}
            />
            <Card
              title="Presenter mode" href="/walkthrough/present" eyebrow="Rehearsal"
              description="The guided route used to rehearse the walkthrough, with speaker notes."
              meta={<Badge label="Tool" />}
            />
          </Grid>
        </Section>
        <div id="doc">
          <Grid columns={2} gap="lg">
            <Section title="Project references" description="The brief, current flow and delivery notes.">
              <List label="Project references">
                {references.map(doc => <ListItem key={doc.slug} title={doc.title} href={`/documents/${doc.slug}`} icon="file" {...(doc.status === "Draft" ? { meta: "Draft" } : {})} />)}
              </List>
            </Section>
            <Section title="Research" description="Desk research informing the prototype.">
              <List label="Research documents">
                {research.map(doc => <ListItem key={doc.slug} title={doc.title} href={`/documents/${doc.slug}`} icon="file" />)}
              </List>
            </Section>
          </Grid>
        </div>
        <Stack direction="row" align="center" justify="between" gap="md" wrap>
          <Text style="body.sm" color="muted">Scenario A is interactive. Ranking and re-check explanations remain illustrative.</Text>
          <Link label="Source on GitHub" href={REPO_URL} external style="label.sm" />
        </Stack>
      </Stack>
    </main>
  )
}
