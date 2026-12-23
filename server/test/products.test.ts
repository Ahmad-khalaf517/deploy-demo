// These tests do not need a database. They cover validation, routing, and CORS.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import type { Server } from 'node:http'
import type { AddressInfo } from 'node:net'

// Set the env var before the app is created.
process.env.CLIENT_URL = 'http://localhost:5173/'

const { createApp } = await import('../src/app.js')

const server = await new Promise<Server>((resolve) => {
  const s = createApp().listen(0, () => resolve(s))
})
const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
test.after(() => server.close())

test('POST /api/products rejects a missing name and a negative price', async () => {
  const res = await fetch(`${base}/api/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ price: -3 }),
  })
  assert.equal(res.status, 400)
  const body = (await res.json()) as { errors: Record<string, string> }
  assert.ok(body.errors.name)
  assert.ok(body.errors.price)
})

test('GET /api/products/abc returns 400 for a bad id', async () => {
  const res = await fetch(`${base}/api/products/abc`)
  assert.equal(res.status, 400)
})

test('unknown route returns a JSON 404', async () => {
  const res = await fetch(`${base}/api/nope`)
  assert.equal(res.status, 404)
  assert.deepEqual(await res.json(), { error: 'Not found' })
})

test('invalid JSON body returns 400, not 500', async () => {
  const res = await fetch(`${base}/api/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{ not json',
  })
  assert.equal(res.status, 400)
})

test('CORS allows the configured origin (trailing slash ignored)', async () => {
  const res = await fetch(`${base}/api/products/abc`, {
    headers: { Origin: 'http://localhost:5173' },
  })
  assert.equal(res.headers.get('access-control-allow-origin'), 'http://localhost:5173')
})

test('CORS does not allow an unknown origin', async () => {
  const res = await fetch(`${base}/api/products/abc`, {
    headers: { Origin: 'https://evil.example' },
  })
  assert.equal(res.headers.get('access-control-allow-origin'), null)
})
