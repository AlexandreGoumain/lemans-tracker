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
import type { LiveData } from "@/store/raceStore";
import { useRaceStore } from "@/store/raceStore";
import {
    CheckIcon,
    PencilIcon,
    PlusIcon,
    TrashIcon,
    XMarkIcon,
} from "@heroicons/react/24/outline";
import { useState } from "react";

export default function ModernLiveTable() {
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

    // Récupérer les pilotes depuis la stratégie
    const availablePilots = currentRace.pilots?.filter((p) => p.isActive) || [];

    // Trains disponibles selon WEC GT3 (même logic que dans la stratégie)
    const availableTrains = [
        { id: "dry-1", name: "Dry-1", type: "Slicks" },
        { id: "dry-2", name: "Dry-2", type: "Slicks" },
        { id: "dry-3", name: "Dry-3", type: "Slicks" },
        { id: "dry-4", name: "Dry-4", type: "Slicks" },
        { id: "wet-1", name: "Wet-1", type: "Rain" },
        { id: "wet-2", name: "Wet-2", type: "Rain" },
    ];

    // Options pour les actions de fin de stint
    const actionOptions = [
        "En piste",
        "Ravitaillement",
        "Changement pneus",
        "Changement pilote",
        "Réparation",
        "Abandon",
    ];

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
            pilote: availablePilots[0]?.name || "Pilote",
            position: 1,
            tour: 0,
            toursAvecTrain: 0,
            trainActuel: "",
            etatPneus: 100,
            carburant: 100,
            status: "En piste",
        };

        addLiveData(newData);
        await saveLiveData();
    };

    const handleChange = (field: keyof LiveData, value: string | number) => {
        const updatedData = { ...editData, [field]: value };

        // Si on change le train de pneus, on remet l'état à 100% et remet les tours avec train à 0
        if (field === "trainActuel") {
            updatedData.etatPneus = 100;
            updatedData.toursAvecTrain = 0;
        }

        setEditData(updatedData);
    };

    const getActionColor = (action: string) => {
        switch (action) {
            case "En piste":
                return "default";
            case "Ravitaillement":
                return "secondary";
            case "Changement pneus":
                return "outline";
            case "Changement pilote":
                return "default";
            case "Réparation":
                return "destructive";
            case "Abandon":
                return "destructive";
            default:
                return "secondary";
        }
    };

    const getPositionColor = (position: number) => {
        if (position <= 3) return "default";
        if (position <= 10) return "secondary";
        return "outline";
    };

    const getTireConditionColor = (percentage: number) => {
        if (percentage >= 80) return "bg-green-500";
        if (percentage >= 60) return "bg-yellow-500";
        if (percentage >= 40) return "bg-orange-500";
        return "bg-red-500";
    };

    // Alertes intelligentes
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
    const bestPosition =
        currentRace.liveData.length > 0
            ? Math.min(...currentRace.liveData.map((d) => d.position))
            : 0;
    const totalLaps = currentRace.liveData.reduce((acc, d) => acc + d.tour, 0);

    return (
        <div className="min-h-screen bg-background p-6">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-4xl font-bold tracking-tight">
                            Live Timing
                        </h1>
                        <p className="text-muted-foreground text-lg mt-2">
                            Suivi temps réel • {pilotsOnTrack} pilote(s) en
                            piste
                        </p>
                    </div>
                    <div className="flex items-center gap-4">
                        {currentRace.isActive && (
                            <Badge
                                variant="default"
                                className="bg-green-500 animate-pulse"
                            >
                                <PlayIcon className="w-4 h-4 mr-1" />
                                COURSE EN COURS
                            </Badge>
                        )}
                        <Button onClick={handleAdd} size="lg" className="gap-2">
                            <PlusIcon className="w-5 h-5" />
                            Ajouter Entrée
                        </Button>
                    </div>
                </div>

                {/* Alertes */}
                {(highLapsPilots.length > 0 ||
                    wornTiresPilots.length > 0 ||
                    problemPilots.length > 0) && (
                    <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
                        <CardHeader>
                            <CardTitle className="text-red-700 dark:text-red-300 flex items-center gap-2">
                                🚨 Alertes Course
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            {highLapsPilots.length > 0 && (
                                <div className="text-red-600 dark:text-red-400">
                                    🛞 Tours élevés:{" "}
                                    {highLapsPilots
                                        .map((p) => p.pilote)
                                        .join(", ")}
                                </div>
                            )}
                            {wornTiresPilots.length > 0 && (
                                <div className="text-red-600 dark:text-red-400">
                                    🔴 Pneus usés:{" "}
                                    {wornTiresPilots
                                        .map((p) => p.pilote)
                                        .join(", ")}
                                </div>
                            )}
                            {problemPilots.length > 0 && (
                                <div className="text-red-600 dark:text-red-400">
                                    ⚠️ Problèmes:{" "}
                                    {problemPilots
                                        .map((p) => p.pilote)
                                        .join(", ")}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}

                {/* Statistiques */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                        <CardContent className="p-6">
                            <div className="text-3xl font-bold text-blue-600 mb-2">
                                P{bestPosition || "-"}
                            </div>
                            <div className="text-muted-foreground">
                                Meilleure position
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6">
                            <div className="text-3xl font-bold text-orange-600 mb-2">
                                {totalLaps}
                            </div>
                            <div className="text-muted-foreground">
                                Tours totaux
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Tableau Live Timing */}
                <Card>
                    <CardHeader>
                        <CardTitle>Données Temps Réel</CardTitle>
                        <CardDescription>
                            État actuel de tous les pilotes en piste
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Pilote</TableHead>
                                    <TableHead>Position</TableHead>
                                    <TableHead>Tours Total</TableHead>
                                    <TableHead>Tours Train</TableHead>
                                    <TableHead>Train Actuel</TableHead>
                                    <TableHead>État Pneus</TableHead>
                                    <TableHead>Action</TableHead>
                                    <TableHead>Contrôles</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {currentRace.liveData.map((data) => (
                                    <TableRow key={data.id}>
                                        {/* Pilote */}
                                        <TableCell>
                                            {editingId === data.id ? (
                                                <Select
                                                    value={
                                                        editData.pilote || ""
                                                    }
                                                    onValueChange={(value) =>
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
                                                        {availablePilots.map(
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
                                                            availablePilots.find(
                                                                (p) =>
                                                                    p.name ===
                                                                    data.pilote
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
                                                    <span className="font-medium">
                                                        {data.pilote}
                                                    </span>
                                                </div>
                                            )}
                                        </TableCell>

                                        {/* Position */}
                                        <TableCell>
                                            {editingId === data.id ? (
                                                <Input
                                                    type="number"
                                                    value={
                                                        editData.position || ""
                                                    }
                                                    onChange={(e) =>
                                                        handleChange(
                                                            "position",
                                                            parseInt(
                                                                e.target.value
                                                            )
                                                        )
                                                    }
                                                    className="w-20"
                                                />
                                            ) : (
                                                <Badge
                                                    variant={getPositionColor(
                                                        data.position
                                                    )}
                                                >
                                                    P{data.position}
                                                </Badge>
                                            )}
                                        </TableCell>

                                        {/* Tours Total */}
                                        <TableCell>
                                            {editingId === data.id ? (
                                                <Input
                                                    type="number"
                                                    value={editData.tour || ""}
                                                    onChange={(e) =>
                                                        handleChange(
                                                            "tour",
                                                            parseInt(
                                                                e.target.value
                                                            )
                                                        )
                                                    }
                                                    className="w-20"
                                                />
                                            ) : (
                                                <span className="font-mono font-bold text-lg">
                                                    {data.tour}
                                                </span>
                                            )}
                                        </TableCell>

                                        {/* Tours avec Train */}
                                        <TableCell>
                                            {editingId === data.id ? (
                                                <Input
                                                    type="number"
                                                    value={
                                                        editData.toursAvecTrain ||
                                                        ""
                                                    }
                                                    onChange={(e) =>
                                                        handleChange(
                                                            "toursAvecTrain",
                                                            parseInt(
                                                                e.target.value
                                                            )
                                                        )
                                                    }
                                                    className="w-20"
                                                />
                                            ) : (
                                                <span className="font-mono text-green-600 font-bold">
                                                    {data.toursAvecTrain}
                                                </span>
                                            )}
                                        </TableCell>

                                        {/* Train Actuel */}
                                        <TableCell>
                                            {editingId === data.id ? (
                                                <Select
                                                    value={
                                                        editData.trainActuel ||
                                                        ""
                                                    }
                                                    onValueChange={(value) =>
                                                        handleChange(
                                                            "trainActuel",
                                                            value
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Sélectionner train..." />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {availableTrains.map(
                                                            (train) => (
                                                                <SelectItem
                                                                    key={
                                                                        train.id
                                                                    }
                                                                    value={
                                                                        train.name
                                                                    }
                                                                >
                                                                    {train.name}{" "}
                                                                    (
                                                                    {train.type}
                                                                    )
                                                                </SelectItem>
                                                            )
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                            ) : (
                                                <div>
                                                    {data.trainActuel ? (
                                                        <Badge variant="secondary">
                                                            🛞 {data.trainActuel}
                                                        </Badge>
                                                    ) : (
                                                        <span className="text-muted-foreground">
                                                            Non assigné
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                        </TableCell>

                                        {/* État Pneus */}
                                        <TableCell>
                                            {editingId === data.id ? (
                                                <Input
                                                    type="number"
                                                    min="0"
                                                    max="100"
                                                    value={
                                                        editData.etatPneus || ""
                                                    }
                                                    onChange={(e) =>
                                                        handleChange(
                                                            "etatPneus",
                                                            parseInt(
                                                                e.target.value
                                                            )
                                                        )
                                                    }
                                                    className="w-20"
                                                />
                                            ) : (
                                                <div className="flex items-center gap-2">
                                                    <div className="w-16 bg-secondary rounded-full h-2">
                                                        <div
                                                            className={`h-2 rounded-full transition-all ${getTireConditionColor(
                                                                data.etatPneus
                                                            )}`}
                                                            style={{
                                                                width: `${data.etatPneus}%`,
                                                            }}
                                                        />
                                                    </div>
                                                    <span className="font-bold text-sm w-10">
                                                        {data.etatPneus}%
                                                    </span>
                                                </div>
                                            )}
                                        </TableCell>

                                        {/* Action */}
                                        <TableCell>
                                            {editingId === data.id ? (
                                                <Select
                                                    value={
                                                        editData.status || ""
                                                    }
                                                    onValueChange={(value) =>
                                                        handleChange(
                                                            "status",
                                                            value
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {actionOptions.map(
                                                            (action) => (
                                                                <SelectItem
                                                                    key={action}
                                                                    value={
                                                                        action
                                                                    }
                                                                >
                                                                    {action}
                                                                </SelectItem>
                                                            )
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                            ) : (
                                                <Badge
                                                    variant={getActionColor(
                                                        data.status
                                                    )}
                                                >
                                                    {data.status}
                                                </Badge>
                                            )}
                                        </TableCell>

                                        {/* Contrôles */}
                                        <TableCell>
                                            {editingId === data.id ? (
                                                <div className="flex gap-2">
                                                    <Button
                                                        onClick={handleSave}
                                                        size="icon"
                                                        className="h-8 w-8"
                                                    >
                                                        <CheckIcon className="w-4 h-4" />
                                                    </Button>
                                                    <Button
                                                        onClick={handleCancel}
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
                                                            handleEdit(data)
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
                                                                data.id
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
            </div>
        </div>
    );
}
