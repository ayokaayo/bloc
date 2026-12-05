import { Badge, Card, Grid, Link, List, ListItem, PageHeader, Section, Stack, Text } from "@dna/web"
import { documents } from "../pages/documents/catalog.ts"
import { nodes, REPO_URL } from "./graph.ts"

const staff = nodes.find(node => node.id === "nurses")!
const references = documents.filter(doc => doc.category === "Project")
const research = documents.filter(doc => doc.category === "Research")

/** A project overview: useful destinations first, then the material that supports them. */
export function Index() {
  return (
    <main style={{ maxWidth: "calc(var(--dna-size-dialog-lg) * 2)", marginInline: "auto", paddingBottom: "calc(var(--dna-space-3xl) * 2)" }}>
      <Stack padding="lg" gap="xl">
        <PageHeader
          title="Reference library"
          back={{ label: "Case study portal", href: "/" }}
          eyebrow="Bloc / Supporting material"
          description="The brief, domain assumptions and desk research behind the proposal. Main deliverables and presenter mode are on the portal."
        />
        <Section title="Explore">
          <Grid columns={2} gap="lg">
            <Card
              title={staff.title} href={staff.route!} eyebrow="44 people · February 2027 demo"
              description="Browse the ward and the agency list. Open a person to see their profile, availability and workload."
              meta={<Badge label="Interactive" tone="accent" />}
            />
            <Card
              title="Re-planning flow" href="/flow" eyebrow="Canvas"
              description="Follow the process from a reported incident to an updated roster, with its decisions and branches."
              meta={<Badge label="Diagram" />}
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
