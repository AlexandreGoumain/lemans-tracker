"use client";

import type { Forecast } from "@/store/raceStore";
import { useRaceStore } from "@/store/raceStore";
import { useState } from "react";

export default function ForecastTable() {
    const {
        currentRace,
        updateForecast,
        addForecast,
        removeForecast,
        saveForecasts,
    } = useRaceStore();

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editData, setEditData] = useState<Partial<Forecast>>({});

    if (!currentRace) return null;

    const roles = ["Qualification", "Relais", "Sprint", "Finale"];
    const actionsOptions = [
        "Ravitaillement",
        "Ravitaillement + Pneus",
        "Pneus seulement",
        "Aucune",
    ];
    const pneusOptions = ["Neufs", "Usés", "Intermédiaires", "Pluie"];
    const meteoOptions = [
        "Sec",
        "Humide",
        "Pluie légère",
        "Pluie forte",
        "Variable",
    ];
    const trainOptions = [
        "Train 1",
        "Train 2",
        "Train 3",
        "Train 4",
        "Train 5",
        "Train 6",
    ];

    const handleEdit = (forecast: Forecast) => {
        setEditingId(forecast.id);
        setEditData({ ...forecast });
    };

    const handleSave = async () => {
        if (!editingId || !editData) return;

        const updatedForecast = {
            ...editData,
            id: editingId,
        } as Forecast;

        updateForecast(updatedForecast);
        await saveForecasts();
        setEditingId(null);
        setEditData({});
    };

    const handleCancel = () => {
        setEditingId(null);
        setEditData({});
    };

    const handleDelete = async (id: string) => {
        removeForecast(id);
        await saveForecasts();
    };

    const handleAdd = async () => {
        const newOrder =
            Math.max(...currentRace.forecasts.map((f) => f.order), 0) + 1;
        const newForecast = {
            pilote: `Pilote ${newOrder}`,
            role: "Relais",
            stint: newOrder,
            actions: "Ravitaillement",
            pneus: "Neufs",
            trainPneus: "Train 1",
            meteo: "Sec",
            tempsConducte: 60,
            nbTours: 24,
            tempsCumule: 0,
            order: newOrder,
            changementPilote: "",
        };

        addForecast(newForecast);
        await saveForecasts();
    };

    const handleChange = (field: keyof Forecast, value: any) => {
        setEditData((prev) => ({ ...prev, [field]: value }));
    };

    const totalTime = currentRace.forecasts.reduce(
        (acc, f) => acc + f.tempsConducte,
        0
    );
    const totalLaps = currentRace.forecasts.reduce(
        (acc, f) => acc + f.nbTours,
        0
    );
    const uniquePilots = new Set(currentRace.forecasts.map((f) => f.pilote))
        .size;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-orange-400">
                    📋 Tableau des Prévisions
                </h2>
                <button
                    onClick={handleAdd}
                    className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded font-medium transition-colors flex items-center gap-2"
                >
                    ➕ Ajouter Stint
                </button>
            </div>

            <div className="bg-gray-800 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-700">
                            <tr>
                                <th className="px-4 py-3 text-left font-medium">
                                    Pilote
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Rôle
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Stint
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Actions Pit
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    État Pneus
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Train Pneus
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Météo
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Nb Tours
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Changement Pilote
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {currentRace.forecasts.map((forecast) => (
                                <tr
                                    key={forecast.id}
                                    className="hover:bg-gray-750"
                                >
                                    <td className="px-4 py-3">
                                        {editingId === forecast.id ? (
                                            <input
                                                type="text"
                                                value={editData.pilote || ""}
                                                onChange={(e) =>
                                                    handleChange(
                                                        "pilote",
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                            />
                                        ) : (
                                            <span className="text-white">
                                                {forecast.pilote}
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-4 py-3">
                                        {editingId === forecast.id ? (
                                            <select
                                                value={editData.role || ""}
                                                onChange={(e) =>
                                                    handleChange(
                                                        "role",
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                            >
                                                {roles.map((role) => (
                                                    <option
                                                        key={role}
                                                        value={role}
                                                    >
                                                        {role}
                                                    </option>
                                                ))}
                                            </select>
                                        ) : (
                                            <span className="text-white">
                                                {forecast.role}
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-4 py-3">
                                        {editingId === forecast.id ? (
                                            <input
                                                type="number"
                                                value={editData.stint || ""}
                                                onChange={(e) =>
                                                    handleChange(
                                                        "stint",
                                                        parseInt(e.target.value)
                                                    )
                                                }
                                                className="w-20 px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                            />
                                        ) : (
                                            <span className="text-white">
                                                {forecast.stint}
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-4 py-3">
                                        {editingId === forecast.id ? (
                                            <select
                                                value={editData.actions || ""}
                                                onChange={(e) =>
                                                    handleChange(
                                                        "actions",
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                            >
                                                {actionsOptions.map(
                                                    (action) => (
                                                        <option
                                                            key={action}
                                                            value={action}
                                                        >
                                                            {action}
                                                        </option>
                                                    )
                                                )}
                                            </select>
                                        ) : (
                                            <span className="text-white">
                                                {forecast.actions}
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-4 py-3">
                                        {editingId === forecast.id ? (
                                            <select
                                                value={editData.pneus || ""}
                                                onChange={(e) =>
                                                    handleChange(
                                                        "pneus",
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                            >
                                                {pneusOptions.map((pneu) => (
                                                    <option
                                                        key={pneu}
                                                        value={pneu}
                                                    >
                                                        {pneu}
                                                    </option>
                                                ))}
                                            </select>
                                        ) : (
                                            <span className="text-white">
                                                {forecast.pneus}
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-4 py-3">
                                        {editingId === forecast.id ? (
                                            <select
                                                value={
                                                    editData.trainPneus || ""
                                                }
                                                onChange={(e) =>
                                                    handleChange(
                                                        "trainPneus",
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                            >
                                                <option value="">
                                                    Sélectionner...
                                                </option>
                                                {trainOptions.map((train) => (
                                                    <option
                                                        key={train}
                                                        value={train}
                                                    >
                                                        {train}
                                                    </option>
                                                ))}
                                            </select>
                                        ) : (
                                            <span
                                                className={`inline-block px-2 py-1 rounded text-white text-xs font-medium ${
                                                    forecast.trainPneus
                                                        ? "bg-purple-600"
                                                        : "bg-gray-600"
                                                }`}
                                            >
                                                {forecast.trainPneus ? (
                                                    <>🛞 {forecast.trainPneus}</>
                                                ) : (
                                                    "🛞 Non assigné"
                                                )}
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-4 py-3">
                                        {editingId === forecast.id ? (
                                            <select
                                                value={editData.meteo || ""}
                                                onChange={(e) =>
                                                    handleChange(
                                                        "meteo",
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                            >
                                                <option value="">
                                                    Sélectionner...
                                                </option>
                                                {meteoOptions.map((meteo) => (
                                                    <option
                                                        key={meteo}
                                                        value={meteo}
                                                    >
                                                        {meteo}
                                                    </option>
                                                ))}
                                            </select>
                                        ) : (
                                            <span
                                                className={`inline-block px-2 py-1 rounded text-white text-xs font-medium ${
                                                    forecast.meteo === "Sec"
                                                        ? "bg-yellow-500"
                                                        : forecast.meteo ===
                                                          "Humide"
                                                        ? "bg-gray-500"
                                                        : forecast.meteo ===
                                                          "Pluie légère"
                                                        ? "bg-blue-500"
                                                        : forecast.meteo ===
                                                          "Pluie forte"
                                                        ? "bg-blue-700"
                                                        : forecast.meteo ===
                                                          "Variable"
                                                        ? "bg-purple-500"
                                                        : "bg-gray-600"
                                                }`}
                                            >
                                                {forecast.meteo ? (
                                                    <>
                                                        {forecast.meteo ===
                                                            "Sec" && "☀️"}
                                                        {forecast.meteo ===
                                                            "Humide" && "🌫️"}
                                                        {forecast.meteo ===
                                                            "Pluie légère" &&
                                                            "🌦️"}
                                                        {forecast.meteo ===
                                                            "Pluie forte" &&
                                                            "🌧️"}
                                                        {forecast.meteo ===
                                                            "Variable" &&
                                                            "🌤️"}{" "}
                                                        {forecast.meteo}
                                                    </>
                                                ) : (
                                                    "🌤️ Non définie"
                                                )}
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-4 py-3">
                                        {editingId === forecast.id ? (
                                            <input
                                                type="number"
                                                value={editData.nbTours || ""}
                                                onChange={(e) =>
                                                    handleChange(
                                                        "nbTours",
                                                        parseInt(e.target.value)
                                                    )
                                                }
                                                className="w-20 px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                            />
                                        ) : (
                                            <span className="text-green-400 font-bold text-lg">
                                                {forecast.nbTours} tours
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-4 py-3">
                                        {editingId === forecast.id ? (
                                            <input
                                                type="text"
                                                value={
                                                    editData.changementPilote ||
                                                    ""
                                                }
                                                onChange={(e) =>
                                                    handleChange(
                                                        "changementPilote",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Nom du prochain pilote..."
                                                className="w-full px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                            />
                                        ) : (
                                            <span
                                                className={`inline-block px-2 py-1 rounded text-white text-xs font-medium ${
                                                    forecast.changementPilote
                                                        ? "bg-blue-600"
                                                        : "bg-gray-600"
                                                }`}
                                            >
                                                {forecast.changementPilote ? (
                                                    <>
                                                        🔄{" "}
                                                        {
                                                            forecast.changementPilote
                                                        }
                                                    </>
                                                ) : (
                                                    "➡️ Aucun changement"
                                                )}
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-4 py-3">
                                        {editingId === forecast.id ? (
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={handleSave}
                                                    className="bg-green-600 hover:bg-green-700 px-2 py-1 rounded text-sm transition-colors"
                                                >
                                                    ✓
                                                </button>
                                                <button
                                                    onClick={handleCancel}
                                                    className="bg-red-600 hover:bg-red-700 px-2 py-1 rounded text-sm transition-colors"
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() =>
                                                        handleEdit(forecast)
                                                    }
                                                    className="bg-blue-600 hover:bg-blue-700 px-2 py-1 rounded text-sm transition-colors"
                                                >
                                                    ✏️
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        handleDelete(
                                                            forecast.id
                                                        )
                                                    }
                                                    className="bg-red-600 hover:bg-red-700 px-2 py-1 rounded text-sm transition-colors"
                                                >
                                                    🗑️
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Résumé */}
            <div className="bg-gray-800 rounded-lg p-6">
                <h3 className="text-lg font-bold text-orange-400 mb-4">
                    📊 Résumé Stratégie
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                    <div className="bg-gray-700 p-4 rounded">
                        <div className="text-2xl font-bold text-green-400">
                            {totalTime}
                        </div>
                        <div className="text-sm text-gray-300">
                            Minutes totales
                        </div>
                    </div>
                    <div className="bg-gray-700 p-4 rounded">
                        <div className="text-2xl font-bold text-blue-400">
                            {totalLaps}
                        </div>
                        <div className="text-sm text-gray-300">
                            Tours estimés
                        </div>
                    </div>
                    <div className="bg-gray-700 p-4 rounded">
                        <div className="text-2xl font-bold text-purple-400">
                            {uniquePilots}
                        </div>
                        <div className="text-sm text-gray-300">Pilotes</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
