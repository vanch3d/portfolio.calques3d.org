# Graphify Rules of Engagement

Applies to every agent (orchestrator or subagent) with Read, Glob, Grep, or
Bash tools in this project. `graphify-out/` holds a persistent knowledge graph
of this codebase — god nodes, community structure, cross-file relationships —
built specifically so exploration doesn't have to mean raw grep/read.

---

## The hard rule

**Lead with graphify. Don't wait to be blocked.**

Before any exploratory Read, Glob, Grep, or Bash call on this codebase —
finding an existing component, tracing how two files relate, understanding a
pattern before extending it, answering "where is X" or "how does Y work" —
run one of:

```bash
graphify query "<question>"
graphify explain "<Concept>"
graphify path "<A>" "<B>"
```

and read the output before falling back to raw search. A hook exists to catch
the case where this doesn't happen (`graphify.EXE hook-guard read --strict` /
`hook-guard search`, wired in `.claude/settings.json` per ADR 022 — see that
ADR for exactly what it does and doesn't block), but the hook is a backstop,
not the workflow. Treating "lead with graphify" as the default and the hook as
a rare safety net — rather than reading/grepping first and letting the hook
redirect you — is the entire point of this rule. Leading with `Read`/`Grep`
and getting blocked into compliance is the failure mode this file exists to
close out.

The hook hard-blocks at most once per session, only for `Read` of a graph-indexed,
non-stale file, and downgrades to an advisory nudge whenever any
`graphify query/explain/path` ran within the last 30 minutes (a global timestamp,
not per-session). The hard block is therefore rare by design. Enforcement is you,
leading with graphify by habit.

---

## When raw file access is fine

- `graphify-out/wiki/index.md`, if it exists, for broad navigation instead of
  raw source browsing.
- `graphify-out/GRAPH_REPORT.md`, but only for broad architecture review, or
  when query/explain/path didn't surface enough context.
- Reading or editing specific lines you already know you need — once graphify
  (or prior context in this conversation) has oriented you to the right file,
  opening it directly is not a violation.

---

## After modifying code

Run `graphify update .` (AST-only, no LLM cost) so the graph reflects the new
code before the next query — yours or another agent's.

---

## Spawning subagents

If you spawn a subagent (the `Agent` tool) whose prompt involves any code
exploration, the graphify instruction must be **literally the first
substantive thing in that subagent's prompt** — not mentioned somewhere in a
background/context section. `agent-graphify-guard.mjs` mechanically enforces
this by requiring the word "graphify" within roughly the first 300 characters
of the prompt; a mention that only satisfies the hook without giving the
subagent a real, actionable instruction ("run `graphify query \"<question>\"`
before reading `X`") reproduces the exact failure this rule exists to
prevent — write the real instruction, not hook-filler.

If the subagent genuinely does no code exploration (pure writing, formatting,
or data-transform work), say so explicitly as the first line instead of
omitting graphify silently.

Every spawn, by any mechanism, carries the instruction explicitly. A `Skill`-tool
call has no separate prompt field, so put the graphify instruction in its `args`.
Don't rely on an `Agent`-tool fork exemption without checking that the fork
followed the context it inherited.

The history of this rule is in ADR 022 and
`.docs/tasks/2026-09-21-graphify-rules-of-engagement-plan.md`.
