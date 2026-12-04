import { Card, Grid, Link, PageHeader, Section, Stack } from "@dna/web"
import { GROUPS, linksOf, nodes, REPO_URL } from "./graph.ts"

/** The same nodes as the canvas, as a plain list: for phones and quick reviews. */
export function Index() {
  return (
    <Stack padding="lg" gap="xl">
      <PageHeader
        title="Bloc"
        description="Re-planning nurse rosters when incidents hit. Prototype screens, flow steps and supporting material."
        level={1}
      />
      <Stack direction="row" gap="md">
        <Link label="Canvas view" href="/" />
        <Link label="Repository" href={REPO_URL} external />
      </Stack>
      {GROUPS.map((group) => (
        <div key={group.id} id={group.id}>
          <Section title={group.title}>
            <Grid columns={3}>
              {nodes
                .filter((n) => n.group === group.id)
                .map((n) => {
                  const [main, ...rest] = linksOf(n)
                  return (
                    <Card
                      key={n.id}
                      title={n.title}
                      {...(n.eyebrow ? { eyebrow: n.eyebrow } : {})}
                      {...(n.description ? { description: n.description } : {})}
                      {...(main && rest.length === 0 ? { href: main.href } : {})}
                    >
                      {rest.length > 0 && (
                        <Stack direction="row" gap="md" wrap>
                          {linksOf(n).map((l) => (
                            <Link key={l.href} label={l.label} href={l.href} style="label.sm" {...(l.href.startsWith("http") ? { external: true } : {})} />
                          ))}
                        </Stack>
                      )}
                    </Card>
                  )
                })}
            </Grid>
          </Section>
        </div>
      ))}
    </Stack>
  )
}
