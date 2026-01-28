const { WebSocketServer } = require('ws')
const http = require('http')
const url = require('url')

// Create HTTP server
const server = http.createServer()

// Create WebSocket server
const wss = new WebSocketServer({ noServer: true })

// Store connected clients by room
const heatmapClients = new Set()
const chatRooms = new Map() // room -> Set of clients

// Statistics tracking
let totalMessages = 0
const messageHistory = [] // Store last 100 messages with timestamps
const statsClients = new Set()

// Generate statistics data
function generateStatsData() {
  const now = Date.now()
  const totalUsers = Array.from(chatRooms.values()).reduce((sum, clients) => sum + clients.size, 0)
  const totalActiveRooms = chatRooms.size
  
  // Count messages in last minute
  const oneMinuteAgo = now - 60000
  const messagesLastMinute = messageHistory.filter(msg => msg.timestamp > oneMinuteAgo).length
  
  // Get room distribution
  const roomStats = {}
  chatRooms.forEach((clients, room) => {
    roomStats[room] = clients.size
  })
  
  return {
    timestamp: now,
    totalUsers,
    totalActiveRooms,
    totalMessages,
    messagesLastMinute,
    roomStats,
    heatmapClients: heatmapClients.size
  }
}

// Broadcast statistics to all stats clients
function broadcastStats() {
  const stats = generateStatsData()
  broadcast(statsClients, stats)
}
function generateHeatmapData() {
  const rows = 8
  const cols = 10
  const data = []
  
  for (let i = 0; i < rows; i++) {
    const row = []
    for (let j = 0; j < cols; j++) {
      row.push(Math.random() * 100)
    }
    data.push(row)
  }
  
  return data
}

// Broadcast to all clients in a set
function broadcast(clients, data) {
  const message = JSON.stringify(data)
  clients.forEach(client => {
    if (client.readyState === 1) { // WebSocket.OPEN
      client.send(message)
    }
  })
}

// Handle WebSocket upgrade
server.on('upgrade', (request, socket, head) => {
  const parsedUrl = url.parse(request.url, true)
  const pathname = parsedUrl.pathname

  if (pathname === '/heatmap') {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request, 'heatmap')
    })
  } else if (pathname === '/chat') {
    const room = parsedUrl.query.room || 'general'
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request, 'chat', room)
    })
  } else if (pathname === '/stats') {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request, 'stats')
    })
  } else {
    socket.destroy()
  }
})

// Handle WebSocket connections
wss.on('connection', (ws, request, type, room) => {
  if (type === 'heatmap') {
    console.log('New heatmap client connected')
    heatmapClients.add(ws)

    // Send initial data
    ws.send(JSON.stringify(generateHeatmapData()))

    ws.on('close', () => {
      console.log('Heatmap client disconnected')
      heatmapClients.delete(ws)
    })

    ws.on('error', (error) => {
      console.error('Heatmap WebSocket error:', error)
    })
  } else if (type === 'chat') {
    console.log(`New chat client connected to room: ${room}`)
    
    // Initialize room if it doesn't exist
    if (!chatRooms.has(room)) {
      chatRooms.set(room, new Set())
    }
    
    const roomClients = chatRooms.get(room)
    roomClients.add(ws)
    
    // Store room info on the websocket for cleanup
    ws.room = room

    // Send welcome message
    const welcomeMessage = {
      user: 'System',
      text: `Welcome to the ${room} room!`,
      timestamp: Date.now()
    }
    ws.send(JSON.stringify(welcomeMessage))

    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString())
        console.log(`Received chat message in room ${room}:`, message)
        
        // Track message statistics
        totalMessages++
        messageHistory.push({
          room,
          user: message.user,
          timestamp: Date.now()
        })
        
        // Keep only last 100 messages
        if (messageHistory.length > 100) {
          messageHistory.shift()
        }
        
        // Broadcast to all clients in the same room
        broadcast(roomClients, message)
        
        // Update stats after message
        broadcastStats()
      } catch (error) {
        console.error('Error parsing chat message:', error)
      }
    })

    ws.on('close', () => {
      console.log(`Chat client disconnected from room: ${room}`)
      const roomClients = chatRooms.get(room)
      if (roomClients) {
        roomClients.delete(ws)
        // Clean up empty rooms
        if (roomClients.size === 0) {
          chatRooms.delete(room)
        }
      }
      // Update stats after disconnect
      broadcastStats()
    })

    ws.on('error', (error) => {
      console.error('Chat WebSocket error:', error)
    })
  } else if (type === 'stats') {
    console.log('New stats client connected')
    statsClients.add(ws)

    // Send initial stats
    ws.send(JSON.stringify(generateStatsData()))

    ws.on('close', () => {
      console.log('Stats client disconnected')
      statsClients.delete(ws)
    })

    ws.on('error', (error) => {
      console.error('Stats WebSocket error:', error)
    })
  }
})

// Update heatmap data every 2 seconds
setInterval(() => {
  if (heatmapClients.size > 0) {
    const data = generateHeatmapData()
    broadcast(heatmapClients, data)
    console.log(`Sent heatmap update to ${heatmapClients.size} clients`)
  }
}, 2000)

// Update statistics every second
setInterval(() => {
  if (statsClients.size > 0) {
    broadcastStats()
  }
}, 1000)

// Start server
const PORT = 8080
server.listen(PORT, () => {
  console.log(`WebSocket server is running on ws://localhost:${PORT}`)
  console.log(`Heatmap endpoint: ws://localhost:${PORT}/heatmap`)
  console.log(`Chat endpoint: ws://localhost:${PORT}/chat`)
  console.log(`Stats endpoint: ws://localhost:${PORT}/stats`)
})
