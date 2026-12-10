import 'dotenv/config'
import app from './app.js'
import { connectDatabase } from './config/database.js'

const port = process.env.PORT || 5000

async function startServer() {
  await connectDatabase(process.env.MONGODB_URI)

  const server = app.listen(port, () => {
    console.log(`ApplyFlow backend listening on port ${port}.`)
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
