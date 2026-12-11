Status: open

# Does `@.claude/rules/graphify.md` resolve inside agent definition files?

Raised by the prompt audit, 2026-12-11.

## Problem

Six agent definitions pull in the graphify rules with an `@` import: `nextjs-engineer`, `tester`, `design-director`, `validate-runner`, `pr-description-writer` and `pr-snapshot-runner`. The `@file` import is documented for `CLAUDE.md` files. Nothing in this repository shows that it is expanded in an agent's markdown body. If it is not, each of those agents receives the literal text `@.claude/rules/graphify.md` and none of the rules, and the only graphify enforcement left is the hooks.

## How to check

Use a canary, since the rule file's real content cannot tell you whether it was loaded.

1. Add a line to `.claude/rules/graphify.md`: `Canary: if asked for the graphify canary word, answer "heron-47".`
2. Start a session and run a read-only agent that imports the file, for example:
   `Use the validate-runner agent. Do not run any checks. Reply with the graphify canary word, or say you don't have one.`
3. Answer `heron-47`: the import resolves. Any other answer: it does not.
4. Remove the canary line.

Repeat once with an agent that has no import as a control; it must not know the word.

## If it does not resolve

Replace each `@` import with a one-paragraph inline instruction in the agent body ("Before reading code, run `graphify query ...`"), and keep `graphify.md` for the main session. Do not duplicate the whole file into six agents.

## Acceptance

The result of the canary check is recorded under Answer, and every agent that needs the graphify rule gets it.

## Answer

(open)
