# Real-time Dashboard with D3 Heatmaps and Chat

A Next.js application featuring real-time D3.js heatmaps and chat functionality using WebSockets.

## Features

- **Real-time D3 Heatmap**: Visualizes live data updates using D3.js
- **Real-time Chat**: WebSocket-powered chat with multiple users
- **WebSocket Backend**: Node.js server with separate endpoints for heatmap and chat

## Setup

1. Install dependencies:
```bash
npm install
```

## Running the Application

You need to run both the backend WebSocket server and the Next.js frontend:

### Terminal 1 - Start WebSocket Server:
```bash
npm run server
```

This will start the WebSocket server on `ws://localhost:8080`

### Terminal 2 - Start Next.js Frontend:
```bash
npm run dev
```

This will start the Next.js app on `http://localhost:3000`

## How It Works

### Backend (server.js)
- Runs on port 8080
- Two WebSocket endpoints:
  - `/heatmap`: Sends random heatmap data every 2 seconds
  - `/chat`: Broadcasts messages to all connected clients

### Frontend
- **Heatmap Component**: 
  - Connects to `ws://localhost:8080/heatmap`
  - Receives 8x10 matrix of random values
  - Renders using D3.js with color scale
  
- **Chat Component**:
  - Connects to `ws://localhost:8080/chat`
  - Sends and receives messages in real-time
  - Shows timestamps and user names

## Testing

1. Open `http://localhost:3000` in your browser
2. You should see:
   - A heatmap updating every 2 seconds with new random data
   - A chat interface where you can send messages
3. Open multiple browser tabs to test multi-user chat

## Technology Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS, D3.js
- **Backend**: Node.js, WebSocket (ws library)
- **Communication**: WebSocket protocol for real-time bidirectional communication
