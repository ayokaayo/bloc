import type { ComponentType } from "react"

/**
 * Built screens, by route. A route on the canvas with no entry here shows a placeholder,
 * so a screen can go on the canvas before it is built. Add one folder per screen under src/screens.
 */
export const screens: Record<string, ComponentType> = {}
