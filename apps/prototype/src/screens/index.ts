import type { ComponentType } from "react"
import { Workspace } from "./workspace/Workspace.tsx"

/**
 * Built screens, by route. A route on the canvas with no entry here shows a placeholder,
 * so a screen can go on the canvas before it is built. Add one folder per screen under src/screens.
 * The three moments are states of one workspace: each route opens it at its moment.
 */
export const screens: Record<string, ComponentType> = {
  "/prototype": Workspace,
  "/prototype/incident": Workspace,
  "/prototype/cover": Workspace,
  "/prototype/review": Workspace,
  "/prototype/incidents": Workspace,
}
