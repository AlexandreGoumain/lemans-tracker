'use client'

import { useState } from 'react'
import { useRaceStore } from '@/store/raceStore'

interface QuickActionsProps {
  currentPilot: string | null
  setCurrentPilot: (pilot: string | null) => void
}

export default function QuickActions({ currentPilot, setCurrentPilot }: QuickActionsProps) {
  const { currentRace, updateLiveData, saveLiveData } = useRaceStore()
  
  const [quickUpdate, setQuickUpdate] = useState({
    carburant: '',
    usurePneus: '',
    position: '',
    tempsAuTour: ''
  })

  if (!currentRace) return null

  const currentPilotData = currentRace.liveData.find(p => p.pilote === currentPilot)

  const handleQuickUpdate = async (field: string, value: any) => {
    if (!currentPilot || !currentPilotData) return
    
    const updatedData = {
      ...currentPilotData,
      [field]: value,
      updatedAt: new Date().toISOString()
    }
    
    updateLiveData(updatedData)
    await saveLiveData()
    
    // Reset du champ
    setQuickUpdate(prev => ({ ...prev, [field]: '' }))
  }

  const addNewLap = async () => {
    if (!currentPilot || !currentPilotData || !quickUpdate.tempsAuTour) return
    
    const updatedData = {
      ...currentPilotData,
      tour: currentPilotData.tour + 1,
      tempsAuTour: quickUpdate.tempsAuTour,
      carburant: Math.max(0, currentPilotData.carburant - 2), // Consommation estimée
      usurePneus: Math.min(100, currentPilotData.usurePneus + 1), // Usure estimée
      updatedAt: new Date().toISOString()
    }
    
    updateLiveData(updatedData)
    await saveLiveData()
    setQuickUpdate(prev => ({ ...prev, tempsAuTour: '' }))
  }

  const quickRefuel = async () => {
    if (!currentPilot) return
    await handleQuickUpdate('carburant', 100)
  }

  const quickTireChange = async () => {
    if (!currentPilot) return
    await handleQuickUpdate('usurePneus', 0)
  }

  const quickPitIn = async () => {
    if (!currentPilot) return
    await handleQuickUpdate('status', 'Aux stands')
  }

  const quickPitOut = async () => {
    if (!currentPilot) return
    await handleQuickUpdate('status', 'En piste')
  }

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <h3 className="text-xl font-bold text-orange-400 mb-4 flex items-center gap-2">
        ⚡ Actions Rapides
      </h3>
      
      <div className="space-y-4">
        {/* Sélection du pilote */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Pilote Actuel
            </label>
            <select
              value={currentPilot || ''}
              onChange={(e) => setCurrentPilot(e.target.value || null)}
              className="w-full px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none text-white"
            >
              <option value="">Sélectionner un pilote</option>
              {currentRace.liveData.map(pilot => (
                <option key={pilot.id} value={pilot.pilote}>
                  {pilot.pilote} (P{pilot.position})
                </option>
              ))}
            </select>
          </div>

          {/* Infos du pilote sélectionné */}
          {currentPilotData && (
            <div className="lg:col-span-3">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                État Actuel
              </label>
              <div className="flex flex-wrap gap-2">
                <span className={`px-3 py-1 rounded text-white font-medium ${
                  currentPilotData.position <= 3 ? 'bg-green-500' : 'bg-gray-600'
                }`}>
                  P{currentPilotData.position}
                </span>
                <span className="px-3 py-1 rounded bg-blue-600 text-white font-medium">
                  T{currentPilotData.tour}
                </span>
                <span className={`px-3 py-1 rounded text-white font-medium ${
                  currentPilotData.carburant > 20 ? 'bg-green-600' : 'bg-red-600'
                }`}>
                  ⛽{currentPilotData.carburant}%
                </span>
                <span className={`px-3 py-1 rounded text-white font-medium ${
                  currentPilotData.usurePneus < 80 ? 'bg-green-600' : 'bg-red-600'
                }`}>
                  🛞{currentPilotData.usurePneus}%
                </span>
                <span className={`px-3 py-1 rounded text-white font-medium ${
                  currentPilotData.status === 'En piste' ? 'bg-green-600' : 'bg-yellow-600'
                }`}>
                  {currentPilotData.status}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Actions rapides */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
          {/* Nouveau tour */}
          <div className="lg:col-span-2 flex gap-2">
            <input
              type="text"
              placeholder="2:28.456"
              value={quickUpdate.tempsAuTour}
              onChange={(e) => setQuickUpdate(prev => ({ ...prev, tempsAuTour: e.target.value }))}
              className="flex-1 px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none text-white"
            />
            <button
              onClick={addNewLap}
              disabled={!currentPilot || !quickUpdate.tempsAuTour}
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 px-4 py-2 rounded font-medium transition-colors whitespace-nowrap"
            >
              ➕ Tour
            </button>
          </div>

          {/* Actions pit */}
          <button
            onClick={quickRefuel}
            disabled={!currentPilot}
            className="bg-orange-600 hover:bg-orange-700 disabled:bg-gray-600 px-4 py-2 rounded font-medium transition-colors flex items-center justify-center gap-1"
          >
            ⛽ Plein
          </button>

          <button
            onClick={quickTireChange}
            disabled={!currentPilot}
            className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 px-4 py-2 rounded font-medium transition-colors flex items-center justify-center gap-1"
          >
            🛞 Pneus
          </button>

          <button
            onClick={quickPitIn}
            disabled={!currentPilot}
            className="bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-600 px-4 py-2 rounded font-medium transition-colors flex items-center justify-center gap-1"
          >
            🏁 Pit In
          </button>

          <button
            onClick={quickPitOut}
            disabled={!currentPilot}
            className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 px-4 py-2 rounded font-medium transition-colors flex items-center justify-center gap-1"
          >
            🚀 Pit Out
          </button>
        </div>

        {/* Mises à jour manuelles */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Position"
              value={quickUpdate.position}
              onChange={(e) => setQuickUpdate(prev => ({ ...prev, position: e.target.value }))}
              className="flex-1 px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none text-white"
            />
            <button
              onClick={() => handleQuickUpdate('position', parseInt(quickUpdate.position))}
              disabled={!currentPilot || !quickUpdate.position}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 px-3 py-2 rounded font-medium transition-colors"
            >
              Pos
            </button>
          </div>

          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Carburant %"
              value={quickUpdate.carburant}
              onChange={(e) => setQuickUpdate(prev => ({ ...prev, carburant: e.target.value }))}
              className="flex-1 px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none text-white"
            />
            <button
              onClick={() => handleQuickUpdate('carburant', parseInt(quickUpdate.carburant))}
              disabled={!currentPilot || !quickUpdate.carburant}
              className="bg-orange-600 hover:bg-orange-700 disabled:bg-gray-600 px-3 py-2 rounded font-medium transition-colors"
            >
              ⛽
            </button>
          </div>

          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Usure %"
              value={quickUpdate.usurePneus}
              onChange={(e) => setQuickUpdate(prev => ({ ...prev, usurePneus: e.target.value }))}
              className="flex-1 px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none text-white"
            />
            <button
              onClick={() => handleQuickUpdate('usurePneus', parseInt(quickUpdate.usurePneus))}
              disabled={!currentPilot || !quickUpdate.usurePneus}
              className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 px-3 py-2 rounded font-medium transition-colors"
            >
              🛞
            </button>
          </div>

          <div className="flex gap-2">
            <select
              value=""
              onChange={(e) => e.target.value && handleQuickUpdate('status', e.target.value)}
              disabled={!currentPilot}
              className="flex-1 px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none text-white disabled:bg-gray-600"
            >
              <option value="">Changer statut</option>
              <option value="En piste">En piste</option>
              <option value="Aux stands">Aux stands</option>
              <option value="Sortie de piste">Sortie de piste</option>
              <option value="Accident">Accident</option>
            </select>
          </div>

          <div className="flex gap-2">
            <select
              value=""
              onChange={(e) => {
                if (e.target.value) {
                  // Pour la météo, on met à jour via les prévisions (logique différente)
                  console.log('Météo sélectionnée:', e.target.value)
                }
              }}
              disabled={!currentPilot}
              className="flex-1 px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none text-white disabled:bg-gray-600"
            >
              <option value="">Météo actuelle</option>
              <option value="Sec">☀️ Sec</option>
              <option value="Humide">🌫️ Humide</option>
              <option value="Pluie légère">🌦️ Pluie légère</option>
              <option value="Pluie forte">🌧️ Pluie forte</option>
              <option value="Variable">🌤️ Variable</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  )
}