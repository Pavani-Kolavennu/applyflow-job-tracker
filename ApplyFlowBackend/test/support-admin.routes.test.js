import assert from 'node:assert/strict'
import { once } from 'node:events'
import express from 'express'
import test from 'node:test'

process.env.MONGODB_URI ??= 'mongodb://127.0.0.1/appflow-test'
process.env.JWT_SECRET ??= 'x'.repeat(32)
process.env.CLIENT_ORIGIN ??= 'http://localhost:5173'
process.env.NODE_ENV ??= 'test'

const [{ createTicketRouter }, { createAdminRouter }, { requireRole }] = await Promise.all([
  import('../src/routes/ticket.routes.js'),
  import('../src/routes/admin.routes.js'),
  import('../src/middleware/auth.middleware.js'),
])

const userA = '64b000000000000000000001'
const userB = '64b000000000000000000002'
const ticketId = '64b000000000000000000010'

function fakeAuth(request, response, next) {
  const id = request.get('x-user-id')
  if (!id) return response.status(401).json({ message: 'Authentication required.' })
  request.user = { _id: id, role: request.get('x-user-role') || 'USER' }
  next()
}

function makeServer(t, app) {
  const server = app.listen(0)
  return once(server, 'listening').then(() => {
    t.after(() => new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve())
    }))
    return `http://127.0.0.1:${server.address().port}`
  })
}

async function send(base, path, { method = 'GET', user, role, body } = {}) {
  const headers = {}
  if (user) headers['x-user-id'] = user
  if (role) headers['x-user-role'] = role
  if (body !== undefined) headers['content-type'] = 'application/json'
  return fetch(`${base}${path}`, {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
}

function makeTickets(initial = []) {
  const records = new Map(initial.map((ticket) => [ticket._id, structuredClone(ticket)]))
  const matches = (ticket, query) => Object.entries(query).every(
    ([key, value]) => String(ticket[key]) === String(value),
  )

  const model = {
    async create(data) {
      const ticket = { _id: ticketId, replies: [], status: 'OPEN', ...data }
      records.set(ticketId, ticket)
      return ticket
    },
    find(query) {
      const queryTickets = [...records.values()].filter((ticket) => matches(ticket, query))
      return {
        sort: async () => queryTickets,
        populate() {
          return {
            sort: async () => queryTickets.map((ticket) => ({
              ...ticket,
              user: { _id: ticket.user, name: 'Ticket Owner', email: 'owner@example.test' },
            })),
          }
        },
      }
    },
    async findOne(query) {
      return [...records.values()].find((ticket) => matches(ticket, query)) || null
    },
    findByIdAndUpdate(id, updates) {
      const ticket = records.get(id)
      if (!ticket) return { populate: async () => null }
      if (updates.status) ticket.status = updates.status
      if (updates.$push) ticket.replies.push(updates.$push.replies)
      return {
        populate: async () => ({
          ...ticket,
          user: { _id: ticket.user, name: 'Ticket Owner', email: 'owner@example.test' },
        }),
      }
    },
  }

  return { model, records }
}

function ticketApp(ticketModel) {
  const app = express()
  app.use(express.json())
  app.use('/api/tickets', createTicketRouter({
    ticketModel,
    authenticate: fakeAuth,
    authorize: requireRole('USER'),
  }))
  return app
}

test('USER can create and view only their own support tickets', async (t) => {
  const otherTicketId = '64b000000000000000000011'
  const { model, records } = makeTickets([{
    _id: otherTicketId,
    user: userB,
    subject: 'Private request',
    message: 'Private details',
    status: 'OPEN',
    replies: [],
  }])
  const base = await makeServer(t, ticketApp(model))

  const create = await send(base, '/api/tickets', {
    method: 'POST',
    user: userA,
    body: { subject: 'Account help', message: 'Please help me.' },
  })
  assert.equal(create.status, 201)
  assert.equal(String((await create.json()).ticket.user), userA)
  assert.equal(records.get(ticketId).user, userA)

  const list = await send(base, '/api/tickets', { user: userA })
  assert.equal(list.status, 200)
  const listBody = await list.json()
  assert.equal(listBody.tickets.length, 1)
  assert.equal(listBody.tickets[0].subject, 'Account help')

  const other = await send(base, `/api/tickets/${otherTicketId}`, { user: userA })
  assert.equal(other.status, 404)

  const own = await send(base, `/api/tickets/${ticketId}`, { user: userA })
  assert.equal(own.status, 200)
  assert.equal((await own.json()).ticket.subject, 'Account help')
})

test('ticket routes reject unauthenticated and ADMIN users', async (t) => {
  const { model } = makeTickets()
  const base = await makeServer(t, ticketApp(model))
  assert.equal((await send(base, '/api/tickets')).status, 401)
  assert.equal((await send(base, '/api/tickets', { user: userA, role: 'ADMIN' })).status, 403)
})

test('USER cannot assign a ticket to another user', async (t) => {
  const { model, records } = makeTickets()
  const base = await makeServer(t, ticketApp(model))
  const response = await send(base, '/api/tickets', {
    method: 'POST',
    user: userA,
    body: { subject: 'Help', message: 'Question', user: userB },
  })
  assert.equal(response.status, 400)
  assert.equal(records.size, 0)
})

test('ADMIN stats return aggregate counts without querying application records', async (t) => {
  let aggregatePipeline
  let individualReads = 0
  const userModel = { countDocuments: async () => 12 }
  const applicationModel = {
    countDocuments: async () => 17,
    aggregate: async (pipeline) => {
      aggregatePipeline = pipeline
      return [{ _id: 'APPLIED', count: 10 }, { _id: 'INTERVIEW', count: 7 }]
    },
    find: async () => {
      individualReads += 1
      throw new Error('admin stats must not read application records')
    },
  }
  const { model: ticketModel } = makeTickets()
  const app = express()
  app.use('/api/admin', createAdminRouter({
    userModel,
    applicationModel,
    ticketModel,
    authenticate: fakeAuth,
    authorize: requireRole('ADMIN'),
  }))
  const base = await makeServer(t, app)

  assert.equal((await send(base, '/api/admin/stats')).status, 401)
  assert.equal((await send(base, '/api/admin/stats', { user: userA })).status, 403)
  const response = await send(base, '/api/admin/stats', { user: userA, role: 'ADMIN' })
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), {
    totalUsers: 12,
    totalApplications: 17,
    applicationStatuses: { APPLIED: 10, INTERVIEW: 7 },
  })
  assert.deepEqual(aggregatePipeline[0], {
    $group: { _id: '$status', count: { $sum: 1 } },
  })
  assert.equal(individualReads, 0)
})

