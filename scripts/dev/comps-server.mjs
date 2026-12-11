// Comp preview server (pnpm comps). Serves .impeccable/mocks/ on port 5001.
//
// Unlike `npx serve`, it also exposes GET /comps.json, a LIVE scan of the folder
// merged with .impeccable/mocks/comps.meta.json. index.html renders from that
// feed, so a new comp file appears on reload with no manual index edit.
//
// comps.meta.json shape:
//   {
//     "activeTask": "Name of the current task",       // default group for unlisted files
//     "legacy": ["old-comp.html"],                      // shown from index.html's old hard-coded lists
//     "files": {
//       "x-comp-v1.html": {
//         "task": "...", "status": "pending|approved|rejected|superseded",
//         "label": "...", "strategy": "...", "description": "...", "redRule": "..."
//       }
//     }
//   }
// A file with no entry is listed under activeTask as "pending", titled from its <title>.
// /comp-approve and the design-director agent set "status" here (see their docs).

import { createServer } from 'node:http'
import { readFile, readdir, stat } from 'node:fs/promises'
import { extname, join, normalize, resolve, sep } from 'node:path'

const ROOT = resolve(process.cwd(), '.impeccable/mocks')
const PORT = Number(process.env.COMPS_PORT ?? 5001)
const META = join(ROOT, 'comps.meta.json')

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
}

async function readMeta() {
  try {
    return JSON.parse(await readFile(META, 'utf8'))
  } catch {
    return { activeTask: 'Unassigned', legacy: [], files: {} }
  }
}

async function buildFeed() {
  const meta = await readMeta()
  const legacy = new Set(meta.legacy ?? [])
  const names = (await readdir(ROOT)).filter((n) => n.endsWith('.html') && n !== 'index.html')
  const entries = await Promise.all(
    names.map(async (file) => {
      const [info, html] = await Promise.all([
        stat(join(ROOT, file)),
        readFile(join(ROOT, file), 'utf8'),
      ])
      const title = /<title>([^<]*)<\/title>/i.exec(html)?.[1]?.trim() ?? file
      const own = meta.files?.[file] ?? {}
      return {
        file,
        title,
        modified: info.mtime.toISOString(),
        legacy: legacy.has(file),
        task: meta.activeTask,
        status: 'pending',
        ...own,
      }
    })
  )
  return { activeTask: meta.activeTask, entries }
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', `http://localhost:${PORT}`)
    res.setHeader('Cache-Control', 'no-store')
    if (url.pathname === '/comps.json') {
      res.writeHead(200, { 'Content-Type': MIME['.json'] })
      res.end(JSON.stringify(await buildFeed()))
      return
    }
    let rel = decodeURIComponent(url.pathname)
    if (rel === '/') rel = '/index.html'
    let target = normalize(join(ROOT, rel))
    if (target !== ROOT && !target.startsWith(ROOT + sep)) {
      res.writeHead(403).end('Forbidden')
      return
    }
    if (!extname(target)) target += '.html' // keep the old cleanUrls behaviour
    const body = await readFile(target)
    res.writeHead(200, { 'Content-Type': MIME[extname(target)] ?? 'application/octet-stream' })
    res.end(body)
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found')
  }
})

server.listen(PORT, () => {
  console.log(`Comp server: http://localhost:${PORT}  (serving ${ROOT})`)
})
