import { defaultTheme, iconWeights, themeTokens, type ThemeName } from "@dna/tokens"
import { useEffect, useState } from "react"

export type Mode = "system" | "light" | "dark"
export const THEMES: readonly ThemeName[] = themeTokens
export const MODES: { value: Mode; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "system", label: "System" },
  { value: "dark", label: "Dark" },
]

interface ThemeChoice {
  theme: ThemeName
  mode: Mode
}

// One look only (owner, 2026-12-06): the default DNA theme in light mode, whatever an earlier visit saved.
function read(): ThemeChoice {
  return { theme: defaultTheme, mode: "light" }
}

/** Applies a choice the way DNA's CSS reads it: data-dna-theme for the theme, data-theme for light or dark (unset follows the OS). */
function apply({ theme, mode }: ThemeChoice) {
  const root = document.documentElement
  root.dataset.dnaTheme = theme
  if (mode === "system") delete root.dataset.theme
  else root.dataset.theme = mode
}

// Apply before the first render, so the page never flashes the wrong mode.
apply(read())

/** The DNA theme and light or dark mode, saved in this browser. */
export function useTheme() {
  const [choice, setChoice] = useState(read)
  useEffect(() => {
    apply(choice)
  }, [choice])
  return {
    ...choice,
    iconWeight: iconWeights[choice.theme],
    setTheme: (theme: ThemeName) => setChoice((c) => ({ ...c, theme })),
    setMode: (mode: Mode) => setChoice((c) => ({ ...c, mode })),
  }
}
