import { EmptyState, IconStyle, Link, Stack } from "@dna/web"
import type { ThemeName } from "@dna/tokens"
import type { ReactNode } from "react"
import { Canvas } from "./canvas/Canvas.tsx"
import { nodes } from "./canvas/graph.ts"
import { Index } from "./canvas/Index.tsx"
import { Nurses } from "./pages/nurses/Nurses.tsx"
import { FlowCompare } from "./pages/compare/FlowCompare.tsx"
import { Compare } from "./pages/compare/Compare.tsx"
import { screens } from "./screens/index.ts"
import { Placeholder } from "./screens/Placeholder.tsx"
import { ThemeSwitch } from "./theme/ThemeSwitch.tsx"
import { useTheme } from "./theme/theme.ts"

/**
 * A path router: the app is a handful of pages, opened in new tabs from the canvas, with no in-app navigation.
 * The Worker serves index.html for every path (single-page-application fallback in wrangler.jsonc).
 */
export function App() {
  const theme = useTheme()
  return (
    <IconStyle weight={theme.iconWeight}>
      <Page themeName={theme.theme} />
      <ThemeSwitch {...theme} />
    </IconStyle>
  )
}

function Page({ themeName }: { themeName: ThemeName }): ReactNode {
  const path = window.location.pathname.replace(/\/+$/, "") || "/"
  // Themes change card dimensions. Fit the canvas again using the new measurements.
  if (path === "/") return <Canvas key={themeName} />
  if (path === "/index") return <Index />
  if (path === "/nurses") return <Nurses />
  if (path === "/compare") return <FlowCompare key={themeName} />
  if (path === "/compare/proposals") return <Compare />
  const Screen = screens[path]
  if (Screen) return <Screen />
  const node = nodes.find((n) => n.route === path)
  if (node) return <Placeholder node={node} />
  return (
    <Stack padding="xl" gap="lg" align="center">
      <EmptyState title="Page not found" description={`Nothing lives at ${path}.`} />
      <Link label="Back to the canvas" href="/" />
    </Stack>
  )
}
