import { EmptyState, IconStyle, Link, Stack } from "@dna/web"
import type { ThemeName } from "@dna/tokens"
import { useEffect, type ReactNode } from "react"
import { Documents } from "./pages/documents/Documents.tsx"
import { documents } from "./pages/documents/catalog.ts"
import { Canvas } from "./canvas/Canvas.tsx"
import { nodes } from "./canvas/graph.ts"
import { Index } from "./canvas/Index.tsx"
import { Nurses } from "./pages/nurses/Nurses.tsx"
import { screens } from "./screens/index.ts"
import { Placeholder } from "./screens/Placeholder.tsx"
import { Portal } from "./screens/portal/Portal.tsx"
import { Presentation } from "./screens/portal/Presentation.tsx"
import { ThemeSwitch } from "./theme/ThemeSwitch.tsx"
import { useTheme } from "./theme/theme.ts"

/**
 * A path router: the app is a handful of pages, opened in new tabs from the canvas, with no in-app navigation.
 * The Worker serves index.html for every path (single-page-application fallback in wrangler.jsonc).
 */
export function App() {
  const theme = useTheme()
  // The target does not exist until React mounts on a direct /index#doc visit.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (id) document.getElementById(id)?.scrollIntoView()
  }, [])
  return (
    <IconStyle weight={theme.iconWeight}>
      <Page themeName={theme.theme} />
      {/* The workspace fills the screen and its panel's actions sit where the switch floats. */}
      {window.self === window.top && !["/", "/walkthrough"].includes(window.location.pathname.replace(/\/+$/, "") || "/") && !window.location.pathname.startsWith("/prototype") && <ThemeSwitch {...theme} />}
    </IconStyle>
  )
}

function Page({ themeName }: { themeName: ThemeName }): ReactNode {
  const path = window.location.pathname.replace(/\/+$/, "") || "/"
  // Themes change card dimensions. Fit the canvas again using the new measurements.
  if (path === "/") return <Portal />
  if (path === "/walkthrough") return <Presentation />
  if (path === "/flow") return <Canvas key={themeName} />
  if (path === "/index") return <Index />
  if (path === "/nurses") return <Nurses />
  const document = documents.find(d => path === `/documents/${d.slug}`)
  if (document) return <Documents document={document} />
  // Every page under /prototype lives in the workspace: its rail opens them in the main panel.
  const Screen = screens[path] ?? (path.startsWith("/prototype/") ? screens["/prototype"] : undefined)
  if (Screen) return <Screen />
  const node = nodes.find((n) => n.route === path)
  if (node) return <Placeholder node={node} />
  return (
    <Stack padding="xl" gap="lg" align="center">
      <EmptyState title="Page not found" description={`Nothing lives at ${path}.`} />
      <Link label="Back to the portal" href="/" />
    </Stack>
  )
}
