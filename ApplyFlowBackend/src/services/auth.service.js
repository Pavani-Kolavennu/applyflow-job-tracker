export class DuplicateUserError extends Error {
  constructor() {
    super('User already exists. Please log in.')
    this.name = 'DuplicateUserError'
  }
}

export async function registerUser(userModel, userData) {
  const email = userData.email.trim().toLowerCase()
  const existingUser = await userModel.findOne({ email })

  if (existingUser) {
    throw new DuplicateUserError()
  }

  try {
    return await userModel.create({
      name: userData.name,
      email,
      password: userData.password,
    })
  } catch (error) {
    if (error.code === 11000) {
      throw new DuplicateUserError()
    }

    throw error
  }
}
