"use client";

import { useState, useEffect } from "react";
import { useRaceStore } from "@/store/raceStore";

interface TireSet {
    id: string;
    trainNumber: string;
    typePneus: "Dry" | "Wet" | "Intermediate";
    compound: "Soft" | "Medium" | "Hard";
    status: "Neuf" | "Utilisé" | "Usé" | "Hors service";
    nbToursTotal: number;
    utiliseStints: string;
    notes: string;
}

export default function TireManagementAdvanced() {
    const { currentRace } = useRaceStore();
    
    const [tireSets, setTireSets] = useState<TireSet[]>([]);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newTireSet, setNewTireSet] = useState<Partial<TireSet>>({
        typePneus: "Dry",
        compound: "Medium",
        status: "Neuf",
        nbToursTotal: 0,
        notes: ""
    });

    if (!currentRace) return null;

    // Calculer l'utilisation basée sur les forecasts
    const calculateTireUsage = () => {
        return tireSets.map(tire => {
            const forecastsUsingTire = currentRace.forecasts.filter(f => f.trainPneus === tire.trainNumber);
            const totalLaps = forecastsUsingTire.reduce((sum, f) => sum + f.nbTours, 0);
            
            let calculatedStatus: typeof tire.status = "Neuf";
            if (totalLaps > 0 && totalLaps <= 25) calculatedStatus = "Utilisé";
            else if (totalLaps > 25 && totalLaps <= 50) calculatedStatus = "Usé";
            else if (totalLaps > 50) calculatedStatus = "Hors service";

            return {
                ...tire,
                nbToursTotal: totalLaps,
                utiliseStints: forecastsUsingTire.map(f => `#${f.stint}`).join(", "),
                status: calculatedStatus
            };
        });
    };

    // Initialiser avec des trains par défaut si vide
    useEffect(() => {
        if (tireSets.length === 0) {
            const defaultSets: TireSet[] = [
                // 4 trains Dry (réglementaire WEC GT3)
                { id: "1", trainNumber: "Dry-1", typePneus: "Dry", compound: "Medium", status: "Neuf", nbToursTotal: 0, utiliseStints: "", notes: "" },
                { id: "2", trainNumber: "Dry-2", typePneus: "Dry", compound: "Medium", status: "Neuf", nbToursTotal: 0, utiliseStints: "", notes: "" },
                { id: "3", trainNumber: "Dry-3", typePneus: "Dry", compound: "Medium", status: "Neuf", nbToursTotal: 0, utiliseStints: "", notes: "" },
                { id: "4", trainNumber: "Dry-4", typePneus: "Dry", compound: "Medium", status: "Neuf", nbToursTotal: 0, utiliseStints: "", notes: "" },
                // 2 trains Wet
                { id: "5", trainNumber: "Wet-1", typePneus: "Wet", compound: "Medium", status: "Neuf", nbToursTotal: 0, utiliseStints: "", notes: "" },
                { id: "6", trainNumber: "Wet-2", typePneus: "Wet", compound: "Medium", status: "Neuf", nbToursTotal: 0, utiliseStints: "", notes: "" },
            ];
            setTireSets(defaultSets);
        }
    }, []);

    const calculatedTires = calculateTireUsage();

    const handleAdd = () => {
        const nextNumber = tireSets.filter(t => t.typePneus === newTireSet.typePneus).length + 1;
        const trainNumber = `${newTireSet.typePneus}-${nextNumber}`;
        
        const tireSet: TireSet = {
            id: Date.now().toString(),
            trainNumber,
            typePneus: newTireSet.typePneus || "Dry",
            compound: newTireSet.compound || "Medium",
            status: "Neuf",
            nbToursTotal: 0,
            utiliseStints: "",
            notes: newTireSet.notes || ""
        };
        
        setTireSets([...tireSets, tireSet]);
        setShowAddForm(false);
        setNewTireSet({ typePneus: "Dry", compound: "Medium", status: "Neuf", nbToursTotal: 0, notes: "" });
    };

    const handleDelete = (id: string) => {
        setTireSets(tireSets.filter(t => t.id !== id));
    };

    const handleEdit = (tire: TireSet) => {
        setEditingId(tire.id);
    };

    const handleSave = (id: string, updates: Partial<TireSet>) => {
        setTireSets(tireSets.map(t => t.id === id ? { ...t, ...updates } : t));
        setEditingId(null);
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case "Dry": return "☀️";
            case "Wet": return "🌧️";
            case "Intermediate": return "🌦️";
            default: return "🛞";
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case "Neuf": return "bg-green-500";
            case "Utilisé": return "bg-yellow-500";
            case "Usé": return "bg-orange-500";
            case "Hors service": return "bg-red-500";
            default: return "bg-gray-500";
        }
    };

    const getCompoundColor = (compound: string) => {
        switch (compound) {
            case "Soft": return "text-red-400";
            case "Medium": return "text-yellow-400";
            case "Hard": return "text-white";
            default: return "text-gray-400";
        }
    };

    // Statistiques
    const dryTires = calculatedTires.filter(t => t.typePneus === "Dry");
    const wetTires = calculatedTires.filter(t => t.typePneus === "Wet");
    const intermediateTires = calculatedTires.filter(t => t.typePneus === "Intermediate");
    
    const availableDry = dryTires.filter(t => t.status === "Neuf" || t.status === "Utilisé").length;
    const availableWet = wetTires.filter(t => t.status === "Neuf" || t.status === "Utilisé").length;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-orange-400">
                    🛞 Gestion Avancée des Pneus WEC GT3
                </h2>
                <button
                    onClick={() => setShowAddForm(true)}
                    className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded font-medium transition-colors flex items-center gap-2"
                >
                    ➕ Ajouter Train
                </button>
            </div>

            {/* Statistiques rapides */}
            <div className="bg-gray-800 rounded-lg p-6">
                <h3 className="text-lg font-bold text-orange-400 mb-4">📊 Inventaire</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
                    <div className="bg-gray-700 p-4 rounded">
                        <div className="text-2xl font-bold text-yellow-400">{availableDry}/{dryTires.length}</div>
                        <div className="text-sm text-gray-300">☀️ Pneus Dry disponibles</div>
                    </div>
                    <div className="bg-gray-700 p-4 rounded">
                        <div className="text-2xl font-bold text-blue-400">{availableWet}/{wetTires.length}</div>
                        <div className="text-sm text-gray-300">🌧️ Pneus Wet disponibles</div>
                    </div>
                    <div className="bg-gray-700 p-4 rounded">
                        <div className="text-2xl font-bold text-purple-400">{intermediateTires.length}</div>
                        <div className="text-sm text-gray-300">🌦️ Pneus Intermediate</div>
                    </div>
                    <div className="bg-gray-700 p-4 rounded">
                        <div className="text-2xl font-bold text-green-400">{calculatedTires.length}</div>
                        <div className="text-sm text-gray-300">Total trains</div>
                    </div>
                </div>
            </div>

            {/* Formulaire d'ajout */}
            {showAddForm && (
                <div className="bg-gray-800 rounded-lg p-6">
                    <h3 className="text-lg font-bold text-orange-400 mb-4">➕ Nouveau Train de Pneus</h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Type</label>
                            <select
                                value={newTireSet.typePneus}
                                onChange={(e) => setNewTireSet({ ...newTireSet, typePneus: e.target.value as any })}
                                className="w-full px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                            >
                                <option value="Dry">☀️ Dry (Slicks)</option>
                                <option value="Wet">🌧️ Wet (Rain)</option>
                                <option value="Intermediate">🌦️ Intermediate</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Composé</label>
                            <select
                                value={newTireSet.compound}
                                onChange={(e) => setNewTireSet({ ...newTireSet, compound: e.target.value as any })}
                                className="w-full px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                disabled={newTireSet.typePneus !== "Dry"}
                            >
                                <option value="Soft">🔴 Soft</option>
                                <option value="Medium">🟡 Medium</option>
                                <option value="Hard">⚪ Hard</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Notes</label>
                            <input
                                type="text"
                                value={newTireSet.notes}
                                onChange={(e) => setNewTireSet({ ...newTireSet, notes: e.target.value })}
                                placeholder="Notes optionnelles..."
                                className="w-full px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                            />
                        </div>
                        <div className="flex items-end gap-2">
                            <button
                                onClick={handleAdd}
                                className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded font-medium transition-colors"
                            >
                                ✓ Ajouter
                            </button>
                            <button
                                onClick={() => setShowAddForm(false)}
                                className="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded font-medium transition-colors"
                            >
                                ✕ Annuler
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Liste des trains par type */}
            {["Dry", "Wet", "Intermediate"].map(type => {
                const tiresOfType = calculatedTires.filter(t => t.typePneus === type);
                if (tiresOfType.length === 0) return null;

                return (
                    <div key={type} className="bg-gray-800 rounded-lg p-6">
                        <h3 className="text-lg font-bold text-orange-400 mb-4 flex items-center gap-2">
                            {getTypeIcon(type)} Pneus {type}
                            <span className="text-sm text-gray-400">({tiresOfType.length} trains)</span>
                        </h3>
                        
                        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                            {tiresOfType.map((tire) => (
                                <div
                                    key={tire.id}
                                    className={`p-4 rounded-lg border-2 transition-all ${
                                        tire.status === "Neuf" ? "border-green-500 bg-green-900/10" :
                                        tire.status === "Utilisé" ? "border-yellow-500 bg-yellow-900/10" :
                                        tire.status === "Usé" ? "border-orange-500 bg-orange-900/10" :
                                        "border-red-500 bg-red-900/10"
                                    }`}
                                >
                                    <div className="space-y-3">
                                        {/* Header */}
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h4 className="font-bold text-white text-lg flex items-center gap-2">
                                                    {getTypeIcon(tire.typePneus)} {tire.trainNumber}
                                                </h4>
                                                {tire.typePneus === "Dry" && (
                                                    <div className={`text-sm font-medium ${getCompoundColor(tire.compound)}`}>
                                                        Composé: {tire.compound}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex gap-1">
                                                <button
                                                    onClick={() => handleEdit(tire)}
                                                    className="bg-blue-600 hover:bg-blue-700 px-2 py-1 rounded text-xs transition-colors"
                                                >
                                                    ✏️
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(tire.id)}
                                                    className="bg-red-600 hover:bg-red-700 px-2 py-1 rounded text-xs transition-colors"
                                                >
                                                    🗑️
                                                </button>
                                            </div>
                                        </div>

                                        {/* Status et tours */}
                                        <div className="space-y-2">
                                            <div className="flex justify-between items-center">
                                                <span className={`px-2 py-1 rounded text-xs font-medium text-white ${getStatusColor(tire.status)}`}>
                                                    {tire.status}
                                                </span>
                                                <span className="text-white font-bold">
                                                    {tire.nbToursTotal} tours
                                                </span>
                                            </div>

                                            {/* Barre de progression */}
                                            <div className="w-full bg-gray-700 rounded-full h-2">
                                                <div 
                                                    className={`h-2 rounded-full transition-all ${
                                                        tire.nbToursTotal <= 15 ? "bg-green-500" :
                                                        tire.nbToursTotal <= 30 ? "bg-yellow-500" :
                                                        tire.nbToursTotal <= 50 ? "bg-orange-500" : "bg-red-500"
                                                    }`}
                                                    style={{ width: `${Math.min((tire.nbToursTotal / 60) * 100, 100)}%` }}
                                                />
                                            </div>
                                        </div>

                                        {/* Utilisation */}
                                        {tire.utiliseStints && (
                                            <div className="space-y-1">
                                                <div className="text-gray-300 text-sm font-medium">Utilisé dans:</div>
                                                <div className="text-green-400 text-sm font-mono">
                                                    {tire.utiliseStints}
                                                </div>
                                            </div>
                                        )}

                                        {/* Notes */}
                                        {tire.notes && (
                                            <div className="pt-2 border-t border-gray-600">
                                                <div className="text-gray-400 text-sm">
                                                    📝 {tire.notes}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            })}

            {/* Règlement WEC GT3 Info */}
            <div className="bg-blue-900/30 border border-blue-500 rounded-lg p-4">
                <h3 className="text-blue-400 font-bold mb-2">📋 Règlement WEC GT3</h3>
                <div className="text-blue-300 text-sm space-y-1">
                    <div>• Maximum 4 trains de pneus slicks (Dry) par course</div>
                    <div>• Pneus pluie (Wet) et intermédiaires illimités</div>
                    <div>• Composés disponibles: Soft (rouge), Medium (jaune), Hard (blanc)</div>
                    <div>• Durée de vie recommandée: ~50 tours pour les slicks</div>
                </div>
            </div>
        </div>
    );
}