test('ADMIN can manage ticket replies and statuses; USER cannot use admin routes', async (t) => {
  const { model, records } = makeTickets([{
    _id: ticketId,
    user: userB,
    subject: 'Help',
    message: 'Need assistance',
    status: 'OPEN',
    replies: [],
  }])
  const app = express()
  app.use(express.json())
  app.use('/api/admin', createAdminRouter({
    userModel: { countDocuments: async () => 1 },
    applicationModel: { countDocuments: async () => 0, aggregate: async () => [] },
    ticketModel: model,
    authenticate: fakeAuth,
    authorize: requireRole('ADMIN'),
  }))
  const base = await makeServer(t, app)

  assert.equal((await send(base, '/api/admin/tickets', { user: userA })).status, 403)
  const list = await send(base, '/api/admin/tickets', { user: userA, role: 'ADMIN' })
  assert.equal(list.status, 200)
  assert.equal((await list.json()).tickets[0].user.email, 'owner@example.test')

  const update = await send(base, `/api/admin/tickets/${ticketId}`, {
    method: 'PATCH',
    user: userA,
    role: 'ADMIN',
    body: { status: 'IN_PROGRESS', reply: 'We are looking into this.' },
  })
  assert.equal(update.status, 200)
  const updated = (await update.json()).ticket
  assert.equal(updated.status, 'IN_PROGRESS')
  assert.deepEqual(updated.replies, [{
    message: 'We are looking into this.',
    authorRole: 'ADMIN',
  }])
  assert.equal(records.get(ticketId).user, userB)
})
