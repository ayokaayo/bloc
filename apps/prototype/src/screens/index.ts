import type { ComponentType } from "react"
import { Workspace } from "./workspace/Workspace.tsx"

/** The prototype's pages, by route: one workspace, whose rail moves between them. */
export const screens: Record<string, ComponentType> = {
  "/prototype": Workspace,
  "/prototype/incidents": Workspace,
  "/prototype/staff": Workspace,
  "/prototype/nurse-app": Workspace,
}
