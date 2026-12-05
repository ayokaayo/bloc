import { Badge, Card, Grid, Link, Markdown, PageHeader, Section, Stack, Surface, Text } from "@dna/web"
import { REPO_URL } from "../../canvas/graph.ts"
import { documents, sectionsOf, type Document } from "./catalog.ts"

export function Documents({ document }: { document: Document }) {
  const content = sectionsOf(document.text)
  const related = documents.filter(d => d.slug !== document.slug && d.category === (document.category === "Project" ? "Research" : "Project"))
  return (
    <main style={{ maxWidth: "calc(var(--dna-size-dialog-lg) * 2)", marginInline: "auto", paddingBottom: "calc(var(--dna-space-3xl) * 2)" }}>
      <Stack padding="lg" gap="lg">
        <PageHeader
          back={{ label: "Reference library", href: "/index#doc" }}
          eyebrow={`${document.category} / Reference library`}
          title={document.title}
          description={document.description}
        />
        <Stack direction="row" justify="between" align="center" gap="md" wrap>
          <Badge label={document.status} tone={document.status === "Reference" ? "neutral" : "warning"} />
          <Stack direction="row" gap="md" wrap>
            <Link label="Portal" href="/" style="label.sm" />
            <Link label="Workflow" href="/flow" style="label.sm" />
            <Link label="Source on GitHub" href={`${REPO_URL}/blob/main/${document.source}`} external style="label.sm" />
          </Stack>
        </Stack>
        <nav aria-label="Project documents">
          <Surface border padding="sm" background="sunken">
            <Stack direction="row" gap="lg" wrap>
              <Link label="Staff Sheet" href="/nurses" style="label.sm" />
              {documents.filter(d => d.category === "Project" && d.slug !== "context").map(d => (
                d.slug === document.slug
                  ? <Text key={d.slug} style="label.sm"><strong aria-current="page">{d.title}</strong></Text>
                  : <Link key={d.slug} label={d.title} href={`/documents/${d.slug}`} style="label.sm" />
              ))}
            </Stack>
          </Surface>
        </nav>
        {content.introduction.trim() && <Markdown text={content.introduction} />}
        {content.sections.length > 1 && (
          <nav aria-label="On this page">
            <Stack gap="sm">
              <Text style="label.sm" color="muted">ON THIS PAGE</Text>
              <Stack direction="row" gap="md" wrap>
                {content.sections.map(section => <Link key={section.id} label={section.title} href={`#${section.id}`} style="label.sm" />)}
              </Stack>
            </Stack>
          </nav>
        )}
        <Stack gap="lg">
          {content.sections.map(section => (
            <section key={section.id} id={section.id} style={{ scrollMarginTop: "var(--dna-space-lg)", minWidth: 0 }} aria-labelledby={`${section.id}-title`}>
              <Surface border padding="lg">
                <Stack gap="md">
                  <div id={`${section.id}-title`}><Text style="heading.md" level={2}>{section.title}</Text></div>
                  <Markdown text={section.text} />
                </Stack>
              </Surface>
            </section>
          ))}
        </Stack>
        <Section title={document.category === "Project" ? "Supporting research" : "Project references"} description="Continue reading without leaving the prototype.">
          <Grid columns={3} gap="md">
            {related.map(d => <Card key={d.slug} title={d.title} description={d.description} eyebrow={d.status} href={`/documents/${d.slug}`} />)}
          </Grid>
        </Section>
      </Stack>
    </main>
  )
}
