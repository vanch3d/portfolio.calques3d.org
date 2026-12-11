/**
 * Lists files in the ownCloud portfolio collection via WebDAV PROPFIND.
 * Verifies the PDF naming convention against Zotero archiveLocation values.
 *
 * Usage: pnpm probe:owncloud
 * Requires: .env.local with OWNCLOUD_API, OWNCLOUD_USERNAME, OWNCLOUD_TOKEN, OWNCLOUD_COLLECTION
 */

import { loadEnv } from '../../_lib/env.mjs'

const { OWNCLOUD_API, OWNCLOUD_USERNAME, OWNCLOUD_TOKEN, OWNCLOUD_COLLECTION } = loadEnv()

if (!OWNCLOUD_API || !OWNCLOUD_USERNAME || !OWNCLOUD_TOKEN) {
  console.error('Missing ownCloud credentials in .env.local')
  console.error('  Required: OWNCLOUD_API, OWNCLOUD_USERNAME, OWNCLOUD_TOKEN, OWNCLOUD_COLLECTION')
  process.exit(1)
}

const base = OWNCLOUD_API.endsWith('/') ? OWNCLOUD_API.slice(0, -1) : OWNCLOUD_API
const collection = OWNCLOUD_COLLECTION ?? '/'
const url = `${base}${collection}`
const auth = 'Basic ' + Buffer.from(`${OWNCLOUD_USERNAME}:${OWNCLOUD_TOKEN}`).toString('base64')

console.log('PROPFIND:', url, '\n')

const res = await fetch(url, {
  method: 'PROPFIND',
  headers: { Authorization: auth, Depth: '1' },
})

console.log('Status:', res.status, res.statusText)

const text = await res.text()
const hrefs = [...text.matchAll(/<(?:[\w-]+:)?href>([^<]+)<\/(?:[\w-]+:)?href>/g)]
  .map((m) => decodeURIComponent(m[1]))
  .filter((h) => !h.endsWith(collection) && h !== collection)

console.log(`\nFiles (${hrefs.length}):`)
hrefs.forEach((h) => console.log(' ', h.split('/').pop()))
