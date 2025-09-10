"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import type { Forecast } from "@/store/raceStore";
import { useRaceStore } from "@/store/raceStore";
import {
    CheckIcon,
    PencilIcon,
    PlusIcon,
    TrashIcon,
    XMarkIcon,
} from "@heroicons/react/24/outline";
import { useState } from "react";

export default function ModernStrategyPlanner() {
    const {
        currentRace,
        updateForecast,
        addForecast,
        removeForecast,
        saveForecasts,
        addPilot,
    } = useRaceStore();

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editData, setEditData] = useState<Partial<Forecast>>({});
    const [showAddPilot, setShowAddPilot] = useState(false);
    const [newPilot, setNewPilot] = useState({ name: "", color: "#3b82f6" });

    if (!currentRace) return null;

    const activePilots = currentRace.pilots?.filter((p) => p.isActive) || [];

    // Trains disponibles selon WEC GT3
    const availableTrains = [
        { id: "dry-1", name: "Dry-1", type: "Slicks", color: "bg-amber-500" },
        { id: "dry-2", name: "Dry-2", type: "Slicks", color: "bg-amber-500" },
        { id: "dry-3", name: "Dry-3", type: "Slicks", color: "bg-amber-500" },
        { id: "dry-4", name: "Dry-4", type: "Slicks", color: "bg-amber-500" },
        { id: "wet-1", name: "Wet-1", type: "Rain", color: "bg-blue-500" },
        { id: "wet-2", name: "Wet-2", type: "Rain", color: "bg-blue-500" },
    ];

    // Calculer l'état des trains
    const trainsStatus = availableTrains.map((train) => {
        const usage = currentRace.forecasts.filter(
            (f) => f.trainPneus === train.name
        );
        const totalLaps = usage.reduce((sum, f) => sum + f.nbTours, 0);
        const maxLaps = train.type === "Slicks" ? 50 : 80;
        const percentage = Math.min((totalLaps / maxLaps) * 100, 100);

        return { ...train, totalLaps, percentage, usage: usage.length };
    });

    const handleEdit = (forecast: Forecast) => {
        setEditingId(forecast.id);
        setEditData({ ...forecast });
    };

    const handleSave = async () => {
        if (!editingId || !editData) return;
        updateForecast({ ...editData, id: editingId } as Forecast);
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
        const defaultPilot = activePilots[0]?.name || "Pilote 1";

        addForecast({
            pilote: defaultPilot,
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
        });
        await saveForecasts();
    };

    const handleChange = (
        field: keyof Forecast,
        value: string | number | boolean
    ) => {
        // Gérer la valeur "none" pour changementPilote
        if (field === "changementPilote" && value === "none") {
            value = "";
        }
        setEditData((prev) => ({ ...prev, [field]: value }));
    };

    const handleAddPilot = async () => {
        if (!newPilot.name.trim()) return;
        addPilot({
            raceId: currentRace.id,
            name: newPilot.name,
            color: newPilot.color,
            isActive: true,
        });
        setNewPilot({ name: "", color: "#3b82f6" });
        setShowAddPilot(false);
    };

    // Couleurs prédéfinies pour les pilotes
    const pilotColors = [
        "#3b82f6", // bleu
        "#ef4444", // rouge
        "#10b981", // vert
        "#f59e0b", // orange
        "#8b5cf6", // violet
        "#06b6d4", // cyan
        "#f97316", // orange foncé
        "#84cc16", // lime
    ];

    return (
        <div className="min-h-screen bg-background p-6">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-4xl font-bold tracking-tight">
                            Strategy Planner
                        </h1>
                        <p className="text-muted-foreground text-lg mt-2">
                            {currentRace.name} • {activePilots.length} pilotes
                            actifs
                        </p>
                    </div>
                    <Button onClick={handleAdd} size="lg" className="gap-2">
                        <PlusIcon className="w-5 h-5" />
                        Nouveau Stint
                    </Button>
                </div>

                {/* Pilots Section */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>Équipe</CardTitle>
                                <CardDescription>
                                    Gérez votre équipe de pilotes
                                </CardDescription>
                            </div>
                            <Button
                                variant="outline"
                                onClick={() => setShowAddPilot(true)}
                                className="gap-2"
                            >
                                <PlusIcon className="w-4 h-4" />
                                Ajouter Pilote
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {showAddPilot && (
                            <Card className="mb-6">
                                <CardContent className="pt-6">
                                    <div className="flex gap-4 items-end">
                                        <div className="flex-1">
                                            <label className="text-sm font-medium mb-2 block">
                                                Nom
                                            </label>
                                            <Input
                                                value={newPilot.name}
                                                onChange={(e) =>
                                                    setNewPilot({
                                                        ...newPilot,
                                                        name: e.target.value,
                                                    })
                                                }
                                                placeholder="Nom du pilote"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium mb-2 block">
                                                Couleur
                                            </label>
                                            <div className="flex gap-2">
                                                {pilotColors.map((color) => (
                                                    <button
                                                        key={color}
                                                        type="button"
                                                        onClick={() =>
                                                            setNewPilot({
                                                                ...newPilot,
                                                                color,
                                                            })
                                                        }
                                                        className={`w-8 h-8 rounded-full border-2 ${
                                                            newPilot.color ===
                                                            color
                                                                ? "border-white"
                                                                : "border-gray-400"
                                                        }`}
                                                        style={{
                                                            backgroundColor:
                                                                color,
                                                        }}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                        <Button
                                            onClick={handleAddPilot}
                                            size="icon"
                                        >
                                            <CheckIcon className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            onClick={() =>
                                                setShowAddPilot(false)
                                            }
                                            variant="outline"
                                            size="icon"
                                        >
                                            <XMarkIcon className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                            {activePilots.map((pilot) => (
                                <Card
                                    key={pilot.id}
                                    className="hover:shadow-md transition-shadow"
                                >
                                    <CardContent className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div
                                                className="w-4 h-4 rounded-full border border-gray-300"
                                                style={{
                                                    backgroundColor:
                                                        pilot.color ||
                                                        "#3b82f6",
                                                }}
                                            />
                                            <div className="font-medium">
                                                {pilot.name}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Tire Status */}
                <Card>
                    <CardHeader>
                        <CardTitle>État des Pneus</CardTitle>
                        <CardDescription>
                            Suivi de l&apos;usure des trains de pneus
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                            {trainsStatus.map((train) => (
                                <Card
                                    key={train.id}
                                    className="hover:shadow-md transition-shadow"
                                >
                                    <CardContent className="p-4">
                                        <div className="flex items-center justify-between mb-3">
                                            <span className="font-medium">
                                                {train.name}
                                            </span>
                                            <div
                                                className={`w-3 h-3 rounded-full ${train.color}`}
                                            ></div>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="flex justify-between text-sm text-muted-foreground">
                                                <span>
                                                    {train.totalLaps} tours
                                                </span>
                                                <span>
                                                    {Math.round(
                                                        train.percentage
                                                    )}
                                                    %
                                                </span>
                                            </div>
                                            <div className="w-full bg-secondary rounded-full h-2">
                                                <div
                                                    className={`h-2 rounded-full transition-all ${
                                                        train.percentage <= 40
                                                            ? "bg-green-500"
                                                            : train.percentage <=
                                                              80
                                                            ? "bg-yellow-500"
                                                            : "bg-red-500"
                                                    }`}
                                                    style={{
                                                        width: `${train.percentage}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Strategy Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Plan de Course</CardTitle>
                        <CardDescription>
                            Planification détaillée des stints
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Stint</TableHead>
                                    <TableHead>Pilote</TableHead>
                                    <TableHead>Train</TableHead>
                                    <TableHead>Tours</TableHead>
                                    <TableHead>Météo</TableHead>
                                    <TableHead>Changement</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {currentRace.forecasts
                                    .sort((a, b) => a.order - b.order)
                                    .map((forecast) => (
                                        <TableRow key={forecast.id}>
                                            {/* Stint */}
                                            <TableCell>
                                                <Badge
                                                    variant="default"
                                                    className="font-bold"
                                                >
                                                    {forecast.stint}
                                                </Badge>
                                            </TableCell>

                                            {/* Pilote */}
                                            <TableCell>
                                                {editingId === forecast.id ? (
                                                    <Select
                                                        value={
                                                            editData.pilote ||
                                                            ""
                                                        }
                                                        onValueChange={(
                                                            value
                                                        ) =>
                                                            handleChange(
                                                                "pilote",
                                                                value
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Sélectionner..." />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {activePilots.map(
                                                                (pilot) => (
                                                                    <SelectItem
                                                                        key={
                                                                            pilot.id
                                                                        }
                                                                        value={
                                                                            pilot.name
                                                                        }
                                                                    >
                                                                        <div className="flex items-center gap-2">
                                                                            <div
                                                                                className="w-3 h-3 rounded-full"
                                                                                style={{
                                                                                    backgroundColor:
                                                                                        pilot.color ||
                                                                                        "#3b82f6",
                                                                                }}
                                                                            />
                                                                            {
                                                                                pilot.name
                                                                            }
                                                                        </div>
                                                                    </SelectItem>
                                                                )
                                                            )}
                                                        </SelectContent>
                                                    </Select>
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        {(() => {
                                                            const pilot =
                                                                activePilots.find(
                                                                    (p) =>
                                                                        p.name ===
                                                                        forecast.pilote
                                                                );
                                                            return (
                                                                pilot && (
                                                                    <div
                                                                        className="w-3 h-3 rounded-full"
                                                                        style={{
                                                                            backgroundColor:
                                                                                pilot.color ||
                                                                                "#3b82f6",
                                                                        }}
                                                                    />
                                                                )
                                                            );
                                                        })()}
                                                        <div className="font-medium">
                                                            {forecast.pilote}
                                                        </div>
                                                    </div>
                                                )}
                                            </TableCell>

                                            {/* Train */}
                                            <TableCell>
                                                {editingId === forecast.id ? (
                                                    <Select
                                                        value={
                                                            editData.trainPneus ||
                                                            ""
                                                        }
                                                        onValueChange={(
                                                            value
                                                        ) =>
                                                            handleChange(
                                                                "trainPneus",
                                                                value
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Sélectionner..." />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {availableTrains.map(
                                                                (train) => {
                                                                    const status =
                                                                        trainsStatus.find(
                                                                            (
                                                                                t
                                                                            ) =>
                                                                                t.name ===
                                                                                train.name
                                                                        );
                                                                    return (
                                                                        <SelectItem
                                                                            key={
                                                                                train.id
                                                                            }
                                                                            value={
                                                                                train.name
                                                                            }
                                                                            disabled={
                                                                                status?.percentage >=
                                                                                100
                                                                            }
                                                                        >
                                                                            {
                                                                                train.name
                                                                            }{" "}
                                                                            (
                                                                            {Math.round(
                                                                                status?.percentage ||
                                                                                    0
                                                                            )}
                                                                            %)
                                                                        </SelectItem>
                                                                    );
                                                                }
                                                            )}
                                                        </SelectContent>
                                                    </Select>
                                                ) : (
                                                    <div>
                                                        {forecast.trainPneus ? (
                                                            <Badge variant="secondary">
                                                                {
                                                                    forecast.trainPneus
                                                                }
                                                            </Badge>
                                                        ) : (
                                                            <span className="text-destructive">
                                                                Non assigné
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                            </TableCell>

                                            {/* Tours */}
                                            <TableCell>
                                                {editingId === forecast.id ? (
                                                    <Input
                                                        type="number"
                                                        value={
                                                            editData.nbTours ||
                                                            ""
                                                        }
                                                        onChange={(e) =>
                                                            handleChange(
                                                                "nbTours",
                                                                parseInt(
                                                                    e.target
                                                                        .value
                                                                )
                                                            )
                                                        }
                                                        className="w-20"
                                                    />
                                                ) : (
                                                    <span className="text-green-600 font-bold text-lg">
                                                        {forecast.nbTours}
                                                    </span>
                                                )}
                                            </TableCell>

                                            {/* Météo */}
                                            <TableCell>
                                                {editingId === forecast.id ? (
                                                    <Select
                                                        value={
                                                            editData.meteo || ""
                                                        }
                                                        onValueChange={(
                                                            value
                                                        ) =>
                                                            handleChange(
                                                                "meteo",
                                                                value
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {[
                                                                "Sec",
                                                                "Humide",
                                                                "Pluie légère",
                                                                "Pluie forte",
                                                                "Variable",
                                                            ].map((meteo) => (
                                                                <SelectItem
                                                                    key={meteo}
                                                                    value={
                                                                        meteo
                                                                    }
                                                                >
                                                                    {meteo}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-2xl">
                                                            {forecast.meteo ===
                                                                "Sec" && "☀️"}
                                                            {forecast.meteo ===
                                                                "Humide" &&
                                                                "🌫️"}
                                                            {forecast.meteo ===
                                                                "Pluie légère" &&
                                                                "🌦️"}
                                                            {forecast.meteo ===
                                                                "Pluie forte" &&
                                                                "🌧️"}
                                                            {forecast.meteo ===
                                                                "Variable" &&
                                                                "🌤️"}
                                                        </span>
                                                        <span>
                                                            {forecast.meteo}
                                                        </span>
                                                    </div>
                                                )}
                                            </TableCell>

                                            {/* Changement */}
                                            <TableCell>
                                                {editingId === forecast.id ? (
                                                    <Select
                                                        value={
                                                            editData.changementPilote ||
                                                            "none"
                                                        }
                                                        onValueChange={(
                                                            value
                                                        ) =>
                                                            handleChange(
                                                                "changementPilote",
                                                                value
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Aucun" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="none">
                                                                Aucun
                                                            </SelectItem>
                                                            {activePilots.map(
                                                                (pilot) => (
                                                                    <SelectItem
                                                                        key={
                                                                            pilot.id
                                                                        }
                                                                        value={
                                                                            pilot.name
                                                                        }
                                                                    >
                                                                        {
                                                                            pilot.name
                                                                        }
                                                                    </SelectItem>
                                                                )
                                                            )}
                                                        </SelectContent>
                                                    </Select>
                                                ) : (
                                                    <div>
                                                        {forecast.changementPilote ? (
                                                            <Badge variant="outline">
                                                                →{" "}
                                                                {
                                                                    forecast.changementPilote
                                                                }
                                                            </Badge>
                                                        ) : (
                                                            <span className="text-muted-foreground">
                                                                Aucun
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                            </TableCell>

                                            {/* Actions */}
                                            <TableCell>
                                                {editingId === forecast.id ? (
                                                    <div className="flex gap-2">
                                                        <Button
                                                            onClick={handleSave}
                                                            size="icon"
                                                            className="h-8 w-8"
                                                        >
                                                            <CheckIcon className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                            onClick={
                                                                handleCancel
                                                            }
                                                            variant="outline"
                                                            size="icon"
                                                            className="h-8 w-8"
                                                        >
                                                            <XMarkIcon className="w-4 h-4" />
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    <div className="flex gap-2">
                                                        <Button
                                                            onClick={() =>
                                                                handleEdit(
                                                                    forecast
                                                                )
                                                            }
                                                            variant="outline"
                                                            size="icon"
                                                            className="h-8 w-8"
                                                        >
                                                            <PencilIcon className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                            onClick={() =>
                                                                handleDelete(
                                                                    forecast.id
                                                                )
                                                            }
                                                            variant="destructive"
                                                            size="icon"
                                                            className="h-8 w-8"
                                                        >
                                                            <TrashIcon className="w-4 h-4" />
                                                        </Button>
                                                    </div>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                {/* Summary */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card>
                        <CardContent className="p-6">
                            <div className="text-3xl font-bold text-green-600 mb-2">
                                {currentRace.forecasts.reduce(
                                    (acc, f) => acc + f.tempsConducte,
                                    0
                                )}
                            </div>
                            <div className="text-muted-foreground">
                                Minutes totales
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6">
                            <div className="text-3xl font-bold text-blue-600 mb-2">
                                {currentRace.forecasts.reduce(
                                    (acc, f) => acc + f.nbTours,
                                    0
                                )}
                            </div>
                            <div className="text-muted-foreground">
                                Tours prévus
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6">
                            <div className="text-3xl font-bold text-orange-600 mb-2">
                                {currentRace.forecasts.length}
                            </div>
                            <div className="text-muted-foreground">
                                Stints planifiés
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
