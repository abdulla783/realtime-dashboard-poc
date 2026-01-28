'use client'

import { useEffect, useRef } from 'react'

interface StatisticsProps {
  data: {
    timestamp: number
    totalUsers: number
    totalActiveRooms: number
    totalMessages: number
    messagesLastMinute: number
    roomStats: Record<string, number>
    heatmapClients: number
  }
}

export default function Statistics({ data }: StatisticsProps) {
  const userChartRef = useRef<HTMLCanvasElement>(null)
  const messageChartRef = useRef<HTMLCanvasElement>(null)
  const roomChartRef = useRef<HTMLCanvasElement>(null)

  const userHistory = useRef<number[]>([])
  const messageHistory = useRef<number[]>([])
  const roomHistory = useRef<number[]>([])

  useEffect(() => {
    // Update history arrays (keep last 20 data points)
    userHistory.current = [...userHistory.current.slice(-19), data.totalUsers]
    messageHistory.current = [...messageHistory.current.slice(-19), data.messagesLastMinute]
    roomHistory.current = [...roomHistory.current.slice(-19), data.totalActiveRooms]

    // Draw charts
    drawLineChart(userChartRef.current, userHistory.current, 'Users Online', '#3B82F6')
    drawLineChart(messageChartRef.current, messageHistory.current, 'Messages/Min', '#10B981')
    drawBarChart(roomChartRef.current, data.roomStats, 'Users per Room')
  }, [data])

  const drawLineChart = (canvas: HTMLCanvasElement | null, data: number[], label: string, color: string) => {
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const padding = 40

    // Clear canvas
    ctx.clearRect(0, 0, width, height)

    // Set up dimensions
    const chartWidth = width - 2 * padding
    const chartHeight = height - 2 * padding

    // Draw axes
    ctx.strokeStyle = '#4B5563'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(padding, padding)
    ctx.lineTo(padding, height - padding)
    ctx.lineTo(width - padding, height - padding)
    ctx.stroke()

    // Draw data
    if (data.length > 0) {
      const maxValue = Math.max(...data, 1)
      const xStep = chartWidth / Math.max(data.length - 1, 1)

      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.beginPath()

      data.forEach((value, index) => {
        const x = padding + index * xStep
        const y = height - padding - (value / maxValue) * chartHeight

        if (index === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      })

      ctx.stroke()

      // Draw points
      ctx.fillStyle = color
      data.forEach((value, index) => {
        const x = padding + index * xStep
        const y = height - padding - (value / maxValue) * chartHeight
        ctx.beginPath()
        ctx.arc(x, y, 3, 0, 2 * Math.PI)
        ctx.fill()
      })

      // Draw label
      ctx.fillStyle = '#9CA3AF'
      ctx.font = '12px sans-serif'
      ctx.fillText(label, padding, padding - 10)
      ctx.fillText(`Current: ${data[data.length - 1] || 0}`, width - padding - 60, padding - 10)
    }
  }

  const drawBarChart = (canvas: HTMLCanvasElement | null, roomStats: Record<string, number>, label: string) => {
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const padding = 40

    // Clear canvas
    ctx.clearRect(0, 0, width, height)

    // Set up dimensions
    const chartWidth = width - 2 * padding
    const chartHeight = height - 2 * padding

    // Draw axes
    ctx.strokeStyle = '#4B5563'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(padding, padding)
    ctx.lineTo(padding, height - padding)
    ctx.lineTo(width - padding, height - padding)
    ctx.stroke()

    // Draw data
    const rooms = Object.keys(roomStats)
    if (rooms.length > 0) {
      const maxValue = Math.max(...Object.values(roomStats), 1)
      const barWidth = chartWidth / rooms.length * 0.6
      const barSpacing = chartWidth / rooms.length

      rooms.forEach((room, index) => {
        const value = roomStats[room]
        const x = padding + index * barSpacing + (barSpacing - barWidth) / 2
        const barHeight = (value / maxValue) * chartHeight
        const y = height - padding - barHeight

        // Draw bar
        ctx.fillStyle = '#8B5CF6'
        ctx.fillRect(x, y, barWidth, barHeight)

        // Draw room label
        ctx.fillStyle = '#9CA3AF'
        ctx.font = '10px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(room, x + barWidth / 2, height - padding + 15)

        // Draw value
        ctx.fillText(value.toString(), x + barWidth / 2, y - 5)
      })

      // Draw label
      ctx.fillStyle = '#9CA3AF'
      ctx.font = '12px sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText(label, padding, padding - 10)
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-700 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-400 mb-1">Total Users</h3>
          <p className="text-2xl font-bold text-blue-400">{data.totalUsers}</p>
        </div>
        <div className="bg-gray-700 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-400 mb-1">Active Rooms</h3>
          <p className="text-2xl font-bold text-purple-400">{data.totalActiveRooms}</p>
        </div>
        <div className="bg-gray-700 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-400 mb-1">Total Messages</h3>
          <p className="text-2xl font-bold text-green-400">{data.totalMessages}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-800 p-4 rounded-lg">
          <h3 className="text-lg font-semibold mb-3">Users Online (Last 20 seconds)</h3>
          <canvas 
            ref={userChartRef} 
            width={400} 
            height={200}
            className="w-full"
          />
        </div>

        <div className="bg-gray-800 p-4 rounded-lg">
          <h3 className="text-lg font-semibold mb-3">Messages per Minute (Last 20 seconds)</h3>
          <canvas 
            ref={messageChartRef} 
            width={400} 
            height={200}
            className="w-full"
          />
        </div>

        <div className="bg-gray-800 p-4 rounded-lg lg:col-span-2">
          <h3 className="text-lg font-semibold mb-3">Users per Room</h3>
          <canvas 
            ref={roomChartRef} 
            width={800} 
            height={200}
            className="w-full"
          />
        </div>
      </div>
    </div>
  )
}
