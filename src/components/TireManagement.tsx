"use client";

import { useRaceStore } from "@/store/raceStore";
import { useState } from "react";

export default function TireManagement() {
    const { currentRace } = useRaceStore();
    const [showAddForm, setShowAddForm] = useState(false);
    const [newTire, setNewTire] = useState({
        trainNumber: "",
        typePneus: "Sec",
        notes: "",
    });

    if (!currentRace) return null;

    const handleAddTire = () => {
        // Logique pour ajouter un nouveau train
        setShowAddForm(false);
        setNewTire({ trainNumber: "", typePneus: "Sec", notes: "" });
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case "Neuf":
                return "bg-green-500";
            case "Utilisé":
                return "bg-yellow-500";
            case "Usé":
                return "bg-orange-500";
            case "Hors service":
                return "bg-red-500";
            default:
                return "bg-gray-500";
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case "Sec":
                return "☀️";
            case "Pluie":
                return "🌧️";
            case "Intermédiaires":
                return "🌦️";
            default:
                return "🛞";
        }
    };

    // Mock data pour l'exemple (sera remplacé par les vraies données)
    const mockTires = [
        {
            id: "1",
            trainNumber: "Train 1",
            typePneus: "Sec",
            status: "Neuf",
            nbToursTotal: 0,
            utiliseStints: "",
            notes: "Set de qualifications",
        },
        {
            id: "2",
            trainNumber: "Train 2",
            typePneus: "Sec",
            status: "Utilisé",
            nbToursTotal: 45,
            utiliseStints: "Stint 1, 2",
            notes: "Bon état",
        },
        {
            id: "3",
            trainNumber: "Train 3",
            typePneus: "Pluie",
            status: "Neuf",
            nbToursTotal: 0,
            utiliseStints: "",
            notes: "En cas de pluie",
        },
        {
            id: "4",
            trainNumber: "Train 4",
            typePneus: "Intermédiaires",
            status: "Neuf",
            nbToursTotal: 0,
            utiliseStints: "",
            notes: "Conditions mixtes",
        },
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-orange-400">
                    🛞 Gestion des Trains de Pneus
                </h2>
                <button
                    onClick={() => setShowAddForm(true)}
                    className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded font-medium transition-colors flex items-center gap-2"
                >
                    ➕ Ajouter Train
                </button>
            </div>

            {/* Formulaire d'ajout */}
            {showAddForm && (
                <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                    <h3 className="text-lg font-bold mb-4">
                        Nouveau Train de Pneus
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">
                                Numéro Train
                            </label>
                            <input
                                type="text"
                                value={newTire.trainNumber}
                                onChange={(e) =>
                                    setNewTire({
                                        ...newTire,
                                        trainNumber: e.target.value,
                                    })
                                }
                                className="w-full px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none text-white"
                                placeholder="Train 5"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">
                                Type de Pneus
                            </label>
                            <select
                                value={newTire.typePneus}
                                onChange={(e) =>
                                    setNewTire({
                                        ...newTire,
                                        typePneus: e.target.value,
                                    })
                                }
                                className="w-full px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none text-white"
                            >
                                <option value="Sec">☀️ Sec</option>
                                <option value="Pluie">🌧️ Pluie</option>
                                <option value="Intermédiaires">
                                    🌦️ Intermédiaires
                                </option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">
                                Notes
                            </label>
                            <input
                                type="text"
                                value={newTire.notes}
                                onChange={(e) =>
                                    setNewTire({
                                        ...newTire,
                                        notes: e.target.value,
                                    })
                                }
                                className="w-full px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none text-white"
                                placeholder="Notes optionnelles"
                            />
                        </div>
                        <div className="flex items-end gap-2">
                            <button
                                onClick={handleAddTire}
                                className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded font-medium transition-colors"
                            >
                                Ajouter
                            </button>
                            <button
                                onClick={() => setShowAddForm(false)}
                                className="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded font-medium transition-colors"
                            >
                                Annuler
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Tableau des trains */}
            <div className="bg-gray-800 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-700">
                            <tr>
                                <th className="px-4 py-3 text-left font-medium">
                                    Train
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Type
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    État
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Tours Total
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Utilisé dans
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Notes
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {mockTires.map((tire) => (
                                <tr key={tire.id} className="hover:bg-gray-750">
                                    <td className="px-4 py-3">
                                        <span className="text-white font-bold">
                                            {tire.trainNumber}
                                        </span>
                                    </td>

                                    <td className="px-4 py-3">
                                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-white text-sm font-medium bg-blue-600">
                                            {getTypeIcon(tire.typePneus)}{" "}
                                            {tire.typePneus}
                                        </span>
                                    </td>

                                    <td className="px-4 py-3">
                                        <span
                                            className={`inline-block px-2 py-1 rounded text-white text-sm font-medium ${getStatusColor(
                                                tire.status
                                            )}`}
                                        >
                                            {tire.status}
                                        </span>
                                    </td>

                                    <td className="px-4 py-3">
                                        <span className="text-white font-mono">
                                            {tire.nbToursTotal} tours
                                        </span>
                                    </td>

                                    <td className="px-4 py-3">
                                        <span className="text-gray-300 text-sm">
                                            {tire.utiliseStints ||
                                                "Non utilisé"}
                                        </span>
                                    </td>

                                    <td className="px-4 py-3">
                                        <span className="text-gray-300 text-sm">
                                            {tire.notes || "-"}
                                        </span>
                                    </td>

                                    <td className="px-4 py-3">
                                        <div className="flex gap-2">
                                            <button className="bg-blue-600 hover:bg-blue-700 px-2 py-1 rounded text-sm transition-colors">
                                                ✏️
                                            </button>
                                            <button className="bg-red-600 hover:bg-red-700 px-2 py-1 rounded text-sm transition-colors">
                                                🗑️
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Résumé des pneus */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-gray-800 rounded-lg p-4">
                    <h3 className="text-lg font-bold text-green-400 mb-2">
                        🆕 Neufs
                    </h3>
                    <div className="text-2xl font-bold text-white">
                        {mockTires.filter((t) => t.status === "Neuf").length}
                    </div>
                    <div className="text-sm text-gray-400">
                        trains disponibles
                    </div>
                </div>

                <div className="bg-gray-800 rounded-lg p-4">
                    <h3 className="text-lg font-bold text-yellow-400 mb-2">
                        🔄 Utilisés
                    </h3>
                    <div className="text-2xl font-bold text-white">
                        {mockTires.filter((t) => t.status === "Utilisé").length}
                    </div>
                    <div className="text-sm text-gray-400">
                        trains en service
                    </div>
                </div>

                <div className="bg-gray-800 rounded-lg p-4">
                    <h3 className="text-lg font-bold text-orange-400 mb-2">
                        ⚠️ Usés
                    </h3>
                    <div className="text-2xl font-bold text-white">
                        {mockTires.filter((t) => t.status === "Usé").length}
                    </div>
                    <div className="text-sm text-gray-400">trains fatigués</div>
                </div>

                <div className="bg-gray-800 rounded-lg p-4">
                    <h3 className="text-lg font-bold text-red-400 mb-2">
                        ❌ H.S.
                    </h3>
                    <div className="text-2xl font-bold text-white">
                        {
                            mockTires.filter((t) => t.status === "Hors service")
                                .length
                        }
                    </div>
                    <div className="text-sm text-gray-400">
                        trains inutilisables
                    </div>
                </div>
            </div>
        </div>
    );
}
