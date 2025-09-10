"use client";

import { useRaceStore } from "@/store/raceStore";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Dashboard() {
    const router = useRouter();
    const { races, fetchRaces, createRace, deleteRace, isLoading } =
        useRaceStore();
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [newRace, setNewRace] = useState({
        name: "",
        trackName: "",
        weather: "",
        teamName: "",
    });

    useEffect(() => {
        fetchRaces();
    }, [fetchRaces]);

    const handleCreateRace = async (e: React.FormEvent) => {
        e.preventDefault();
        await createRace(newRace);
        setShowCreateForm(false);
        setNewRace({ name: "", trackName: "", weather: "", teamName: "" });
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("fr-FR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center">
                <div className="text-white">Chargement...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white">
            <div className="container mx-auto px-4 py-8">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold flex items-center gap-2">
                        🏁 Le Mans Ultimate Race Tracker
                    </h1>
                    <button
                        onClick={() => setShowCreateForm(true)}
                        className="bg-orange-500 hover:bg-orange-600 px-6 py-2 rounded-lg font-medium transition-colors"
                    >
                        Nouvelle Course
                    </button>
                </div>

                {showCreateForm && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-gray-800 p-6 rounded-lg w-full max-w-md mx-4">
                            <h2 className="text-xl font-bold mb-4">
                                Créer une nouvelle course
                            </h2>
                            <form
                                onSubmit={handleCreateRace}
                                className="space-y-4"
                            >
                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Nom de la course
                                    </label>
                                    <input
                                        type="text"
                                        value={newRace.name}
                                        onChange={(e) =>
                                            setNewRace({
                                                ...newRace,
                                                name: e.target.value,
                                            })
                                        }
                                        className="w-full px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Circuit
                                    </label>
                                    <input
                                        type="text"
                                        value={newRace.trackName}
                                        onChange={(e) =>
                                            setNewRace({
                                                ...newRace,
                                                trackName: e.target.value,
                                            })
                                        }
                                        className="w-full px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                        placeholder="Le Mans, Spa, Monza..."
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Équipe
                                    </label>
                                    <input
                                        type="text"
                                        value={newRace.teamName}
                                        onChange={(e) =>
                                            setNewRace({
                                                ...newRace,
                                                teamName: e.target.value,
                                            })
                                        }
                                        className="w-full px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                        placeholder="Nom de votre équipe"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Conditions météo
                                    </label>
                                    <select
                                        value={newRace.weather}
                                        onChange={(e) =>
                                            setNewRace({
                                                ...newRace,
                                                weather: e.target.value,
                                            })
                                        }
                                        className="w-full px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                    >
                                        <option value="">
                                            Sélectionner...
                                        </option>
                                        <option value="Ensoleillé">
                                            Ensoleillé
                                        </option>
                                        <option value="Nuageux">Nuageux</option>
                                        <option value="Pluvieux">
                                            Pluvieux
                                        </option>
                                        <option value="Variable">
                                            Variable
                                        </option>
                                    </select>
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="submit"
                                        className="flex-1 bg-green-600 hover:bg-green-700 py-2 rounded font-medium transition-colors"
                                    >
                                        Créer
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowCreateForm(false)}
                                        className="flex-1 bg-gray-600 hover:bg-gray-700 py-2 rounded font-medium transition-colors"
                                    >
                                        Annuler
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {races.map((race) => (
                        <div
                            key={race.id}
                            className="bg-gray-800 rounded-lg p-6 hover:bg-gray-750 transition-colors cursor-pointer"
                            onClick={() => router.push(`/race/${race.id}`)}
                        >
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-lg font-bold text-orange-400">
                                    {race.name}
                                </h3>
                                {race.isActive && (
                                    <span className="bg-green-500 text-white px-2 py-1 rounded text-xs font-medium">
                                        ACTIVE
                                    </span>
                                )}
                            </div>

                            <div className="space-y-2 text-sm text-gray-300">
                                {race.trackName && (
                                    <div className="flex items-center gap-2">
                                        <span>🏁</span>
                                        <span>{race.trackName}</span>
                                    </div>
                                )}
                                {race.teamName && (
                                    <div className="flex items-center gap-2">
                                        <span>👥</span>
                                        <span>{race.teamName}</span>
                                    </div>
                                )}
                                {race.weather && (
                                    <div className="flex items-center gap-2">
                                        <span>🌤️</span>
                                        <span>{race.weather}</span>
                                    </div>
                                )}
                                <div className="flex items-center gap-2">
                                    <span>📅</span>
                                    <span>{formatDate(race.createdAt)}</span>
                                </div>
                            </div>

                            <div className="mt-4 pt-4 border-t border-gray-700">
                                <div className="flex justify-between text-xs text-gray-400">
                                    <span>
                                        {race.forecasts.length} prévisions
                                    </span>
                                    <span>{race.liveData.length} pilotes</span>
                                </div>
                            </div>

                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    deleteRace(race.id);
                                }}
                                className="mt-4 w-full bg-red-600 hover:bg-red-700 py-2 rounded text-sm font-medium transition-colors"
                            >
                                Supprimer
                            </button>
                        </div>
                    ))}
                </div>

                {races.length === 0 && (
                    <div className="text-center py-12">
                        <div className="text-6xl mb-4">🏁</div>
                        <h2 className="text-xl font-bold mb-2">
                            Aucune course
                        </h2>
                        <p className="text-gray-400 mb-6">
                            Créez votre première course pour commencer le suivi
                        </p>
                        <button
                            onClick={() => setShowCreateForm(true)}
                            className="bg-orange-500 hover:bg-orange-600 px-6 py-3 rounded-lg font-medium transition-colors"
                        >
                            Créer une course
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
