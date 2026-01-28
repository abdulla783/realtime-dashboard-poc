'use client'

import { useEffect, useRef } from 'react'
import * as d3 from 'd3'

interface HeatmapProps {
  data: number[][]
}

export default function Heatmap({ data }: HeatmapProps) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!svgRef.current || !data || data.length === 0) return

    // Clear previous content
    d3.select(svgRef.current).selectAll('*').remove()

    const width = 600
    const height = 400
    const margin = { top: 30, right: 30, bottom: 30, left: 30 }
    const innerWidth = width - margin.left - margin.right
    const innerHeight = height - margin.top - margin.bottom

    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height)

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`)

    // Number of rows and columns
    const numRows = data.length
    const numCols = data[0]?.length || 0

    if (numRows === 0 || numCols === 0) return

    const cellWidth = innerWidth / numCols
    const cellHeight = innerHeight / numRows

    // Color scale
    const colorScale = d3.scaleSequential(d3.interpolateYlOrRd)
      .domain([0, d3.max(data.flat()) || 1])

    // Create cells
    data.forEach((row, i) => {
      row.forEach((value, j) => {
        g.append('rect')
          .attr('x', j * cellWidth)
          .attr('y', i * cellHeight)
          .attr('width', cellWidth)
          .attr('height', cellHeight)
          .attr('fill', colorScale(value))
          .attr('stroke', '#333')
          .attr('stroke-width', 1)
          .append('title')
          .text(`Value: ${value.toFixed(2)}`)
      })
    })

    // Add value labels
    data.forEach((row, i) => {
      row.forEach((value, j) => {
        g.append('text')
          .attr('x', j * cellWidth + cellWidth / 2)
          .attr('y', i * cellHeight + cellHeight / 2)
          .attr('text-anchor', 'middle')
          .attr('dominant-baseline', 'middle')
          .attr('fill', value > 50 ? 'white' : 'black')
          .attr('font-size', '12px')
          .attr('font-weight', 'bold')
          .text(value.toFixed(0))
      })
    })

  }, [data])

  return (
    <div className="flex justify-center items-center">
      {data.length === 0 ? (
        <div className="text-gray-400 text-center py-20">
          Waiting for data...
        </div>
      ) : (
        <svg ref={svgRef} className="bg-gray-700 rounded"></svg>
      )}
    </div>
  )
}
