#!/bin/bash

echo "================================"
echo "Real-time Dashboard Setup"
echo "================================"
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo ""
else
    echo "✅ Dependencies already installed"
    echo ""
fi

echo "================================"
echo "Starting Application"
echo "================================"
echo ""
echo "🚀 Starting WebSocket server on port 8080..."
echo "🚀 Starting Next.js dev server on port 3000..."
echo ""
echo "Open http://localhost:3000 in your browser"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Start both servers
npm run server & npm run dev
