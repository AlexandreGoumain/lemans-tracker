const { createServer } = require('http')
const { parse } = require('url')
const next = require('next')
const { Server } = require('socket.io')

const dev = process.env.NODE_ENV !== 'production'
const hostname = 'localhost'
const port = 3000
const socketPort = 3001

// Préparer l'app Next.js
const app = next({ dev, hostname, port })
const handle = app.getRequestHandler()

app.prepare().then(() => {
  // Serveur HTTP pour Next.js
  const server = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true)
      await handle(req, res, parsedUrl)
    } catch (err) {
      console.error('Error occurred handling', req.url, err)
      res.statusCode = 500
      res.end('internal server error')
    }
  })

  // Serveur Socket.IO séparé pour le développement
  const socketServer = createServer()
  const io = new Server(socketServer, {
    cors: {
      origin: `http://localhost:${port}`,
      methods: ["GET", "POST"]
    }
  })

  // Gestion des connexions Socket.IO
  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id)

    socket.on('join-race', (raceId) => {
      socket.join(`race-${raceId}`)
      console.log(`Client ${socket.id} joined race ${raceId}`)
    })

    socket.on('forecast-update', (data) => {
      // Diffuser la mise à jour à tous les clients de cette course
      socket.to(`race-${data.raceId}`).emit('forecast-updated', data)
      console.log(`Forecast updated for race ${data.raceId}`)
    })

    socket.on('live-data-update', (data) => {
      // Diffuser la mise à jour à tous les clients de cette course
      socket.to(`race-${data.raceId}`).emit('live-data-updated', data)
      console.log(`Live data updated for race ${data.raceId}`)
    })

    socket.on('race-status-update', (data) => {
      // Diffuser le changement de statut à tous les clients
      socket.to(`race-${data.raceId}`).emit('race-status-updated', data)
      console.log(`Race status updated for race ${data.raceId}: ${data.isActive ? 'Started' : 'Stopped'}`)
    })

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id)
    })
  })

  // Démarrer les serveurs
  server.listen(port, (err) => {
    if (err) throw err
    console.log(`> Ready on http://${hostname}:${port}`)
  })

  socketServer.listen(socketPort, (err) => {
    if (err) throw err
    console.log(`> Socket.IO server ready on http://${hostname}:${socketPort}`)
  })
})