"use client";

import { useRaceStore } from "@/store/raceStore";

export default function TireOverview() {
    const { currentRace } = useRaceStore();

    if (!currentRace) return null;

    // Générer les trains de pneus disponibles (6 trains par défaut)
    const availableTrains = Array.from({ length: 6 }, (_, i) => ({
        id: `train-${i + 1}`,
        name: `Train ${i + 1}`,
        type: "Sec", // Par défaut
    }));

    // Calculer l'état détaillé des trains basé sur les forecasts
    const trainsDetails = availableTrains.map(train => {
        const forecastsUsingTrain = currentRace.forecasts.filter(f => f.trainPneus === train.name);
        const totalLaps = forecastsUsingTrain.reduce((sum, f) => sum + f.nbTours, 0);
        
        let status: "Neuf" | "Utilisé" | "Usé" | "Hors service" = "Neuf";
        let condition = "Excellent";
        let recommendedAction = "Disponible pour utilisation";
        
        if (totalLaps > 0 && totalLaps <= 20) {
            status = "Utilisé";
            condition = "Bon";
            recommendedAction = "Peut continuer";
        } else if (totalLaps > 20 && totalLaps <= 40) {
            status = "Utilisé";
            condition = "Correct";
            recommendedAction = "À surveiller";
        } else if (totalLaps > 40 && totalLaps <= 60) {
            status = "Usé";
            condition = "Dégradé";
            recommendedAction = "Remplacer bientôt";
        } else if (totalLaps > 60) {
            status = "Hors service";
            condition = "Critique";
            recommendedAction = "Ne plus utiliser";
        }

        return {
            ...train,
            totalLaps,
            usedInStints: forecastsUsingTrain.map(f => ({
                stint: f.stint,
                pilote: f.pilote,
                laps: f.nbTours
            })),
            status,
            condition,
            recommendedAction
        };
    });

    const getStatusColor = (status: string) => {
        switch (status) {
            case "Neuf": return "bg-green-500";
            case "Utilisé": return "bg-yellow-500";
            case "Usé": return "bg-orange-500";
            case "Hors service": return "bg-red-500";
            default: return "bg-gray-500";
        }
    };

    const getConditionColor = (condition: string) => {
        switch (condition) {
            case "Excellent": return "text-green-400";
            case "Bon": return "text-yellow-400";
            case "Correct": return "text-orange-400";
            case "Dégradé": return "text-red-400";
            case "Critique": return "text-red-600";
            default: return "text-gray-400";
        }
    };

    const trainsUsed = trainsDetails.filter(t => t.totalLaps > 0).length;
    const totalLapsAllTrains = trainsDetails.reduce((sum, t) => sum + t.totalLaps, 0);
    const averageLapsPerTrain = trainsUsed > 0 ? Math.round(totalLapsAllTrains / trainsUsed) : 0;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-orange-400">
                    🛞 Vue d&apos;Ensemble des Trains de Pneus
                </h2>
            </div>

            {/* Statistiques générales */}
            <div className="bg-gray-800 rounded-lg p-6">
                <h3 className="text-lg font-bold text-orange-400 mb-4">
                    📊 Statistiques Générales
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
                    <div className="bg-gray-700 p-4 rounded">
                        <div className="text-2xl font-bold text-green-400">{6 - trainsUsed}</div>
                        <div className="text-sm text-gray-300">Trains neufs</div>
                    </div>
                    <div className="bg-gray-700 p-4 rounded">
                        <div className="text-2xl font-bold text-yellow-400">{trainsUsed}</div>
                        <div className="text-sm text-gray-300">Trains utilisés</div>
                    </div>
                    <div className="bg-gray-700 p-4 rounded">
                        <div className="text-2xl font-bold text-blue-400">{totalLapsAllTrains}</div>
                        <div className="text-sm text-gray-300">Tours totaux</div>
                    </div>
                    <div className="bg-gray-700 p-4 rounded">
                        <div className="text-2xl font-bold text-purple-400">{averageLapsPerTrain}</div>
                        <div className="text-sm text-gray-300">Moy. tours/train</div>
                    </div>
                </div>
            </div>

            {/* Détail des trains */}
            <div className="bg-gray-800 rounded-lg p-6">
                <h3 className="text-lg font-bold text-orange-400 mb-4">
                    🔍 Détail par Train
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {trainsDetails.map((train) => (
                        <div
                            key={train.id}
                            className={`p-4 rounded-lg border-2 transition-all ${
                                train.totalLaps === 0 
                                    ? "border-green-500 bg-green-900/10" 
                                    : train.totalLaps <= 20
                                    ? "border-yellow-500 bg-yellow-900/10"
                                    : train.totalLaps <= 40
                                    ? "border-orange-500 bg-orange-900/10"
                                    : train.totalLaps <= 60
                                    ? "border-red-500 bg-red-900/10"
                                    : "border-red-700 bg-red-900/20"
                            }`}
                        >
                            <div className="space-y-3">
                                {/* Header */}
                                <div className="flex justify-between items-center">
                                    <h4 className="font-bold text-white text-lg">
                                        {train.name}
                                    </h4>
                                    <span className={`px-2 py-1 rounded text-xs font-medium text-white ${getStatusColor(train.status)}`}>
                                        {train.status}
                                    </span>
                                </div>

                                {/* Informations principales */}
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-gray-300 text-sm">Tours effectués:</span>
                                        <span className="text-white font-bold">{train.totalLaps}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-300 text-sm">Condition:</span>
                                        <span className={`font-bold ${getConditionColor(train.condition)}`}>
                                            {train.condition}
                                        </span>
                                    </div>
                                </div>

                                {/* Barre de progression */}
                                <div className="w-full bg-gray-700 rounded-full h-2">
                                    <div 
                                        className={`h-2 rounded-full transition-all ${
                                            train.totalLaps <= 20 ? "bg-green-500" :
                                            train.totalLaps <= 40 ? "bg-yellow-500" :
                                            train.totalLaps <= 60 ? "bg-orange-500" : "bg-red-500"
                                        }`}
                                        style={{ width: `${Math.min((train.totalLaps / 60) * 100, 100)}%` }}
                                    />
                                </div>

                                {/* Utilisation détaillée */}
                                {train.usedInStints.length > 0 && (
                                    <div className="space-y-2">
                                        <div className="text-gray-300 text-sm font-medium">Utilisé dans:</div>
                                        <div className="space-y-1">
                                            {train.usedInStints.map((usage, idx) => (
                                                <div key={idx} className="flex justify-between text-xs">
                                                    <span className="text-gray-400">
                                                        Stint #{usage.stint} ({usage.pilote})
                                                    </span>
                                                    <span className="text-green-400 font-bold">
                                                        {usage.laps} tours
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Recommandation */}
                                <div className="pt-2 border-t border-gray-600">
                                    <div className="text-xs text-gray-300">Recommandation:</div>
                                    <div className={`text-sm font-medium ${
                                        train.recommendedAction.includes("Disponible") ? "text-green-400" :
                                        train.recommendedAction.includes("continuer") || train.recommendedAction.includes("surveiller") ? "text-yellow-400" :
                                        "text-red-400"
                                    }`}>
                                        {train.recommendedAction}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Recommandations globales */}
            <div className="bg-gray-800 rounded-lg p-6">
                <h3 className="text-lg font-bold text-orange-400 mb-4">
                    💡 Recommandations Stratégiques
                </h3>
                <div className="space-y-3">
                    {trainsDetails.filter(t => t.totalLaps > 50).length > 0 && (
                        <div className="bg-red-900/30 border border-red-500 rounded p-3">
                            <div className="text-red-400 font-bold text-sm">⚠️ Attention:</div>
                            <div className="text-red-300 text-sm">
                                {trainsDetails.filter(t => t.totalLaps > 50).length} train(s) approche(nt) de la limite d&apos;usure (50+ tours)
                            </div>
                        </div>
                    )}
                    
                    {trainsUsed >= 4 && (
                        <div className="bg-yellow-900/30 border border-yellow-500 rounded p-3">
                            <div className="text-yellow-400 font-bold text-sm">⚡ Stratégie:</div>
                            <div className="text-yellow-300 text-sm">
                                Plus que {6 - trainsUsed} train(s) neuf(s) disponible(s). Planifiez soigneusement les prochains stints.
                            </div>
                        </div>
                    )}
                    
                    {trainsDetails.filter(t => t.totalLaps === 0).length >= 4 && (
                        <div className="bg-green-900/30 border border-green-500 rounded p-3">
                            <div className="text-green-400 font-bold text-sm">✅ Excellent:</div>
                            <div className="text-green-300 text-sm">
                                Vous avez encore {trainsDetails.filter(t => t.totalLaps === 0).length} trains neufs disponibles. 
                                Bonne gestion des ressources !
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}