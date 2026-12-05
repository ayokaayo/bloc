import "@xyflow/react/dist/base.css"
import "@dna/web/styles.css"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { App } from "./App.tsx"
import { redirectLegacy } from "./routes.ts"

redirectLegacy()

const root = document.getElementById("root")
if (!root) throw new Error("#root missing")
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
