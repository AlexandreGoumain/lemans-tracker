import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'

export interface Forecast {
  id: string
  pilote: string
  role: string
  stint: number
  actions: string
  pneus: string
  trainPneus?: string
  meteo?: string
  tempsConducte: number
  nbTours: number
  tempsCumule: number
  order: number
  changementPilote?: string
}

export interface LiveData {
  id: string
  pilote: string
  position: number
  tour: number
  toursAvecTrain: number
  trainActuel?: string
  etatPneus: number
  tempsPiste?: string
  carburant: number
  status: string
  dernierChangemt?: string
  updatedAt: string
}

export interface Pilot {
  id: string
  raceId: string
  name: string
  nickname?: string
  color: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface TireMgmt {
  id: string
  raceId: string
  trainNumber: string
  typePneus: string
  status: string
  nbToursTotal: number
  usurePercent: number
  utiliseStints?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface Race {
  id: string
  name: string
  trackName?: string
  weather?: string
  teamName?: string
  startTime?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  forecasts: Forecast[]
  liveData: LiveData[]
  tireMgmt: TireMgmt[]
  pilots: Pilot[]
}

interface RaceState {
  currentRace: Race | null
  races: Race[]
  isLoading: boolean
  error: string | null
  
  // Actions
  setCurrentRace: (race: Race | null) => void
  setRaces: (races: Race[]) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  updateForecast: (forecast: Forecast) => void
  updateLiveData: (data: LiveData) => void
  addForecast: (forecast: Omit<Forecast, 'id'>) => void
  addLiveData: (data: Omit<LiveData, 'id' | 'updatedAt'>) => void
  removeForecast: (id: string) => void
  removeLiveData: (id: string) => void
  addPilot: (pilot: Omit<Pilot, 'id' | 'createdAt' | 'updatedAt'>) => void
  updatePilot: (pilot: Pilot) => void
  removePilot: (id: string) => void
  
  // API Actions
  fetchRaces: () => Promise<void>
  fetchRace: (id: string) => Promise<void>
  createRace: (data: Partial<Race>) => Promise<void>
  updateRace: (id: string, data: Partial<Race>) => Promise<void>
  deleteRace: (id: string) => Promise<void>
  saveForecasts: () => Promise<void>
  saveLiveData: () => Promise<void>
}

export const useRaceStore = create<RaceState>()(
  subscribeWithSelector((set, get) => ({
    currentRace: null,
    races: [],
    isLoading: false,
    error: null,

    setCurrentRace: (race) => set({ currentRace: race }),
    setRaces: (races) => set({ races }),
    setLoading: (isLoading) => set({ isLoading }),
    setError: (error) => set({ error }),

    updateForecast: (forecast) => set((state) => {
      if (!state.currentRace) return state
      return {
        currentRace: {
          ...state.currentRace,
          forecasts: state.currentRace.forecasts.map(f => 
            f.id === forecast.id ? forecast : f
          )
        }
      }
    }),

    updateLiveData: (data) => set((state) => {
      if (!state.currentRace) return state
      return {
        currentRace: {
          ...state.currentRace,
          liveData: state.currentRace.liveData.map(d => 
            d.id === data.id ? data : d
          )
        }
      }
    }),

    addForecast: (forecast) => set((state) => {
      if (!state.currentRace) return state
      const newForecast = {
        ...forecast,
        id: `temp-${Date.now()}`,
      }
      return {
        currentRace: {
          ...state.currentRace,
          forecasts: [...state.currentRace.forecasts, newForecast]
        }
      }
    }),

    addLiveData: (data) => set((state) => {
      if (!state.currentRace) return state
      const newData = {
        ...data,
        id: `temp-${Date.now()}`,
        updatedAt: new Date().toISOString()
      }
      return {
        currentRace: {
          ...state.currentRace,
          liveData: [...state.currentRace.liveData, newData]
        }
      }
    }),

    removeForecast: (id) => set((state) => {
      if (!state.currentRace) return state
      return {
        currentRace: {
          ...state.currentRace,
          forecasts: state.currentRace.forecasts.filter(f => f.id !== id)
        }
      }
    }),

    removeLiveData: (id) => set((state) => {
      if (!state.currentRace) return state
      return {
        currentRace: {
          ...state.currentRace,
          liveData: state.currentRace.liveData.filter(d => d.id !== id)
        }
      }
    }),

    addPilot: (pilot) => set((state) => {
      if (!state.currentRace) return state
      const newPilot = {
        ...pilot,
        id: `temp-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      return {
        currentRace: {
          ...state.currentRace,
          pilots: [...state.currentRace.pilots, newPilot]
        }
      }
    }),

    updatePilot: (pilot) => set((state) => {
      if (!state.currentRace) return state
      return {
        currentRace: {
          ...state.currentRace,
          pilots: state.currentRace.pilots.map(p => 
            p.id === pilot.id ? pilot : p
          )
        }
      }
    }),

    removePilot: (id) => set((state) => {
      if (!state.currentRace) return state
      return {
        currentRace: {
          ...state.currentRace,
          pilots: state.currentRace.pilots.filter(p => p.id !== id)
        }
      }
    }),

    // API Actions
    fetchRaces: async () => {
      set({ isLoading: true, error: null })
      try {
        const response = await fetch('/api/races')
        if (!response.ok) throw new Error('Failed to fetch races')
        const races = await response.json()
        set({ races, isLoading: false })
      } catch (error) {
        set({ error: (error as Error).message, isLoading: false })
      }
    },

    fetchRace: async (id: string) => {
      set({ isLoading: true, error: null })
      try {
        const response = await fetch(`/api/races/${id}`)
        if (!response.ok) throw new Error('Failed to fetch race')
        const race = await response.json()
        set({ currentRace: race, isLoading: false })
      } catch (error) {
        set({ error: (error as Error).message, isLoading: false })
      }
    },

    createRace: async (data: Partial<Race>) => {
      set({ isLoading: true, error: null })
      try {
        const response = await fetch('/api/races', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        })
        if (!response.ok) throw new Error('Failed to create race')
        const race = await response.json()
        set((state) => ({ 
          currentRace: race,
          races: [race, ...state.races],
          isLoading: false 
        }))
      } catch (error) {
        set({ error: (error as Error).message, isLoading: false })
      }
    },

    updateRace: async (id: string, data: Partial<Race>) => {
      try {
        const response = await fetch(`/api/races/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        })
        if (!response.ok) throw new Error('Failed to update race')
        const race = await response.json()
        set((state) => ({
          currentRace: race,
          races: state.races.map(r => r.id === id ? race : r)
        }))
      } catch (error) {
        set({ error: (error as Error).message })
      }
    },

    deleteRace: async (id: string) => {
      try {
        const response = await fetch(`/api/races/${id}`, {
          method: 'DELETE'
        })
        if (!response.ok) throw new Error('Failed to delete race')
        set((state) => ({
          races: state.races.filter(r => r.id !== id),
          currentRace: state.currentRace?.id === id ? null : state.currentRace
        }))
      } catch (error) {
        set({ error: (error as Error).message })
      }
    },

    saveForecasts: async () => {
      const { currentRace } = get()
      if (!currentRace) return
      
      try {
        const response = await fetch(`/api/races/${currentRace.id}/forecasts`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ forecasts: currentRace.forecasts })
        })
        if (!response.ok) throw new Error('Failed to save forecasts')
      } catch (error) {
        set({ error: (error as Error).message })
      }
    },

    saveLiveData: async () => {
      const { currentRace } = get()
      if (!currentRace) return
      
      try {
        const response = await fetch(`/api/races/${currentRace.id}/live`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ liveData: currentRace.liveData })
        })
        if (!response.ok) throw new Error('Failed to save live data')
      } catch (error) {
        set({ error: (error as Error).message })
      }
    }
  }))
)