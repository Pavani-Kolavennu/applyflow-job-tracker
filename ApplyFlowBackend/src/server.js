import { env } from './config/env.js'
import app from './app.js'
import { connectDatabase } from './config/database.js'

async function startServer() {
  await connectDatabase(env.MONGODB_URI)

  const server = app.listen(env.PORT, () => {
    console.log(`ApplyFlow backend listening on port ${env.PORT}.`)
  })

  server.on('error', (error) => {
    console.error(`Server failed to start: ${error.message}`)
    process.exit(1)
  })
}

startServer().catch((error) => {
  console.error(`Backend startup failed: ${error.message}`)
  process.exit(1)
})
