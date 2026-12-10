import test from 'node:test'
import assert from 'node:assert/strict'
import { loginSchema, registrationSchema } from '../src/schemas/auth.schemas.js'

test('registration validates required fields and normalizes name and email', () => {
  const result = registrationSchema.safeParse({
    name: '  ApplyFlow User  ',
    email: '  user@example.com  ',
    password: 'secure-password',
  })

  assert.equal(result.success, true)
  assert.deepEqual(result.data, {
    name: 'ApplyFlow User',
    email: 'user@example.com',
    password: 'secure-password',
  })
})

test('registration rejects invalid email and short passwords', () => {
  const result = registrationSchema.safeParse({
    name: 'User',
    email: 'not-an-email',
    password: 'short',
  })

  assert.equal(result.success, false)
  assert.deepEqual(
    result.error.issues.map(({ path }) => path[0]).sort(),
    ['email', 'password'],
  )
})

test('registration strips client-supplied role instead of accepting privilege escalation', () => {
  const result = registrationSchema.safeParse({
    name: 'User',
    email: 'user@example.com',
    password: 'secure-password',
    role: 'ADMIN',
  })

  assert.equal(result.success, true)
  assert.equal(Object.hasOwn(result.data, 'role'), false)
})

test('login accepts a valid email and non-empty password', () => {
  const result = loginSchema.safeParse({
    email: 'user@example.com',
    password: 'password',
  })

  assert.equal(result.success, true)
})

test('login rejects invalid email and empty password', () => {
  const result = loginSchema.safeParse({
    email: 'not-an-email',
    password: '',
  })

  assert.equal(result.success, false)
  assert.deepEqual(
    result.error.issues.map(({ path }) => path[0]).sort(),
    ['email', 'password'],
  )
})
