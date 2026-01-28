'use client'

import { useEffect, useState, useRef } from 'react'
import dynamic from 'next/dynamic'

const Heatmap = dynamic(() => import('../components/Heatmap'), { ssr: false })
const Chat = dynamic(() => import('../components/Chat'), { ssr: false })
const Statistics = dynamic(() => import('../components/Statistics'), { ssr: false })

export default function Home() {
  const [heatmapData, setHeatmapData] = useState<number[][]>([])
  const [messages, setMessages] = useState<{ user: string; text: string; timestamp: number }[]>([])
  const [wsConnected, setWsConnected] = useState(false)
  const [currentRoom, setCurrentRoom] = useState('general')
  const [username, setUsername] = useState('')
  const [isJoined, setIsJoined] = useState(false)
  const [statsData, setStatsData] = useState<{
    timestamp: number
    totalUsers: number
    totalActiveRooms: number
    totalMessages: number
    messagesLastMinute: number
    roomStats: Record<string, number>
    heatmapClients: number
  } | null>(null)
  const heatmapWsRef = useRef<WebSocket | null>(null)
  const chatWsRef = useRef<WebSocket | null>(null)
  const statsWsRef = useRef<WebSocket | null>(null)

  const connectToChatRoom = (room: string, user: string) => {
    if (chatWsRef.current) {
      chatWsRef.current.close()
    }
    
    setMessages([])
    const chatWs = new WebSocket(`ws://localhost:8080/chat?room=${encodeURIComponent(room)}`)
    chatWsRef.current = chatWs

    chatWs.onopen = () => {
      console.log(`Chat WebSocket connected to room: ${room}`)
    }

    chatWs.onmessage = (event) => {
      const message = JSON.parse(event.data)
      setMessages((prev) => [...prev, message])
    }

    chatWs.onerror = (error) => {
      console.error('Chat WebSocket error:', error)
    }

    chatWs.onclose = () => {
      console.log('Chat WebSocket disconnected')
    }
  }

  const joinRoom = () => {
    if (username.trim()) {
      setIsJoined(true)
      connectToChatRoom(currentRoom, username)
    }
  }

  const switchRoom = (newRoom: string) => {
    setCurrentRoom(newRoom)
    if (isJoined && username) {
      connectToChatRoom(newRoom, username)
    }
  }

  const sendMessage = (text: string) => {
    if (chatWsRef.current && chatWsRef.current.readyState === WebSocket.OPEN && username) {
      const message = {
        user: username,
        text,
        timestamp: Date.now()
      }
      chatWsRef.current.send(JSON.stringify(message))
    }
  }

  useEffect(() => {
    // Connect to heatmap WebSocket
    const heatmapWs = new WebSocket('ws://localhost:8080/heatmap')
    heatmapWsRef.current = heatmapWs

    heatmapWs.onopen = () => {
      console.log('Heatmap WebSocket connected')
      setWsConnected(true)
    }

    heatmapWs.onmessage = (event) => {
      const data = JSON.parse(event.data)
      setHeatmapData(data)
    }

    heatmapWs.onerror = (error) => {
      console.error('Heatmap WebSocket error:', error)
    }

    heatmapWs.onclose = () => {
      console.log('Heatmap WebSocket disconnected')
      setWsConnected(false)
    }

    // Connect to statistics WebSocket
    const statsWs = new WebSocket('ws://localhost:8080/stats')
    statsWsRef.current = statsWs

    statsWs.onopen = () => {
      console.log('Stats WebSocket connected')
    }

    statsWs.onmessage = (event) => {
      const data = JSON.parse(event.data)
      setStatsData(data)
    }

    statsWs.onerror = (error) => {
      console.error('Stats WebSocket error:', error)
    }

    statsWs.onclose = () => {
      console.log('Stats WebSocket disconnected')
    }

    // Cleanup on unmount
    return () => {
      heatmapWs.close()
      if (chatWsRef.current) {
        chatWsRef.current.close()
      }
      statsWs.close()
    }
  }, [])

  return (
    <main className="min-h-screen bg-gray-900 text-white p-8">
      <h1 className="text-4xl font-bold mb-8 text-center">Real-time Dashboard</h1>
      
      <div className="mb-4 text-center">
        <span className={`inline-block px-4 py-2 rounded ${wsConnected ? 'bg-green-600' : 'bg-red-600'}`}>
          {wsConnected ? '● Connected' : '● Disconnected'}
        </span>
      </div>

      {!isJoined ? (
        <div className="max-w-md mx-auto bg-gray-800 p-6 rounded-lg shadow-xl mb-8">
          <h2 className="text-2xl font-semibold mb-4">Join Chat Room</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                placeholder="Enter your username"
                onKeyPress={(e) => e.key === 'Enter' && joinRoom()}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Room</label>
              <select
                value={currentRoom}
                onChange={(e) => setCurrentRoom(e.target.value)}
                className="w-full px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
              >
                <option value="general">General</option>
                <option value="tech">Tech</option>
                <option value="random">Random</option>
                <option value="support">Support</option>
              </select>
            </div>
            <button
              onClick={joinRoom}
              disabled={!username.trim()}
              className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded font-medium transition-colors"
            >
              Join Room
            </button>
          </div>
        </div>
      ) : (
        <div className="mb-6 bg-gray-800 p-4 rounded-lg">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-400">Logged in as:</span>
              <span className="font-medium text-blue-400">{username}</span>
              <span className="text-sm text-gray-400">|</span>
              <span className="text-sm text-gray-400">Current room:</span>
              <span className="font-medium text-green-400">{currentRoom}</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-400">Switch to:</span>
              <select
                value={currentRoom}
                onChange={(e) => switchRoom(e.target.value)}
                className="px-3 py-1 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 focus:outline-none text-sm"
              >
                <option value="general">General</option>
                <option value="tech">Tech</option>
                <option value="random">Random</option>
                <option value="support">Support</option>
              </select>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-gray-800 p-6 rounded-lg shadow-xl">
          <h2 className="text-2xl font-semibold mb-4">D3 Heatmap (Real-time)</h2>
          <Heatmap data={heatmapData} />
        </div>

        <div className="bg-gray-800 p-6 rounded-lg shadow-xl">
          <h2 className="text-2xl font-semibold mb-4">
            Real-time Chat {isJoined && `- ${currentRoom}`}
          </h2>
          {isJoined ? (
            <Chat messages={messages} onSendMessage={sendMessage} />
          ) : (
            <div className="text-center text-gray-400 py-8">
              Please join a room to start chatting
            </div>
          )}
        </div>
      </div>

      {/* Statistics Section */}
      <div className="bg-gray-800 p-6 rounded-lg shadow-xl">
        <h2 className="text-2xl font-semibold mb-6">Live Statistics</h2>
        {statsData ? (
          <Statistics data={statsData} />
        ) : (
          <div className="text-center text-gray-400 py-8">
            Loading statistics...
          </div>
        )}
      </div>
    </main>
  )
}
