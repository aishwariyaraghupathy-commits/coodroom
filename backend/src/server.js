import 'dotenv/config'
import http from 'node:http'
import app from './app.js'
import { connectDatabase } from './config/database.js'
import { attachSocketServer } from './sockets/socketServer.js'

const port = process.env.PORT || 5000

async function startServer() {
  try {
    await connectDatabase()
    const httpServer = http.createServer(app)
    attachSocketServer(httpServer, app)
    httpServer.listen(port, () => {
      console.log(`CodeRoom API listening on port ${port}`)
    })
  } catch (error) {
    console.error(`Unable to start CodeRoom API: ${error.message}`)
    process.exitCode = 1
  }
}

startServer()
