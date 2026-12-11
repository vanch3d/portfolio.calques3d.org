// Lists the tickets under .docs/issues/ from their frontmatter, grouped by epic (the directory name).
// Usage: pnpm tickets [--all] [--frontier] [--epic <name>] [--check]
//   (default)   open and claimed tickets, with the tickets that block each one
//   --all       also resolved and wontfix tickets
//   --frontier  only tickets that can be taken now: open, and every blocker resolved (what /wayfinder takes next)
//   --epic X    only the directory .docs/issues/X
//   --check     validate every ticket's frontmatter and exit 1 on a problem; prints nothing else
// Format: .docs/agents/issue-tracker.md. Decision: ADR 025 (amendment 2026-12-11).
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, basename, dirname } from 'node:path'
import matter from 'gray-matter'

const ROOT = '.docs/issues'
const STATUSES = ['open', 'claimed', 'resolved', 'wontfix']
const TYPES = ['research', 'prototype', 'grilling', 'task']
const DONE = ['resolved', 'wontfix']

const args = process.argv.slice(2)
const flag = (name) => args.includes(name)
const epicFilter = args.includes('--epic') ? args[args.indexOf('--epic') + 1] : undefined

const iso = (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name)
    return statSync(p).isDirectory()
      ? walk(p)
      : name.endsWith('.md') && name !== 'map.md'
        ? [p]
        : []
  })
}

const tickets = walk(ROOT).map((file) => {
  const { data } = matter(readFileSync(file, 'utf8'))
  const path = relative('.', file).replaceAll('\\', '/')
  const name = basename(file, '.md')
  return {
    path,
    epic: basename(dirname(file)),
    number: name.match(/^\d+/)?.[0],
    title: name.replace(/^\d+-/, '').replaceAll('-', ' '),
    data,
  }
})

// A blocker is a ticket number in the same directory ("02") or a repo path.
function resolveBlocker(ticket, ref) {
  const key = String(ref)
  return tickets.find(
    (t) => t.path === key || (t.epic === ticket.epic && t.number === key.padStart(2, '0'))
  )
}

if (flag('--check')) {
  const problems = []
  for (const t of tickets) {
    const { status, type, 'blocked-by': blockedBy } = t.data
    if (!STATUSES.includes(status))
      problems.push(`${t.path}: status must be one of ${STATUSES.join(', ')} (got ${status})`)
    if (type !== undefined && !TYPES.includes(type))
      problems.push(`${t.path}: type must be one of ${TYPES.join(', ')} (got ${type})`)
    for (const ref of blockedBy ?? [])
      if (!resolveBlocker(t, ref)) problems.push(`${t.path}: blocked-by "${ref}" matches no ticket`)
  }
  if (problems.length) {
    console.error(problems.join('\n'))
    process.exit(1)
  }
  process.exit(0)
}

const isBlocked = (t) =>
  (t.data['blocked-by'] ?? []).some((ref) => {
    const b = resolveBlocker(t, ref)
    return !b || !DONE.includes(b.data.status)
  })

let shown = tickets
if (epicFilter) shown = shown.filter((t) => t.epic === epicFilter)
if (flag('--frontier')) shown = shown.filter((t) => t.data.status === 'open' && !isBlocked(t))
else if (!flag('--all')) shown = shown.filter((t) => !DONE.includes(t.data.status))

const byEpic = Map.groupBy(shown, (t) => t.epic)
for (const [epic, items] of byEpic) {
  console.log(`${epic}`)
  for (const t of items) {
    const bits = [t.data.status, t.data.type, iso(t.data.raised)].filter(Boolean).join(', ')
    const blockers = (t.data['blocked-by'] ?? []).map(String)
    const note = blockers.length && isBlocked(t) ? `  [blocked by ${blockers.join(', ')}]` : ''
    console.log(`  ${t.number ?? '--'} ${t.title} (${bits})${note}`)
  }
}
const total = shown.length
console.log(`\n${total} ticket${total === 1 ? '' : 's'}`)
