"use client";

import { useState, useEffect } from "react";
import { useRaceStore } from "@/store/raceStore";
import { PlusIcon, PencilIcon, TrashIcon, CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface TireSet {
    id: string;
    trainNumber: string;
    typePneus: "Dry" | "Wet";
    compound: "Soft" | "Medium" | "Hard";
    status: "Neuf" | "Utilisé" | "Usé" | "Hors service";
    nbToursTotal: number;
    usurePercent: number;
    utiliseStints: string;
    notes: string;
}

export default function ModernTireManagement() {
    const { currentRace } = useRaceStore();
    
    const [tireSets, setTireSets] = useState<TireSet[]>([]);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editData, setEditData] = useState<Partial<TireSet>>({});
    const [showAddForm, setShowAddForm] = useState(false);
    const [newTireSet, setNewTireSet] = useState<Partial<TireSet>>({
        typePneus: "Dry",
        compound: "Medium",
        status: "Neuf",
        nbToursTotal: 0,
        usurePercent: 0,
        notes: ""
    });

    // Initialiser les trains de pneus par défaut
    useEffect(() => {
        if (tireSets.length === 0) {
            const defaultTires: TireSet[] = [
                { id: "dry-1", trainNumber: "Dry-1", typePneus: "Dry", compound: "Medium", status: "Neuf", nbToursTotal: 0, usurePercent: 0, utiliseStints: "", notes: "" },
                { id: "dry-2", trainNumber: "Dry-2", typePneus: "Dry", compound: "Medium", status: "Neuf", nbToursTotal: 0, usurePercent: 0, utiliseStints: "", notes: "" },
                { id: "dry-3", trainNumber: "Dry-3", typePneus: "Dry", compound: "Medium", status: "Neuf", nbToursTotal: 0, usurePercent: 0, utiliseStints: "", notes: "" },
                { id: "dry-4", trainNumber: "Dry-4", typePneus: "Dry", compound: "Medium", status: "Neuf", nbToursTotal: 0, usurePercent: 0, utiliseStints: "", notes: "" },
                { id: "wet-1", trainNumber: "Wet-1", typePneus: "Wet", compound: "Medium", status: "Neuf", nbToursTotal: 0, usurePercent: 0, utiliseStints: "", notes: "" },
                { id: "wet-2", trainNumber: "Wet-2", typePneus: "Wet", compound: "Medium", status: "Neuf", nbToursTotal: 0, usurePercent: 0, utiliseStints: "", notes: "" },
            ];
            setTireSets(defaultTires);
        }
    }, [tireSets.length]);

    if (!currentRace) return null;

    // Calculer l'utilisation basée sur le live timing ET les forecasts
    const calculateTireUsage = () => {
        return tireSets.map(tire => {
            // Tours planifiés (forecasts)
            const forecastsUsingTire = currentRace.forecasts.filter(f => f.trainPneus === tire.trainNumber);
            const plannedLaps = forecastsUsingTire.reduce((sum, f) => sum + f.nbTours, 0);
            
            // Tours réels (live timing) - Plus important que la planification
            const liveDataUsingTire = currentRace.liveData?.filter(d => d.trainActuel === tire.trainNumber) || [];
            const actualLaps = liveDataUsingTire.reduce((sum, d) => sum + d.toursAvecTrain, 0);
            
            // On prend le maximum entre planifié et réel pour être précis
            const totalLaps = Math.max(plannedLaps, actualLaps);
            
            // Calcul du pourcentage d'usure basé sur les tours réels
            const maxLaps = tire.typePneus === "Dry" ? 50 : 80;
            const usurePercent = Math.min((totalLaps / maxLaps) * 100, 100);
            
            // Status basé sur l'usure réelle ET l'état des pneus dans le live timing
            let calculatedStatus: typeof tire.status = "Neuf";
            const currentTireState = liveDataUsingTire.length > 0 
                ? Math.min(...liveDataUsingTire.map(d => d.etatPneus || 100))
                : 100;
                
            if (totalLaps > 0 || currentTireState < 100) {
                if (usurePercent <= 30 && currentTireState >= 70) calculatedStatus = "Utilisé";
                else if (usurePercent <= 80 && currentTireState >= 30) calculatedStatus = "Usé";
                else calculatedStatus = "Hors service";
            }

            // Déterminer qui utilise actuellement ce train
            const currentUsers = liveDataUsingTire.length > 0 
                ? liveDataUsingTire.map(d => d.pilote).join(", ")
                : forecastsUsingTire.map(f => `#${f.stint}`).join(", ");

            return {
                ...tire,
                nbToursTotal: totalLaps,
                usurePercent: Math.round(Math.min(usurePercent, 100 - currentTireState)),
                utiliseStints: currentUsers || "Non utilisé",
                status: calculatedStatus
            };
        });
    };

    const calculatedTires = calculateTireUsage();

    const handleEdit = (tire: TireSet) => {
        setEditingId(tire.id);
        setEditData({ ...tire });
    };

    const handleSave = () => {
        if (!editingId || !editData) return;
        setTireSets(prev => prev.map(t => t.id === editingId ? { ...t, ...editData } as TireSet : t));
        setEditingId(null);
        setEditData({});
    };

    const handleCancel = () => {
        setEditingId(null);
        setEditData({});
    };

    const handleDelete = (id: string) => {
        setTireSets(prev => prev.filter(t => t.id !== id));
    };

    const handleAdd = () => {
        if (!newTireSet.trainNumber) return;
        
        const newTire: TireSet = {
            id: `tire-${Date.now()}`,
            trainNumber: newTireSet.trainNumber,
            typePneus: newTireSet.typePneus as "Dry" | "Wet",
            compound: newTireSet.compound as "Soft" | "Medium" | "Hard",
            status: newTireSet.status as "Neuf" | "Utilisé" | "Usé" | "Hors service",
            nbToursTotal: newTireSet.nbToursTotal || 0,
            usurePercent: newTireSet.usurePercent || 0,
            utiliseStints: "",
            notes: newTireSet.notes || ""
        };
        
        setTireSets(prev => [...prev, newTire]);
        setNewTireSet({
            typePneus: "Dry",
            compound: "Medium", 
            status: "Neuf",
            nbToursTotal: 0,
            usurePercent: 0,
            notes: ""
        });
        setShowAddForm(false);
    };

    const handleChange = (field: keyof TireSet, value: string | number) => {
        setEditData(prev => ({ ...prev, [field]: value }));
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case "Neuf":
                return "default";
            case "Utilisé":
                return "secondary";
            case "Usé":
                return "outline";
            case "Hors service":
                return "destructive";
            default:
                return "secondary";
        }
    };

    const getUsureColor = (percentage: number) => {
        if (percentage <= 30) return "bg-green-500";
        if (percentage <= 60) return "bg-yellow-500";
        if (percentage <= 80) return "bg-orange-500";
        return "bg-red-500";
    };

    const getTypeIcon = (type: string) => {
        return type === "Dry" ? "🌟" : "🌧️";
    };

    // Statistiques
    const totalTires = calculatedTires.length;
    const newTires = calculatedTires.filter(t => t.status === "Neuf").length;
    const usedTires = calculatedTires.filter(t => t.status === "Utilisé" || t.status === "Usé").length;
    const outOfService = calculatedTires.filter(t => t.status === "Hors service").length;
    const tiresInUse = calculatedTires.filter(t => 
        currentRace.liveData?.some(d => d.trainActuel === t.trainNumber) || false
    ).length;

    return (
        <div className="min-h-screen bg-background p-6">
            <div className="max-w-7xl mx-auto space-y-8">

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-4xl font-bold tracking-tight">
                            Tire Management
                        </h1>
                        <p className="text-muted-foreground text-lg mt-2">
                            Gestion WEC GT3 • {totalTires} trains disponibles
                        </p>
                    </div>
                    <Button onClick={() => setShowAddForm(true)} size="lg" className="gap-2">
                        <PlusIcon className="w-5 h-5" />
                        Nouveau Train
                    </Button>
                </div>

                {/* Statistiques */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                    <Card>
                        <CardContent className="p-6">
                            <div className="text-3xl font-bold text-green-600 mb-2">{newTires}</div>
                            <div className="text-muted-foreground">Trains neufs</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6">
                            <div className="text-3xl font-bold text-yellow-600 mb-2">{usedTires}</div>
                            <div className="text-muted-foreground">Trains utilisés</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6">
                            <div className="text-3xl font-bold text-red-600 mb-2">{outOfService}</div>
                            <div className="text-muted-foreground">Hors service</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6">
                            <div className="text-3xl font-bold text-orange-600 mb-2">{tiresInUse}</div>
                            <div className="text-muted-foreground">En piste maintenant</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6">
                            <div className="text-3xl font-bold text-blue-600 mb-2">{totalTires}</div>
                            <div className="text-muted-foreground">Total trains</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Formulaire d'ajout */}
                {showAddForm && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Ajouter un Train de Pneus</CardTitle>
                            <CardDescription>Nouveau train selon règlement WEC GT3</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div>
                                    <label className="text-sm font-medium mb-2 block">Numéro Train</label>
                                    <Input
                                        placeholder="Ex: Dry-5"
                                        value={newTireSet.trainNumber || ""}
                                        onChange={(e) => setNewTireSet({...newTireSet, trainNumber: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium mb-2 block">Type</label>
                                    <Select
                                        value={newTireSet.typePneus}
                                        onValueChange={(value) => setNewTireSet({...newTireSet, typePneus: value as "Dry" | "Wet"})}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Dry">🌟 Slicks (Sec)</SelectItem>
                                            <SelectItem value="Wet">🌧️ Rain (Pluie)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <label className="text-sm font-medium mb-2 block">Compound</label>
                                    <Select
                                        value={newTireSet.compound}
                                        onValueChange={(value) => setNewTireSet({...newTireSet, compound: value as "Soft" | "Medium" | "Hard"})}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Soft">Soft</SelectItem>
                                            <SelectItem value="Medium">Medium</SelectItem>
                                            <SelectItem value="Hard">Hard</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="flex items-end gap-2">
                                    <Button onClick={handleAdd} className="flex-1">
                                        <CheckIcon className="w-4 h-4 mr-2" />
                                        Ajouter
                                    </Button>
                                    <Button onClick={() => setShowAddForm(false)} variant="outline">
                                        <XMarkIcon className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Tableau de gestion */}
                <Card>
                    <CardHeader>
                        <CardTitle>Inventaire des Trains</CardTitle>
                        <CardDescription>Suivi automatique synchronisé avec le live timing</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Train</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Compound</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Tours</TableHead>
                                    <TableHead>Usure</TableHead>
                                    <TableHead>Utilisé dans</TableHead>
                                    <TableHead>Notes</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {calculatedTires.map((tire) => (
                                    <TableRow key={tire.id}>
                                        {/* Train */}
                                        <TableCell>
                                            <div className="font-bold">{tire.trainNumber}</div>
                                        </TableCell>

                                        {/* Type */}
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <span>{getTypeIcon(tire.typePneus)}</span>
                                                <span>{tire.typePneus}</span>
                                            </div>
                                        </TableCell>

                                        {/* Compound */}
                                        <TableCell>
                                            <Badge variant="outline">{tire.compound}</Badge>
                                        </TableCell>

                                        {/* Status */}
                                        <TableCell>
                                            <Badge variant={getStatusColor(tire.status)}>
                                                {tire.status}
                                            </Badge>
                                        </TableCell>

                                        {/* Tours */}
                                        <TableCell>
                                            <span className="font-mono font-bold">{tire.nbToursTotal}</span>
                                        </TableCell>

                                        {/* Usure */}
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <div className="w-16 bg-secondary rounded-full h-2">
                                                    <div
                                                        className={`h-2 rounded-full transition-all ${getUsureColor(tire.usurePercent)}`}
                                                        style={{ width: `${tire.usurePercent}%` }}
                                                    />
                                                </div>
                                                <span className="font-bold text-sm w-10">{tire.usurePercent}%</span>
                                            </div>
                                        </TableCell>

                                        {/* Utilisé dans */}
                                        <TableCell>
                                            <div className="text-sm">
                                                {(() => {
                                                    const liveUsers = currentRace.liveData?.filter(d => d.trainActuel === tire.trainNumber) || [];
                                                    const plannedUsers = currentRace.forecasts.filter(f => f.trainPneus === tire.trainNumber);
                                                    
                                                    if (liveUsers.length > 0) {
                                                        return (
                                                            <div>
                                                                <div className="font-medium text-green-600">
                                                                    🟢 {liveUsers.map(d => d.pilote).join(", ")}
                                                                </div>
                                                                <div className="text-xs text-muted-foreground">
                                                                    En piste maintenant
                                                                </div>
                                                            </div>
                                                        );
                                                    } else if (plannedUsers.length > 0) {
                                                        return (
                                                            <div>
                                                                <div className="text-muted-foreground">
                                                                    📋 Stints: {plannedUsers.map(f => `#${f.stint}`).join(", ")}
                                                                </div>
                                                                <div className="text-xs text-muted-foreground">
                                                                    Planifié
                                                                </div>
                                                            </div>
                                                        );
                                                    } else {
                                                        return <span className="text-muted-foreground">Non utilisé</span>;
                                                    }
                                                })()}
                                            </div>
                                        </TableCell>

                                        {/* Notes */}
                                        <TableCell>
                                            {editingId === tire.id ? (
                                                <Input
                                                    value={editData.notes || ""}
                                                    onChange={(e) => handleChange("notes", e.target.value)}
                                                    placeholder="Notes..."
                                                />
                                            ) : (
                                                <span className="text-sm text-muted-foreground">
                                                    {tire.notes || "Aucune note"}
                                                </span>
                                            )}
                                        </TableCell>

                                        {/* Actions */}
                                        <TableCell>
                                            {editingId === tire.id ? (
                                                <div className="flex gap-2">
                                                    <Button onClick={handleSave} size="icon" className="h-8 w-8">
                                                        <CheckIcon className="w-4 h-4" />
                                                    </Button>
                                                    <Button onClick={handleCancel} variant="outline" size="icon" className="h-8 w-8">
                                                        <XMarkIcon className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            ) : (
                                                <div className="flex gap-2">
                                                    <Button
                                                        onClick={() => handleEdit(tire)}
                                                        variant="outline"
                                                        size="icon"
                                                        className="h-8 w-8"
                                                    >
                                                        <PencilIcon className="w-4 h-4" />
                                                    </Button>
                                                    <Button
                                                        onClick={() => handleDelete(tire.id)}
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