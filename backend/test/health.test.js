import test from 'node:test'
import assert from 'node:assert/strict'
import app from '../src/app.js'

test('health endpoint returns service status', async (t) => {
  const server = app.listen(0)
  t.after(() => server.close())
  await new Promise((resolve) => server.once('listening', resolve))

  const address = server.address()
  const response = await fetch(`http://127.0.0.1:${address.port}/api/health`)

  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { status: 'ok', service: 'coderoom-api' })
})

test('login rejects invalid input without a database lookup', async (t) => {
  const server = app.listen(0)
  t.after(() => server.close())
  await new Promise((resolve) => server.once('listening', resolve))

  const address = server.address()
  const response = await fetch(`http://127.0.0.1:${address.port}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: {}, password: 'password123' }),
  })

  assert.equal(response.status, 400)
  assert.equal(typeof (await response.json()).message, 'string')
})
