'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useRaceStore } from '@/store/raceStore'

export default function Home() {
  const router = useRouter()
  const { races, fetchRaces, isLoading } = useRaceStore()

  useEffect(() => {
    fetchRaces()
  }, [fetchRaces])

  useEffect(() => {
    // Rediriger vers la course active ou créer une nouvelle course
    if (races.length > 0 && !isLoading) {
      const activeRace = races.find(race => race.isActive)
      if (activeRace) {
        router.push(`/race/${activeRace.id}`)
      } else {
        router.push(`/race/${races[0].id}`)
      }
    } else if (!isLoading && races.length === 0) {
      router.push('/dashboard')
    }
  }, [races, isLoading, router])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🏁</div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Le Mans Ultimate Race Tracker
          </h1>
          <p className="text-gray-400">Chargement...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">🏁</div>
        <h1 className="text-2xl font-bold text-white mb-2">
          Le Mans Ultimate Race Tracker
        </h1>
        <p className="text-gray-400">Redirection...</p>
      </div>
    </div>
  )
}
