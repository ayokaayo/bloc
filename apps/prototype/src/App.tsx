import { AiToolsPage } from "./screens/ai-tools/AiTools.tsx"
import { AssumptionsPage } from "./screens/assumptions/Assumptions.tsx"
import { EmptyState, IconStyle, Link, Stack } from "@dna/web"
import type { ThemeName } from "@dna/tokens"
import { useEffect, type ReactNode } from "react"
import { Documents } from "./pages/documents/Documents.tsx"
import { documents } from "./pages/documents/catalog.ts"
import { Canvas } from "./canvas/Canvas.tsx"
import { FlowCanvas } from "./canvas/FlowVariants.tsx"
import { Index } from "./canvas/Index.tsx"
import { AlternativesPage } from "./screens/alternatives/Alternatives.tsx"
import { screens } from "./screens/index.ts"
import { Portal } from "./screens/portal/Portal.tsx"
import { Presentation } from "./screens/portal/Presentation.tsx"
import { Walkthrough } from "./screens/portal/Walkthrough.tsx"
import { OVERVIEW, setTitle } from "./routes.ts"
import { ThemeSwitch } from "./theme/ThemeSwitch.tsx"
import { useTheme } from "./theme/theme.ts"

/**
 * A path router: each address is one page, and links between pages are plain links, so Back always works.
 * The sitemap is in routes.ts. The Worker serves index.html for every path (single-page-application fallback in wrangler.jsonc).
 */
export function App() {
  const theme = useTheme()
  // The target does not exist until React mounts on a direct /reference#doc visit.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (id) document.getElementById(id)?.scrollIntoView()
  }, [])
  const path = currentPath()
  return (
    <IconStyle weight={theme.iconWeight}>
      <Page themeName={theme.theme} />
      {/* An extra for reference reading only: on the deliverables it would cover their content and actions. */}
      {window.self === window.top && (path === "/reference" || path.startsWith("/documents/")) && <ThemeSwitch {...theme} />}
    </IconStyle>
  )
}

const currentPath = () => window.location.pathname.replace(/\/+$/, "") || "/"

function Page({ themeName }: { themeName: ThemeName }): ReactNode {
  const path = currentPath()
  if (path === "/") return <Titled><Portal /></Titled>
  // Themes change card dimensions. Fit the canvas again using the new measurements.
  if (path === "/flow") {
    // Two redesigns side by side for the owner to pick from (2026-12-06): ?v=a (default), ?v=b, ?v=old for the current one.
    const v = new URLSearchParams(window.location.search).get("v")
    return <Titled page="Workflow">{v === "old" ? <Canvas key={themeName} /> : <FlowCanvas key={`${themeName}-${v}`} variant={v === "b" ? "b" : "a"} />}</Titled>
  }
  if (path === "/alternatives") return <Titled page="Alternatives"><AlternativesPage /></Titled>
  if (path === "/assumptions") return <Titled page="Assumptions"><AssumptionsPage /></Titled>
  if (path === "/ai-tools") return <Titled page="AI tools"><AiToolsPage /></Titled>
  if (path === "/walkthrough") return <Titled page="Walkthrough"><Walkthrough /></Titled>
  if (path === "/walkthrough/present") return <Titled page="Presenter"><Presentation /></Titled>
  if (path === "/reference") return <Titled page="Reference"><Index /></Titled>
  const document = documents.find(d => path === `/documents/${d.slug}`)
  if (document) return <Titled page={document.title}><Documents document={document} /></Titled>
  // The prototype's pages are one workspace; it names its own pages.
  const Screen = screens[path]
  if (Screen) return <Screen />
  return (
    <Titled page="Not found">
      <Stack padding="xl" gap="lg" align="center">
        <EmptyState title="Page not found" description={`Nothing lives at ${path}.`} />
        <Link label="Overview" href={OVERVIEW} iconStart="arrow-left" style="label.md" />
      </Stack>
    </Titled>
  )
}

function Titled({ page, children }: { page?: string; children: ReactNode }) {
  useEffect(() => setTitle(page), [page])
  return children
}
