"use client";

import { useState } from "react";
import { useRaceStore } from "@/store/raceStore";
import type { Forecast } from "@/store/raceStore";
import PilotManagement from "./PilotManagement";

export default function StrategyPlanner() {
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

    // Options pour les formulaires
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

    // Trains de pneus disponibles selon le règlement WEC GT3
    const availableTrains = [
        // 4 trains Dry (réglementaire)
        { id: "dry-1", name: "Dry-1", type: "☀️ Slicks", compound: "Medium" },
        { id: "dry-2", name: "Dry-2", type: "☀️ Slicks", compound: "Medium" },
        { id: "dry-3", name: "Dry-3", type: "☀️ Slicks", compound: "Medium" },
        { id: "dry-4", name: "Dry-4", type: "☀️ Slicks", compound: "Medium" },
        // 2 trains Wet 
        { id: "wet-1", name: "Wet-1", type: "🌧️ Rain", compound: "Rain" },
        { id: "wet-2", name: "Wet-2", type: "🌧️ Rain", compound: "Rain" },
        // 2 trains Intermediate
        { id: "int-1", name: "Int-1", type: "🌦️ Intermediate", compound: "Inter" },
        { id: "int-2", name: "Int-2", type: "🌦️ Intermediate", compound: "Inter" },
    ];

    // Calculer l'état des trains basé sur les forecasts
    const trainsStatus = availableTrains.map(train => {
        const forecastsUsingTrain = currentRace.forecasts.filter(f => f.trainPneus === train.name);
        const totalLaps = forecastsUsingTrain.reduce((sum, f) => sum + f.nbTours, 0);
        
        let status: "Neuf" | "Utilisé" | "Usé" | "Hors service" = "Neuf";
        // Durée de vie différente selon le type de pneu
        const maxLaps = train.type.includes("Slicks") ? 50 : 80; // Slicks plus fragiles
        if (totalLaps > 0 && totalLaps <= maxLaps * 0.4) status = "Utilisé";
        else if (totalLaps > maxLaps * 0.4 && totalLaps <= maxLaps * 0.8) status = "Usé";
        else if (totalLaps > maxLaps * 0.8) status = "Hors service";

        return {
            ...train,
            totalLaps,
            usedIn: forecastsUsingTrain.map(f => f.stint),
            status
        };
    });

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
            trainPneus: "",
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

    const getTrainStatusColor = (status: string) => {
        switch (status) {
            case "Neuf": return "bg-green-500";
            case "Utilisé": return "bg-yellow-500";
            case "Usé": return "bg-orange-500";
            case "Hors service": return "bg-red-500";
            default: return "bg-gray-500";
        }
    };

    const totalTime = currentRace.forecasts.reduce(
        (acc, f) => acc + f.tempsConducte,
        0
    );
    const totalLaps = currentRace.forecasts.reduce(
        (acc, f) => acc + f.nbTours,
        0
    );

    const activePilots = currentRace.pilots?.filter(p => p.isActive) || [];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-orange-400">
                    🏁 Planificateur Stratégique
                </h2>
                <button
                    onClick={handleAdd}
                    className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded font-medium transition-colors flex items-center gap-2"
                >
                    ➕ Ajouter Stint
                </button>
            </div>

            {/* Gestion des pilotes */}
            <PilotManagement />

            {/* Vue des trains de pneus */}
            <div className="bg-gray-800 rounded-lg p-6">
                <h3 className="text-lg font-bold text-orange-400 mb-4">
                    🛞 État des Trains de Pneus
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {trainsStatus.map((train) => (
                        <div
                            key={train.id}
                            className={`p-3 rounded-lg border-2 transition-all ${
                                train.totalLaps === 0 
                                    ? "border-green-500 bg-green-900/20" 
                                    : train.totalLaps <= 30
                                    ? "border-yellow-500 bg-yellow-900/20"
                                    : train.totalLaps <= 60
                                    ? "border-orange-500 bg-orange-900/20"
                                    : "border-red-500 bg-red-900/20"
                            }`}
                        >
                            <div className="text-center">
                                <div className="font-bold text-white">
                                    {train.name}
                                </div>
                                <div className={`text-xs px-2 py-1 rounded mt-1 ${getTrainStatusColor(train.status)} text-white`}>
                                    {train.status}
                                </div>
                                <div className="text-sm text-gray-300 mt-1">
                                    {train.totalLaps} tours
                                </div>
                                {train.usedIn.length > 0 && (
                                    <div className="text-xs text-gray-400 mt-1">
                                        Stints: {train.usedIn.join(", ")}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Tableau des stints */}
            <div className="bg-gray-800 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-700">
                            <tr>
                                <th className="px-4 py-3 text-left font-medium">Stint</th>
                                <th className="px-4 py-3 text-left font-medium">Pilote</th>
                                <th className="px-4 py-3 text-left font-medium">Rôle</th>
                                <th className="px-4 py-3 text-left font-medium">Train Pneus</th>
                                <th className="px-4 py-3 text-left font-medium">Nb Tours</th>
                                <th className="px-4 py-3 text-left font-medium">Actions Pit</th>
                                <th className="px-4 py-3 text-left font-medium">Météo</th>
                                <th className="px-4 py-3 text-left font-medium">Changement</th>
                                <th className="px-4 py-3 text-left font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {currentRace.forecasts
                                .sort((a, b) => a.order - b.order)
                                .map((forecast) => {
                                    const trainStatus = trainsStatus.find(t => t.name === forecast.trainPneus);
                                    return (
                                        <tr key={forecast.id} className="hover:bg-gray-750">
                                            {/* Stint */}
                                            <td className="px-4 py-3">
                                                <span className="bg-blue-600 text-white px-2 py-1 rounded font-bold">
                                                    #{forecast.stint}
                                                </span>
                                            </td>

                                            {/* Pilote */}
                                            <td className="px-4 py-3">
                                                {editingId === forecast.id ? (
                                                    <select
                                                        value={editData.pilote || ""}
                                                        onChange={(e) =>
                                                            handleChange("pilote", e.target.value)
                                                        }
                                                        className="w-full px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                                    >
                                                        <option value="">Sélectionner pilote...</option>
                                                        {activePilots.map((pilot) => (
                                                            <option key={pilot.id} value={pilot.name}>
                                                                {pilot.name} {pilot.nickname ? `"${pilot.nickname}"` : ""} ({pilot.category})
                                                            </option>
                                                        ))}
                                                    </select>
                                                ) : (
                                                    <div>
                                                        <span className="text-white font-bold">
                                                            {forecast.pilote}
                                                        </span>
                                                        {(() => {
                                                            const pilot = activePilots.find(p => p.name === forecast.pilote);
                                                            return pilot ? (
                                                                <div className="text-xs text-gray-400">
                                                                    {pilot.nickname ? `"${pilot.nickname}"` : ""} {pilot.category}
                                                                </div>
                                                            ) : null;
                                                        })()}
                                                    </div>
                                                )}
                                            </td>

                                            {/* Rôle */}
                                            <td className="px-4 py-3">
                                                {editingId === forecast.id ? (
                                                    <select
                                                        value={editData.role || ""}
                                                        onChange={(e) =>
                                                            handleChange("role", e.target.value)
                                                        }
                                                        className="w-full px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                                    >
                                                        {roles.map((role) => (
                                                            <option key={role} value={role}>
                                                                {role}
                                                            </option>
                                                        ))}
                                                    </select>
                                                ) : (
                                                    <span className="text-gray-300">
                                                        {forecast.role}
                                                    </span>
                                                )}
                                            </td>

                                            {/* Train Pneus */}
                                            <td className="px-4 py-3">
                                                {editingId === forecast.id ? (
                                                    <select
                                                        value={editData.trainPneus || ""}
                                                        onChange={(e) =>
                                                            handleChange("trainPneus", e.target.value)
                                                        }
                                                        className="w-full px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                                    >
                                                        <option value="">Sélectionner...</option>
                                                        {availableTrains.map((train) => {
                                                            const status = trainsStatus.find(t => t.name === train.name);
                                                            return (
                                                                <option
                                                                    key={train.id}
                                                                    value={train.name}
                                                                    disabled={status?.status === "Hors service"}
                                                                >
                                                                    {train.name} ({status?.status} - {status?.totalLaps} tours)
                                                                </option>
                                                            );
                                                        })}
                                                    </select>
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        {forecast.trainPneus ? (
                                                            <>
                                                                <span className={`inline-block px-2 py-1 rounded text-white text-xs font-medium ${
                                                                    trainStatus ? getTrainStatusColor(trainStatus.status) : "bg-gray-600"
                                                                }`}>
                                                                    🛞 {forecast.trainPneus}
                                                                </span>
                                                                {trainStatus && (
                                                                    <span className="text-xs text-gray-400">
                                                                        ({trainStatus.totalLaps} tours)
                                                                    </span>
                                                                )}
                                                            </>
                                                        ) : (
                                                            <span className="text-red-400 text-sm">
                                                                ⚠️ Aucun train assigné
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                            </td>

                                            {/* Nb Tours */}
                                            <td className="px-4 py-3">
                                                {editingId === forecast.id ? (
                                                    <input
                                                        type="number"
                                                        value={editData.nbTours || ""}
                                                        onChange={(e) =>
                                                            handleChange("nbTours", parseInt(e.target.value))
                                                        }
                                                        className="w-20 px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                                    />
                                                ) : (
                                                    <span className="text-green-400 font-bold text-lg">
                                                        {forecast.nbTours}
                                                    </span>
                                                )}
                                            </td>

                                            {/* Actions Pit */}
                                            <td className="px-4 py-3">
                                                {editingId === forecast.id ? (
                                                    <select
                                                        value={editData.actions || ""}
                                                        onChange={(e) =>
                                                            handleChange("actions", e.target.value)
                                                        }
                                                        className="w-full px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                                    >
                                                        {actionsOptions.map((action) => (
                                                            <option key={action} value={action}>
                                                                {action}
                                                            </option>
                                                        ))}
                                                    </select>
                                                ) : (
                                                    <span className="text-gray-300 text-sm">
                                                        {forecast.actions}
                                                    </span>
                                                )}
                                            </td>

                                            {/* Météo */}
                                            <td className="px-4 py-3">
                                                {editingId === forecast.id ? (
                                                    <select
                                                        value={editData.meteo || ""}
                                                        onChange={(e) =>
                                                            handleChange("meteo", e.target.value)
                                                        }
                                                        className="w-full px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                                    >
                                                        <option value="">Sélectionner...</option>
                                                        {meteoOptions.map((meteo) => (
                                                            <option key={meteo} value={meteo}>
                                                                {meteo}
                                                            </option>
                                                        ))}
                                                    </select>
                                                ) : (
                                                    <span className={`inline-block px-2 py-1 rounded text-white text-xs font-medium ${
                                                        forecast.meteo === "Sec" ? "bg-yellow-500" :
                                                        forecast.meteo === "Humide" ? "bg-gray-500" :
                                                        forecast.meteo === "Pluie légère" ? "bg-blue-500" :
                                                        forecast.meteo === "Pluie forte" ? "bg-blue-700" :
                                                        forecast.meteo === "Variable" ? "bg-purple-500" : "bg-gray-600"
                                                    }`}>
                                                        {forecast.meteo === "Sec" && "☀️"}
                                                        {forecast.meteo === "Humide" && "🌫️"}
                                                        {forecast.meteo === "Pluie légère" && "🌦️"}
                                                        {forecast.meteo === "Pluie forte" && "🌧️"}
                                                        {forecast.meteo === "Variable" && "🌤️"}
                                                        {forecast.meteo || "Non définie"}
                                                    </span>
                                                )}
                                            </td>

                                            {/* Changement Pilote */}
                                            <td className="px-4 py-3">
                                                {editingId === forecast.id ? (
                                                    <select
                                                        value={editData.changementPilote || ""}
                                                        onChange={(e) =>
                                                            handleChange("changementPilote", e.target.value)
                                                        }
                                                        className="w-full px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                                    >
                                                        <option value="">Aucun changement</option>
                                                        {activePilots.map((pilot) => (
                                                            <option key={pilot.id} value={pilot.name}>
                                                                {pilot.name} {pilot.nickname ? `"${pilot.nickname}"` : ""} ({pilot.category})
                                                            </option>
                                                        ))}
                                                    </select>
                                                ) : (
                                                    <span className={`inline-block px-2 py-1 rounded text-white text-xs font-medium ${
                                                        forecast.changementPilote ? "bg-blue-600" : "bg-gray-600"
                                                    }`}>
                                                        {forecast.changementPilote ? (
                                                            <>🔄 {forecast.changementPilote}</>
                                                        ) : (
                                                            "➡️ Aucun changement"
                                                        )}
                                                    </span>
                                                )}
                                            </td>

                                            {/* Actions */}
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
                                                            onClick={() => handleEdit(forecast)}
                                                            className="bg-blue-600 hover:bg-blue-700 px-2 py-1 rounded text-sm transition-colors"
                                                        >
                                                            ✏️
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(forecast.id)}
                                                            className="bg-red-600 hover:bg-red-700 px-2 py-1 rounded text-sm transition-colors"
                                                        >
                                                            🗑️
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Résumé */}
            <div className="bg-gray-800 rounded-lg p-6">
                <h3 className="text-lg font-bold text-orange-400 mb-4">
                    📊 Résumé Stratégie
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
                    <div className="bg-gray-700 p-4 rounded">
                        <div className="text-2xl font-bold text-green-400">{totalTime}</div>
                        <div className="text-sm text-gray-300">Minutes totales</div>
                    </div>
                    <div className="bg-gray-700 p-4 rounded">
                        <div className="text-2xl font-bold text-blue-400">{totalLaps}</div>
                        <div className="text-sm text-gray-300">Tours estimés</div>
                    </div>
                    <div className="bg-gray-700 p-4 rounded">
                        <div className="text-2xl font-bold text-purple-400">
                            {currentRace.forecasts.length}
                        </div>
                        <div className="text-sm text-gray-300">Stints plannifiés</div>
                    </div>
                    <div className="bg-gray-700 p-4 rounded">
                        <div className="text-2xl font-bold text-orange-400">
                            {trainsStatus.filter(t => t.totalLaps > 0).length}/6
                        </div>
                        <div className="text-sm text-gray-300">Trains utilisés</div>
                    </div>
                </div>
            </div>
        </div>
    );
}