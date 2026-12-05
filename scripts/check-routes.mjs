import assert from "node:assert/strict"

// Run against Wrangler dev or a deployed preview, not Vite: HTML redirects differ.
const base = process.argv[2] ?? "http://localhost:8787"
for (const path of ["/", "/walkthrough", "/flow", "/prototype", "/prototype/alternatives", "/prototype/flow", "/prototype/assumptions", "/prototype/documents", "/prototype/documents/alternatives", "/prototype/nurse-app", "/index", "/index/", "/nurses", "/documents/workflow", "/documents/model", "/documents/scenarios"]) {
  const response = await fetch(new URL(path, base), { redirect: "manual" })
  assert.equal(response.status, 200, `${path}: expected app HTML, got ${response.status} → ${response.headers.get("location")}`)
  assert.match(response.headers.get("content-type") ?? "", /text\/html/, `${path}: expected HTML`)
  assert.match(await response.text(), /id="root"/, `${path}: missing app root`)
  console.log(`PASS ${path}`)
}
