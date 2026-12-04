import { defaultTheme, iconWeights, themeTokens, type ThemeName } from "@dna/tokens"
import { useEffect, useState } from "react"

export type Mode = "system" | "light" | "dark"
export const THEMES: readonly ThemeName[] = themeTokens
export const MODES: { value: Mode; label: string }[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
]

const KEY = "bloc.theme"

interface ThemeChoice {
  theme: ThemeName
  mode: Mode
}

function read(): ThemeChoice {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<ThemeChoice>
    return {
      theme: saved.theme && THEMES.includes(saved.theme) ? saved.theme : defaultTheme,
      mode: saved.mode && MODES.some((m) => m.value === saved.mode) ? saved.mode : "system",
    }
  } catch {
    return { theme: defaultTheme, mode: "system" }
  }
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
    localStorage.setItem(KEY, JSON.stringify(choice))
  }, [choice])
  return {
    ...choice,
    iconWeight: iconWeights[choice.theme],
    setTheme: (theme: ThemeName) => setChoice((c) => ({ ...c, theme })),
    setMode: (mode: Mode) => setChoice((c) => ({ ...c, mode })),
  }
}
