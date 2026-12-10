import assert from 'node:assert/strict'
import { once } from 'node:events'
import express from 'express'
import test from 'node:test'

process.env.MONGODB_URI ??= 'mongodb://127.0.0.1/appflow-test'
process.env.JWT_SECRET ??= 'x'.repeat(32)
process.env.CLIENT_ORIGIN ??= 'http://localhost:5173'
process.env.NODE_ENV ??= 'test'

const [{ createApplicationRouter }, { requireRole }] = await Promise.all([
  import('../src/routes/application.routes.js'),
  import('../src/middleware/auth.middleware.js'),
])

const userA = '64b000000000000000000001'
const userB = '64b000000000000000000002'
const applicationId = '64b000000000000000000010'
const otherApplicationId = '64b000000000000000000020'

function createApplicationHarness(initialApplications = []) {
  const records = new Map(initialApplications.map((application) => [
    application._id,
    structuredClone(application),
  ]))

  const matches = (application, query) => Object.entries(query).every(
    ([key, value]) => String(application[key]) === String(value),
  )

  const Application = {
    async create(data) {
      const application = {
        _id: applicationId,
        ...data,
        status: data.status ?? 'APPLIED',
        appliedDate: data.appliedDate ?? new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      records.set(application._id, application)
      return application
    },
    find(query) {
      return {
        sort: async () => [...records.values()].filter((item) => matches(item, query)),
      }
    },
    async findOne(query) {
      return [...records.values()].find((item) => matches(item, query)) ?? null
    },
    async findOneAndUpdate(query, updates) {
      const application = [...records.values()].find((item) => matches(item, query))
      if (!application) return null
      Object.assign(application, updates, { updatedAt: new Date() })
      return application
    },
    async deleteOne(query) {
      const application = [...records.values()].find((item) => matches(item, query))
      if (!application) return { deletedCount: 0 }
      records.delete(application._id)
      return { deletedCount: 1 }
    },
  }

  const authenticate = (request, response, next) => {
    const id = request.get('x-user-id')
    if (!id) return response.status(401).json({ message: 'Authentication required.' })
    request.user = { _id: id, role: request.get('x-user-role') || 'USER' }
    next()
  }

  const app = express()
  app.use(express.json())
  app.use('/api/applications', createApplicationRouter({
    applicationModel: Application,
    authenticate,
    authorize: requireRole('USER'),
  }))

  return { app, records }
}

async function withServer(t, app) {
  const server = app.listen(0)
  await once(server, 'listening')
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve())
  }))
  return `http://127.0.0.1:${server.address().port}/api/applications`
}

async function request(url, { user, role, method = 'GET', body, id = '' } = {}) {
  const headers = {}
  if (user) headers['x-user-id'] = user
  if (role) headers['x-user-role'] = role
  if (body !== undefined) headers['content-type'] = 'application/json'
  return fetch(`${url}${id ? `/${id}` : ''}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  })
}

test('all application endpoints require authentication', async (t) => {
  const { app } = createApplicationHarness()
  const url = await withServer(t, app)
  const endpoints = [
    ['GET', ''],
    ['POST', ''],
    ['GET', `/${applicationId}`],
    ['PATCH', `/${applicationId}`],
    ['DELETE', `/${applicationId}`],
  ]

  for (const [method, suffix] of endpoints) {
    const response = await fetch(`${url}${suffix}`, {
      method,
      headers: method === 'POST' || method === 'PATCH'
        ? { 'content-type': 'application/json' }
        : {},
      ...(method === 'POST' || method === 'PATCH' ? { body: '{}' } : {}),
    })
    assert.equal(response.status, 401, `${method} ${suffix}`)
  }
})

test('authenticated user can create, list, retrieve, update, and delete their application', async (t) => {
  const { app, records } = createApplicationHarness()
  const url = await withServer(t, app)
  const createResponse = await request(url, {
    user: userA,
    method: 'POST',
    body: { company: '  Example Co ', position: ' Engineer ' },
  })

  assert.equal(createResponse.status, 201)
  const created = (await createResponse.json()).application
  assert.equal(created.company, 'Example Co')
  assert.equal(created.position, 'Engineer')
  assert.equal(String(created.user), userA)
  assert.equal(created.status, 'APPLIED')
  assert.equal(created.password, undefined)

  const listResponse = await request(url, { user: userA })
  assert.equal(listResponse.status, 200)
  assert.equal((await listResponse.json()).applications.length, 1)

  const getResponse = await request(url, { user: userA, id: applicationId })
  assert.equal(getResponse.status, 200)
  assert.equal((await getResponse.json()).application._id, applicationId)

  const updateResponse = await request(url, {
    user: userA,
    method: 'PATCH',
    id: applicationId,
    body: { status: 'INTERVIEW' },
  })
  assert.equal(updateResponse.status, 200)
  assert.equal((await updateResponse.json()).application.status, 'INTERVIEW')

  const deleteResponse = await request(url, {
    user: userA,
    method: 'DELETE',
    id: applicationId,
  })
  assert.equal(deleteResponse.status, 200)
  assert.equal(records.has(applicationId), false)
})

test('user cannot read, update, or delete another user application', async (t) => {
  const { app, records } = createApplicationHarness([{
    _id: otherApplicationId,
    user: userB,
    company: 'Private Company',
    position: 'Private Role',
    status: 'APPLIED',
  }])
  const url = await withServer(t, app)

  const readResponse = await request(url, { user: userA, id: otherApplicationId })
  assert.equal(readResponse.status, 404)

  const updateResponse = await request(url, {
    user: userA,
    method: 'PATCH',
    id: otherApplicationId,
    body: { status: 'OFFER' },
  })
  assert.equal(updateResponse.status, 404)
  assert.equal(records.get(otherApplicationId).status, 'APPLIED')

  const deleteResponse = await request(url, {
    user: userA,
    method: 'DELETE',
    id: otherApplicationId,
  })
  assert.equal(deleteResponse.status, 404)
  assert.equal(records.has(otherApplicationId), true)
})

test('invalid IDs, missing required fields, invalid status, and user reassignment are rejected', async (t) => {
  const { app, records } = createApplicationHarness()
  const url = await withServer(t, app)

  const invalidIdResponse = await request(url, { user: userA, id: 'not-an-object-id' })
  assert.equal(invalidIdResponse.status, 400)

  const missingFieldsResponse = await request(url, {
    user: userA,
    method: 'POST',
    body: { company: 'Example Co' },
  })
  assert.equal(missingFieldsResponse.status, 400)

  const invalidStatusResponse = await request(url, {
    user: userA,
    method: 'POST',
    body: { company: 'Example Co', position: 'Engineer', status: 'HIRED' },
  })
  assert.equal(invalidStatusResponse.status, 400)

  const reassignUserResponse = await request(url, {
    user: userA,
    method: 'POST',
    body: { company: 'Example Co', position: 'Engineer', user: userB },
  })
  assert.equal(reassignUserResponse.status, 400)
  assert.equal(records.size, 0)
})

test('ADMIN cannot access USER application endpoints', async (t) => {
  const adminUser = '64b000000000000000000003'
  const { app } = createApplicationHarness([{
    _id: otherApplicationId,
    user: userB,
    company: 'Private Company',
    position: 'Private Role',
    status: 'APPLIED',
  }])
  const url = await withServer(t, app)

  const response = await request(url, { user: adminUser, role: 'ADMIN' })
  assert.equal(response.status, 403)
})
