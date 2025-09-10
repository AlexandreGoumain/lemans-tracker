"use client";

import ModernLiveTable from "@/components/ModernLiveTable";
import ModernStrategyPlanner from "@/components/ModernStrategyPlanner";
import ModernTireManagement from "@/components/ModernTireManagement";
import RaceTimer from "@/components/RaceTimer";
import { useRaceStore } from "@/store/raceStore";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function RacePage() {
    const params = useParams();
    const router = useRouter();
    const raceId = params.id as string;

    const { currentRace, fetchRace, updateRace, isLoading, error } =
        useRaceStore();

    const [currentTab, setCurrentTab] = useState<"forecast" | "live" | "tires">(
        "forecast"
    );

    useEffect(() => {
        if (raceId) {
            fetchRace(raceId);
        }
    }, [raceId, fetchRace]);

    const startRace = async () => {
        if (!currentRace) return;
        await updateRace(currentRace.id, {
            isActive: true,
            startTime: new Date().toISOString(),
        });
    };

    const stopRace = async () => {
        if (!currentRace) return;
        await updateRace(currentRace.id, {
            isActive: false,
        });
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center">
                <div className="text-white">Chargement de la course...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-red-500 text-xl mb-4">
                        Erreur: {error}
                    </div>
                    <button
                        onClick={() => router.push("/dashboard")}
                        className="bg-orange-500 hover:bg-orange-600 px-4 py-2 rounded"
                    >
                        Retour au Dashboard
                    </button>
                </div>
            </div>
        );
    }

    if (!currentRace) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center">
                <div className="text-center text-white">
                    <div className="text-xl mb-4">Course non trouvée</div>
                    <button
                        onClick={() => router.push("/dashboard")}
                        className="bg-orange-500 hover:bg-orange-600 px-4 py-2 rounded"
                    >
                        Retour au Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
            {/* Modern Header */}
            <div className="bg-black/20 backdrop-blur-xl border-b border-white/10 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-6">
                            <button
                                onClick={() => router.push("/dashboard")}
                                className="text-gray-400 hover:text-white transition-colors flex items-center gap-2"
                            >
                                ← Dashboard
                            </button>

                            <div>
                                <h1 className="text-2xl font-light text-white">
                                    {currentRace.name}
                                </h1>
                                <div className="flex items-center gap-4 text-sm text-gray-400">
                                    {currentRace.trackName && (
                                        <span>{currentRace.trackName}</span>
                                    )}
                                    {currentRace.teamName && (
                                        <span>Team {currentRace.teamName}</span>
                                    )}
                                    {currentRace.weather && (
                                        <span>{currentRace.weather}</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            {currentRace.startTime && (
                                <RaceTimer
                                    startTime={currentRace.startTime}
                                    isActive={currentRace.isActive}
                                />
                            )}

                            {!currentRace.isActive ? (
                                <button
                                    onClick={startRace}
                                    className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 
                           text-white px-6 py-2 rounded-xl font-medium transition-all duration-200 
                           transform hover:scale-105 shadow-lg"
                                >
                                    ▶️ Start Race
                                </button>
                            ) : (
                                <button
                                    onClick={stopRace}
                                    className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 
                           text-white px-6 py-2 rounded-xl font-medium transition-all duration-200 
                           transform hover:scale-105 shadow-lg"
                                >
                                    ⏹️ Stop Race
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Modern Tabs */}
                    <div className="flex gap-1 mt-6 bg-white/5 rounded-xl p-1">
                        <button
                            onClick={() => setCurrentTab("forecast")}
                            className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 flex-1 ${
                                currentTab === "forecast"
                                    ? "bg-white text-black shadow-lg"
                                    : "text-gray-400 hover:text-white hover:bg-white/10"
                            }`}
                        >
                            Strategy
                        </button>
                        <button
                            onClick={() => setCurrentTab("live")}
                            className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 flex-1 ${
                                currentTab === "live"
                                    ? "bg-white text-black shadow-lg"
                                    : "text-gray-400 hover:text-white hover:bg-white/10"
                            }`}
                        >
                            Live Timing
                        </button>
                        <button
                            onClick={() => setCurrentTab("tires")}
                            className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 flex-1 ${
                                currentTab === "tires"
                                    ? "bg-white text-black shadow-lg"
                                    : "text-gray-400 hover:text-white hover:bg-white/10"
                            }`}
                        >
                            Tire Management
                        </button>
                    </div>
                </div>
            </div>

            {/* Content */}
            <main
                className={
                    currentTab === "forecast" || currentTab === "live"
                        ? ""
                        : "max-w-7xl mx-auto px-6 py-8"
                }
            >
                {currentTab === "forecast" ? (
                    <ModernStrategyPlanner />
                ) : currentTab === "live" ? (
                    <ModernLiveTable />
                ) : (
                    <ModernTireManagement />
                )}
            </main>
        </div>
    );
}
