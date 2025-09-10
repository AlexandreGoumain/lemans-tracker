"use client";

import type { LiveData } from "@/store/raceStore";
import { useRaceStore } from "@/store/raceStore";
import { useState } from "react";

export default function LiveTable() {
    const {
        currentRace,
        updateLiveData,
        addLiveData,
        removeLiveData,
        saveLiveData,
    } = useRaceStore();

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editData, setEditData] = useState<Partial<LiveData>>({});

    if (!currentRace) return null;

    // Options pour les actions de fin de stint
    const actionOptions = [
        "En piste",
        "Ravitaillement",
        "Changement pneus",
        "Changement pilote",
        "Réparation",
        "Abandon",
    ];

    // Récupérer les pilotes depuis la stratégie
    const availablePilots =
        currentRace.pilots?.filter((p) => p.isActive).map((p) => p.name) || [];

    const handleEdit = (data: LiveData) => {
        setEditingId(data.id);
        setEditData({ ...data });
    };

    const handleSave = async () => {
        if (!editingId || !editData) return;

        const updatedData = {
            ...editData,
            id: editingId,
            updatedAt: new Date().toISOString(),
        } as LiveData;

        updateLiveData(updatedData);
        await saveLiveData();
        setEditingId(null);
        setEditData({});
    };

    const handleCancel = () => {
        setEditingId(null);
        setEditData({});
    };

    const handleDelete = async (id: string) => {
        removeLiveData(id);
        await saveLiveData();
    };

    const handleAdd = async () => {
        const newData = {
            pilote:
                availablePilots[0] ||
                `Pilote ${currentRace.liveData.length + 1}`,
            position: 1,
            tour: 0,
            toursAvecTrain: 0,
            tempsPiste: "0:00",
            trainActuel: "",
            etatPneus: 100,
            carburant: 100,
            status: "En piste",
        };

        addLiveData(newData);
        await saveLiveData();
    };

    const handleChange = (field: keyof LiveData, value: any) => {
        setEditData((prev) => ({ ...prev, [field]: value }));
    };

    const getActionColor = (action: string) => {
        switch (action) {
            case "En piste":
                return "bg-green-500";
            case "Ravitaillement":
                return "bg-blue-500";
            case "Changement pneus":
                return "bg-purple-500";
            case "Changement pilote":
                return "bg-yellow-500";
            case "Réparation":
                return "bg-orange-500";
            case "Abandon":
                return "bg-red-500";
            default:
                return "bg-gray-500";
        }
    };

    const getTireConditionColor = (percentage: number) => {
        if (percentage >= 80) return "bg-green-500";
        if (percentage >= 60) return "bg-yellow-500";
        if (percentage >= 40) return "bg-orange-500";
        return "bg-red-500";
    };

    // Alertes
    const highLapsPilots = currentRace.liveData.filter(
        (d) => d.toursAvecTrain > 30
    );
    const wornTiresPilots = currentRace.liveData.filter(
        (d) => d.etatPneus < 30
    );
    const problemPilots = currentRace.liveData.filter(
        (d) => d.status === "Abandon" || d.status === "Réparation"
    );

    const pilotsOnTrack = currentRace.liveData.filter(
        (d) => d.status === "En piste"
    ).length;
    const bestPosition = Math.min(
        ...currentRace.liveData.map((d) => d.position)
    );
    const totalLaps = currentRace.liveData.reduce((acc, d) => acc + d.tour, 0);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <h2 className="text-2xl font-bold text-orange-400">
                        🏎️ Suivi Temps Réel
                    </h2>
                    {currentRace.isActive && (
                        <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium animate-pulse">
                            COURSE EN COURS
                        </span>
                    )}
                </div>
                <button
                    onClick={handleAdd}
                    className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded font-medium transition-colors flex items-center gap-2"
                >
                    ➕ Ajouter Pilote
                </button>
            </div>

            {/* Alertes */}
            {(highLapsPilots.length > 0 ||
                wornTiresPilots.length > 0 ||
                problemPilots.length > 0) && (
                <div className="bg-red-900/50 border border-red-500 rounded-lg p-4">
                    <h3 className="text-lg font-bold text-red-400 mb-2 flex items-center gap-2">
                        🚨 Alertes
                    </h3>
                    <div className="space-y-1 text-sm">
                        {highLapsPilots.length > 0 && (
                            <div className="text-red-300">
                                🛞 Beaucoup de tours sur train:{" "}
                                {highLapsPilots.map((p) => p.pilote).join(", ")}
                            </div>
                        )}
                        {wornTiresPilots.length > 0 && (
                            <div className="text-red-300">
                                🔴 Pneus usés (&lt; 30%):{" "}
                                {wornTiresPilots
                                    .map((p) => p.pilote)
                                    .join(", ")}
                            </div>
                        )}
                        {problemPilots.length > 0 && (
                            <div className="text-red-300">
                                ⚠️ Problèmes:{" "}
                                {problemPilots.map((p) => p.pilote).join(", ")}
                            </div>
                        )}
                    </div>
                </div>
            )}

            <div className="bg-gray-800 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-700">
                            <tr>
                                <th className="px-4 py-3 text-left font-medium">
                                    Pilote
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Position
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Tour Total
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Tours avec Train
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Train Actuel
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    État Pneus
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Temps Piste
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Action fin de stint
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {currentRace.liveData.map((data) => (
                                <tr key={data.id} className="hover:bg-gray-750">
                                    <td className="px-4 py-3">
                                        {editingId === data.id ? (
                                            <select
                                                value={editData.pilote || ""}
                                                onChange={(e) =>
                                                    handleChange(
                                                        "pilote",
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                            >
                                                <option value="">
                                                    Sélectionner pilote...
                                                </option>
                                                {availablePilots.map(
                                                    (pilot) => (
                                                        <option
                                                            key={pilot}
                                                            value={pilot}
                                                        >
                                                            {pilot}
                                                        </option>
                                                    )
                                                )}
                                            </select>
                                        ) : (
                                            <span className="text-white font-bold">
                                                {data.pilote}
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-4 py-3">
                                        {editingId === data.id ? (
                                            <input
                                                type="number"
                                                value={editData.position || ""}
                                                onChange={(e) =>
                                                    handleChange(
                                                        "position",
                                                        parseInt(e.target.value)
                                                    )
                                                }
                                                className="w-20 px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                            />
                                        ) : (
                                            <span
                                                className={`inline-block px-2 py-1 rounded text-white font-bold ${
                                                    data.position <= 3
                                                        ? "bg-green-500"
                                                        : data.position <= 10
                                                        ? "bg-yellow-500"
                                                        : "bg-gray-500"
                                                }`}
                                            >
                                                P{data.position}
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-4 py-3">
                                        {editingId === data.id ? (
                                            <input
                                                type="number"
                                                value={editData.tour || ""}
                                                onChange={(e) =>
                                                    handleChange(
                                                        "tour",
                                                        parseInt(e.target.value)
                                                    )
                                                }
                                                className="w-20 px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                            />
                                        ) : (
                                            <span className="text-white font-mono">
                                                {data.tour}
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-4 py-3">
                                        {editingId === data.id ? (
                                            <input
                                                type="number"
                                                value={
                                                    editData.toursAvecTrain ||
                                                    ""
                                                }
                                                onChange={(e) =>
                                                    handleChange(
                                                        "toursAvecTrain",
                                                        parseInt(e.target.value)
                                                    )
                                                }
                                                className="w-20 px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                                placeholder="0"
                                            />
                                        ) : (
                                            <span className="text-green-400 font-mono font-bold">
                                                {data.toursAvecTrain}
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-4 py-3">
                                        {editingId === data.id ? (
                                            <input
                                                type="text"
                                                value={
                                                    editData.tempsPiste || ""
                                                }
                                                onChange={(e) =>
                                                    handleChange(
                                                        "tempsPiste",
                                                        e.target.value
                                                    )
                                                }
                                                className="w-20 px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                                placeholder="45:23"
                                            />
                                        ) : (
                                            <span className="text-white font-mono">
                                                {data.tempsPiste}
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-4 py-3">
                                        {editingId === data.id ? (
                                            <input
                                                type="text"
                                                value={
                                                    editData.trainActuel || ""
                                                }
                                                onChange={(e) =>
                                                    handleChange(
                                                        "trainActuel",
                                                        e.target.value
                                                    )
                                                }
                                                className="w-24 px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                                placeholder="Train 1"
                                            />
                                        ) : (
                                            <span
                                                className={`inline-block px-2 py-1 rounded text-white text-xs font-medium ${
                                                    data.trainActuel
                                                        ? "bg-purple-600"
                                                        : "bg-gray-600"
                                                }`}
                                            >
                                                {data.trainActuel ? (
                                                    <>🛞 {data.trainActuel}</>
                                                ) : (
                                                    "🛞 Non assigné"
                                                )}
                                            </span>
                                        )}
                                    </td>

                                    {/* État Pneus */}
                                    <td className="px-4 py-3">
                                        {editingId === data.id ? (
                                            <input
                                                type="number"
                                                min="0"
                                                max="100"
                                                value={editData.etatPneus || ""}
                                                onChange={(e) =>
                                                    handleChange(
                                                        "etatPneus",
                                                        parseInt(e.target.value)
                                                    )
                                                }
                                                className="w-20 px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                            />
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                <div className="w-16 bg-gray-700 rounded-full h-3">
                                                    <div
                                                        className={`h-3 rounded-full transition-all ${getTireConditionColor(
                                                            data.etatPneus
                                                        )}`}
                                                        style={{
                                                            width: `${data.etatPneus}%`,
                                                        }}
                                                    />
                                                </div>
                                                <span className="text-white font-bold text-sm w-10">
                                                    {data.etatPneus}%
                                                </span>
                                            </div>
                                        )}
                                    </td>

                                    <td className="px-4 py-3">
                                        {editingId === data.id ? (
                                            <select
                                                value={editData.status || ""}
                                                onChange={(e) =>
                                                    handleChange(
                                                        "status",
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full px-2 py-1 bg-gray-700 rounded border border-gray-600 focus:border-orange-500 focus:outline-none"
                                            >
                                                {actionOptions.map((action) => (
                                                    <option
                                                        key={action}
                                                        value={action}
                                                    >
                                                        {action}
                                                    </option>
                                                ))}
                                            </select>
                                        ) : (
                                            <span
                                                className={`inline-block px-2 py-1 rounded text-white text-sm font-medium ${getActionColor(
                                                    data.status
                                                )}`}
                                            >
                                                {data.status}
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-4 py-3">
                                        {editingId === data.id ? (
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
                                                        handleEdit(data)
                                                    }
                                                    className="bg-blue-600 hover:bg-blue-700 px-2 py-1 rounded text-sm transition-colors"
                                                >
                                                    ✏️
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        handleDelete(data.id)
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

            {/* Statistiques */}
            <div className="bg-gray-800 rounded-lg p-6">
                <h3 className="text-lg font-bold text-orange-400 mb-4">
                    📊 Statistiques de Course
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                    <div className="bg-gray-700 p-4 rounded">
                        <div className="text-2xl font-bold text-green-400">
                            {pilotsOnTrack}
                        </div>
                        <div className="text-sm text-gray-300">
                            Pilotes en piste
                        </div>
                    </div>
                    <div className="bg-gray-700 p-4 rounded">
                        <div className="text-2xl font-bold text-blue-400">
                            P{bestPosition}
                        </div>
                        <div className="text-sm text-gray-300">
                            Meilleure position
                        </div>
                    </div>
                    <div className="bg-gray-700 p-4 rounded">
                        <div className="text-2xl font-bold text-purple-400">
                            {totalLaps}
                        </div>
                        <div className="text-sm text-gray-300">
                            Tours totaux
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
