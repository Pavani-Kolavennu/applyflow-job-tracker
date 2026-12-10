import test from 'node:test'
import assert from 'node:assert/strict'
import { DuplicateUserError, registerUser } from '../src/services/auth.service.js'

const userData = {
  name: 'New User',
  email: ' New.User@Example.com ',
  password: 'plain-password-for-model-hashing',
  role: 'ADMIN',
}

test('existing email returns the duplicate registration error without creating a user', async () => {
  let created = false
  const userModel = {
    async findOne(query) {
      assert.deepEqual(query, { email: 'new.user@example.com' })
      return { _id: 'existing-user' }
    },
    async create() {
      created = true
    },
  }

  await assert.rejects(
    registerUser(userModel, userData),
    (error) => error instanceof DuplicateUserError
      && error.message === 'User already exists. Please log in.',
  )
  assert.equal(created, false)
})

test('MongoDB duplicate-key race returns the same duplicate registration error', async () => {
  const userModel = {
    async findOne() {
      return null
    },
    async create() {
      const error = new Error('Duplicate key')
      error.code = 11000
      throw error
    },
  }

  await assert.rejects(
    registerUser(userModel, userData),
    (error) => error instanceof DuplicateUserError
      && error.message === 'User already exists. Please log in.',
  )
})

test('successful registration normalizes email and ignores a client-supplied role', async () => {
  const createdUser = { id: 'new-user' }
  const userModel = {
    async findOne() {
      return null
    },
    async create(payload) {
      assert.deepEqual(payload, {
        name: userData.name,
        email: 'new.user@example.com',
        password: userData.password,
      })
      return createdUser
    },
  }

  const result = await registerUser(userModel, userData)

  assert.equal(result, createdUser)
})
