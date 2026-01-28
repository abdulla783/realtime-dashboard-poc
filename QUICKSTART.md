# Quick Start Guide

## Prerequisites
- Node.js 18+ installed on your system
- npm (comes with Node.js)

## Installation & Running

### Option 1: Automated Start (Recommended)
```bash
cd realtime-app
chmod +x start.sh
./start.sh
```

This will:
1. Install all dependencies
2. Start the WebSocket server (port 8080)
3. Start the Next.js app (port 3000)

### Option 2: Manual Start

**Terminal 1 - Install Dependencies:**
```bash
cd realtime-app
npm install
```

**Terminal 2 - Start WebSocket Server:**
```bash
npm run server
```

**Terminal 3 - Start Next.js Frontend:**
```bash
npm run dev
```

## Access the Application

Open your browser and go to: **http://localhost:3000**

## What You'll See

1. **Connection Status**: Green indicator when connected to WebSocket
2. **D3 Heatmap (Left)**: 8x10 grid updating every 2 seconds with random values
   - Color scale from yellow (low) to red (high)
   - Values displayed in each cell
3. **Real-time Chat (Right)**: 
   - Send and receive messages
   - Open multiple tabs to test multi-user chat
   - Shows timestamps and usernames

## Testing Multi-User Chat

1. Open `http://localhost:3000` in multiple browser tabs/windows
2. Type messages in any tab
3. See them appear in all connected tabs instantly

## Architecture

```
Frontend (Next.js)
├── WebSocket Client 1 → ws://localhost:8080/heatmap
└── WebSocket Client 2 → ws://localhost:8080/chat

Backend (Node.js)
├── WebSocket Server → Port 8080
├── /heatmap endpoint → Broadcasts data every 2s
└── /chat endpoint → Relays messages to all clients
```

## Troubleshooting

**Port already in use?**
- Change port in `server.js` (line 98)
- Update WebSocket URLs in `app/page.tsx` (lines 18, 42)

**WebSocket connection failed?**
- Make sure the server is running first (`npm run server`)
- Check console for error messages
- Verify ports 3000 and 8080 are not blocked by firewall

**Dependencies not installing?**
- Try: `npm install --legacy-peer-deps`
- Or delete `node_modules` and `package-lock.json`, then `npm install`

## Key Files

- `server.js` - WebSocket backend server
- `app/page.tsx` - Main page with WebSocket connections
- `components/Heatmap.tsx` - D3.js heatmap visualization
- `components/Chat.tsx` - Chat UI component
- `package.json` - Dependencies and scripts

Enjoy your real-time dashboard! 🚀
