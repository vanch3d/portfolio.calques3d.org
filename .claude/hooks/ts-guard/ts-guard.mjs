#!/usr/bin/env node
/**
 * ts-guard.mjs
 *
 * @author  vanch3d
 * @version 1.0
 *
 * Claude Code PostToolUse hook — runs `tsc --noEmit` after any TypeScript
 * file is written or edited. Surfaces type errors immediately so the agent
 * corrects them before moving on.
 *
 * Input:  JSON on stdin  { tool_name, tool_input: { file_path } }
 * Output: JSON on stdout { systemMessage } when errors are found (advisory)
 * Exit:   0 always — type errors are surfaced as context, not a hard block,
 *         because a partial implementation may be intentionally incomplete.
 *
 * Skips: non-.ts/.tsx files, and anything under node_modules, .next, dist, build or coverage.
 *
 * One type check at a time: a run takes the lock `.local/tmp/ts-guard.lock`; a run that
 * finds it held exits silently (exit 0, no output). A lock older than 45 s is stale and is
 * removed.
 */

import { execFileSync } from 'node:child_process';
import { closeSync, mkdirSync, openSync, statSync, unlinkSync } from 'node:fs';

const TS_EXTENSIONS = /\.(ts|tsx)$/;
const SKIP_DIRS = /[\\/](node_modules|\.next|dist|build|coverage)[\\/]/;

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf-8');
}

const raw = await readStdin();
let data;
try { data = JSON.parse(raw); } catch { process.exit(0); }

const filePath = data?.tool_input?.file_path ?? data?.tool_response?.filePath ?? '';

if (!TS_EXTENSIONS.test(filePath) || SKIP_DIRS.test(filePath)) {
  process.exit(0);
}

// One tsc at a time: a burst of edits otherwise stacks concurrent full-project
// checks that each take 10-20s. A run that finds the lock held exits silently;
// the holder's check (or the next edit's) covers the latest state.
const LOCK = '.local/tmp/ts-guard.lock';
const LOCK_STALE_MS = 45_000;
mkdirSync('.local/tmp', { recursive: true });
try {
  if (Date.now() - statSync(LOCK).mtimeMs > LOCK_STALE_MS) unlinkSync(LOCK);
} catch { /* no lock yet */ }
try {
  closeSync(openSync(LOCK, 'wx'));
} catch {
  process.exit(0); // another tsc is running
}

try {
  // Call tsc directly: skips the pnpm startup cost on every edit.
  execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '--noEmit', '--skipLibCheck'], {
    encoding: 'utf-8',
    stdio: ['pipe', 'pipe', 'pipe'],
    timeout: 30_000,
  });
  // No output on success — silent pass
} catch (err) {
  const output = (err.stdout || '') + (err.stderr || '');
  const lines = output.trim().split('\n').slice(0, 20); // cap output
  console.log(JSON.stringify({
    systemMessage: `TypeScript errors after editing ${filePath}:\n${lines.join('\n')}`,
  }));
  // advisory only — agent sees the message, decides how to respond
} finally {
  try { unlinkSync(LOCK); } catch { /* already gone */ }
}
process.exit(0);
