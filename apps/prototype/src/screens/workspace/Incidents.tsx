import { Button } from "@dna/web"
import { DeviceMobile, PencilSimple } from "@phosphor-icons/react"
import { useState } from "react"
import { INCIDENT_STATUS } from "./cards.tsx"
import { STATUS_LABEL, type IncidentRow, type IncidentStatus } from "./incidents.ts"
import { portrait, person, shortName } from "./model.ts"

const TABS: (IncidentStatus | "all")[] = ["all", "opened", "waiting", "settled", "withdrawn"]

/** The incidents page: everything reported, newest first, by status. Opening one shows its profile in the panel. */
export function Incidents({ rows, selected, onOpen, onReport, canReport }: { rows: IncidentRow[]; selected: string; onOpen: (id: string) => void; onReport: () => void; canReport: boolean }) {
  const [tab, setTab] = useState<IncidentStatus | "all">("all")
  const count = (t: IncidentStatus | "all") => (t === "all" ? rows.length : rows.filter((r) => r.status === t).length)
  const shown = rows.filter((r) => tab === "all" || r.status === tab)
  const months = [
    { label: "February 2027", rows: shown.filter((r) => r.at.startsWith("2027-02")) },
    { label: "January 2027", rows: shown.filter((r) => r.at.startsWith("2027-01")) },
  ].filter((m) => m.rows.length > 0)
  const open = rows.filter((r) => r.status === "opened" || r.status === "waiting").length
  return (
    <div className="bw-month bw-incidents">
      <header className="bw-head">
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--dna-space-3xs)" }}>
          <span className="font-text text-label-sm text-fg-muted">{canReport ? "Nurses report from their app · reporting by hand is the backup" : "Restart demo to report another incident."}</span>
          <h1 className="font-heading text-heading-lg text-fg-default" style={{ margin: 0 }}>
            Incidents
          </h1>
        </div>
        <span className="bw-row">
          <span className="font-text text-label-sm text-fg-muted">{open === 0 ? "None open" : `${open} open`}</span>
          <Button label="Report by hand" iconStart="plus" size="sm" isDisabled={!canReport} onPress={onReport} />
        </span>
      </header>
      <div className="bw-filters" role="tablist" aria-label="Status">
        {TABS.map((t) => {
          const f = t === "all" ? undefined : INCIDENT_STATUS[t]
          return (
            <button key={t} type="button" role="tab" className="bw-chip" aria-selected={tab === t} aria-pressed={tab === t} onClick={() => setTab(t)} {...(f ? { "data-tone": f.tone } : {})}>
              {f && <f.Glyph size={14} weight="fill" aria-hidden />}
              {t === "all" ? "All" : STATUS_LABEL[t]}
              <span className="bw-chip-count">{count(t)}</span>
            </button>
          )
        })}
      </div>
      <div className="bw-inc-wrap">
        <table className="bw-inc">
          <thead>
            <tr>
              <th scope="col">Nurse</th>
              <th scope="col">What</th>
              <th scope="col">Reason</th>
              <th scope="col">Reported</th>
              <th scope="col">Where it stands</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          {months.map((m) => (
            <tbody key={m.label}>
              <tr className="bw-inc-month">
                <th colSpan={6} scope="colgroup">
                  {m.label}
                </th>
              </tr>
              {m.rows.map((r) => {
                const s = INCIDENT_STATUS[r.status]
                const nurse = person(r.staffId)
                return (
                  <tr key={r.id} className="bw-inc-row" aria-selected={r.id === selected} onClick={() => onOpen(r.id)} {...(r.isNew ? { "data-new": "" } : {})}>
                    <td>
                      <button type="button" className="bw-inc-open" onClick={() => onOpen(r.id)} aria-label={`Open ${shortName(nurse)}, ${r.when}`}>
                        {r.isNew && <span className="bw-new-dot" aria-label="New" />}
                        <img src={portrait(nurse.id)} alt="" className="bw-person-photo" style={{ width: 28, height: 28 }} />
                        <span className="bw-person-name">{shortName(nurse)}</span>
                      </button>
                    </td>
                    <td>
                      <span className="bw-inc-what">{r.what}</span>
                      <span className="bw-inc-when">{r.when}</span>
                    </td>
                    <td className="bw-inc-muted">{r.reason}</td>
                    <td className="bw-inc-muted">
                      <span className="bw-row" style={{ gap: "var(--dna-space-3xs)" }}>
                        {r.source === "app" ? <DeviceMobile size={14} weight="fill" aria-label="Nurse's app" /> : <PencilSimple size={14} weight="fill" aria-label="By hand" />}
                        {r.reported}
                      </span>
                    </td>
                    <td className="bw-inc-muted">{r.outcome}</td>
                    <td>
                      <span className="bw-tag" data-tone={s.tone}>
                        <s.Glyph size={13} weight="fill" aria-hidden />
                        {s.label}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          ))}
        </table>
      </div>
    </div>
  )
}
