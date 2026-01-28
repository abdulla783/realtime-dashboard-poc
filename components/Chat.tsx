'use client'

import { useState, useEffect, useRef } from 'react'

interface Message {
  user: string
  text: string
  timestamp: number
}

interface ChatProps {
  messages: Message[]
  onSendMessage: (text: string) => void
}

export default function Chat({ messages, onSendMessage }: ChatProps) {
  const [inputValue, setInputValue] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (inputValue.trim()) {
      onSendMessage(inputValue)
      setInputValue('')
    }
  }

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString()
  }

  return (
    <div className="flex flex-col h-[500px]">
      <div className="flex-1 overflow-y-auto mb-4 bg-gray-700 rounded p-4 space-y-3">
        {messages.length === 0 ? (
          <div className="text-gray-400 text-center py-20">
            No messages yet. Start chatting!
          </div>
        ) : (
          messages.map((msg, index) => (
            <div
              key={index}
              className="bg-gray-600 rounded-lg p-3 break-words"
            >
              <div className="flex justify-between items-start mb-1">
                <span className="font-semibold text-blue-300">{msg.user}</span>
                <span className="text-xs text-gray-400">{formatTime(msg.timestamp)}</span>
              </div>
              <p className="text-white">{msg.text}</p>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 bg-gray-700 text-white rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded transition-colors"
        >
          Send
        </button>
      </form>
    </div>
  )
}
