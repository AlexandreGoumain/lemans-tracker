'use client'

import { useState, useEffect } from 'react'

interface RaceTimerProps {
  startTime: string
  isActive: boolean
}

export default function RaceTimer({ startTime, isActive }: RaceTimerProps) {
  const [elapsed, setElapsed] = useState('00:00:00')

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    
    if (isActive && startTime) {
      interval = setInterval(() => {
        const now = new Date()
        const start = new Date(startTime)
        const diff = now.getTime() - start.getTime()
        
        const hours = Math.floor(diff / (1000 * 60 * 60))
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
        const seconds = Math.floor((diff % (1000 * 60)) / 1000)
        
        setElapsed(
          `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
        )
      }, 1000)
    } else if (interval) {
      clearInterval(interval)
    }
    
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isActive, startTime])

  return (
    <div className="flex items-center gap-2">
      <span className="text-2xl">⏱️</span>
      <span 
        className={`font-mono text-xl font-bold ${
          isActive ? 'text-green-400' : 'text-orange-400'
        }`}
      >
        {elapsed}
      </span>
    </div>
  )
}