import { Select, Stack, Surface } from "@dna/web"
import type { ThemeName } from "@dna/tokens"
import { MODES, THEMES, type Mode } from "./theme.ts"

interface Props {
  theme: ThemeName
  mode: Mode
  setTheme: (t: ThemeName) => void
  setMode: (m: Mode) => void
}

/** Light, dark or system, and the DNA theme. Floats bottom right on every page, clear of page headers and the canvas controls. */
export function ThemeSwitch({ theme, mode, setTheme, setMode }: Props) {
  return (
    <div style={{ position: "fixed", bottom: "var(--dna-space-xl)", right: "var(--dna-space-md)", zIndex: "var(--dna-layer-dropdown)" }}>
      <Surface border shadow="raised" padding="xs">
        <Stack direction="row" gap="xs">
          <Select label="Mode" hideLabel options={MODES} defaultValue={mode} onChange={(v) => setMode(v as Mode)} />
          <Select label="Theme" hideLabel options={THEMES.map((t) => ({ value: t, label: `Theme: ${t[0]?.toUpperCase()}${t.slice(1)}` }))} defaultValue={theme} onChange={(v) => setTheme(v as ThemeName)} />
        </Stack>
      </Surface>
    </div>
  )
}
