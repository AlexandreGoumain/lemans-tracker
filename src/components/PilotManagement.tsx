"use client";

import { useState } from "react";
import { useRaceStore } from "@/store/raceStore";
import type { Pilot } from "@/store/raceStore";
import { PlusIcon, PencilIcon, TrashIcon, CheckIcon, XMarkIcon, PlayIcon, PauseIcon } from '@heroicons/react/24/outline';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function PilotManagement() {
    const { currentRace, addPilot, updatePilot, removePilot } = useRaceStore();
    
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editData, setEditData] = useState<Partial<Pilot>>({});
    const [showAddForm, setShowAddForm] = useState(false);
    const [newPilot, setNewPilot] = useState<Partial<Pilot>>({
        name: "",
        nickname: "",
        color: "#3b82f6",
        isActive: true
    });

    const pilotColors = [
        "#3b82f6", // bleu
        "#ef4444", // rouge
        "#10b981", // vert
        "#f59e0b", // orange
        "#8b5cf6", // violet
        "#06b6d4", // cyan
        "#f97316", // orange foncé
        "#ec4899", // rose
    ];

    if (!currentRace) return null;

    const activePilots = currentRace.pilots?.filter(p => p.isActive) || [];
    const inactivePilots = currentRace.pilots?.filter(p => !p.isActive) || [];

    const handleAdd = () => {
        if (!newPilot.name?.trim()) return;
        
        addPilot({
            raceId: currentRace.id,
            name: newPilot.name.trim(),
            nickname: newPilot.nickname?.trim() || undefined,
            color: newPilot.color || "#3b82f6",
            isActive: true
        });
        
        setNewPilot({ name: "", nickname: "", color: "#3b82f6", isActive: true });
        setShowAddForm(false);
    };

    const handleEdit = (pilot: Pilot) => {
        setEditingId(pilot.id);
        setEditData({ ...pilot });
    };

    const handleSave = () => {
        if (!editingId || !editData.name?.trim()) return;
        
        const updatedPilot = {
            ...editData,
            id: editingId,
            name: editData.name.trim(),
            nickname: editData.nickname?.trim() || undefined,
            updatedAt: new Date().toISOString()
        } as Pilot;
        
        updatePilot(updatedPilot);
        setEditingId(null);
        setEditData({});
    };

    const handleCancel = () => {
        setEditingId(null);
        setEditData({});
    };

    const handleToggleActive = (pilot: Pilot) => {
        updatePilot({
            ...pilot,
            isActive: !pilot.isActive,
            updatedAt: new Date().toISOString()
        });
    };

    const handleDelete = (id: string) => {
        if (confirm("Êtes-vous sûr de vouloir supprimer ce pilote ?")) {
            removePilot(id);
        }
    };


    return (
        <div className="min-h-screen bg-background p-6">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-4xl font-bold tracking-tight">
                            Pilot Management
                        </h1>
                        <p className="text-muted-foreground text-lg mt-2">
                            Gestion des pilotes • {activePilots.length} pilotes actifs
                        </p>
                    </div>
                    <Button onClick={() => setShowAddForm(true)} size="lg" className="gap-2">
                        <PlusIcon className="w-5 h-5" />
                        Nouveau Pilote
                    </Button>
                </div>

                {/* Formulaire d'ajout */}
                {showAddForm && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Ajouter un Pilote</CardTitle>
                            <CardDescription>Créez un nouveau pilote avec identification par couleur</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div>
                                    <label className="text-sm font-medium mb-2 block">Nom *</label>
                                    <Input
                                        placeholder="Nom du pilote"
                                        value={newPilot.name || ""}
                                        onChange={(e) => setNewPilot({ ...newPilot, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium mb-2 block">Pseudo</label>
                                    <Input
                                        placeholder="Surnom (optionnel)"
                                        value={newPilot.nickname || ""}
                                        onChange={(e) => setNewPilot({ ...newPilot, nickname: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium mb-2 block">Couleur d&apos;identification</label>
                                    <div className="grid grid-cols-4 gap-2">
                                        {pilotColors.map((color) => (
                                            <button
                                                key={color}
                                                onClick={() => setNewPilot({ ...newPilot, color })}
                                                className={`w-8 h-8 rounded-full border-2 transition-all ${
                                                    newPilot.color === color ? 'border-white scale-110' : 'border-gray-400'
                                                }`}
                                                style={{ backgroundColor: color }}
                                            />
                                        ))}
                                    </div>
                                </div>
                                <div className="flex items-end gap-2">
                                    <Button 
                                        onClick={handleAdd} 
                                        disabled={!newPilot.name?.trim()}
                                        className="flex-1"
                                    >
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

                {/* Liste des pilotes actifs */}
                <Card>
                    <CardHeader>
                        <CardTitle>Pilotes Actifs</CardTitle>
                        <CardDescription>{activePilots.length} pilotes disponibles pour la course</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {activePilots.length === 0 ? (
                            <div className="text-center py-8 text-muted-foreground">
                                Aucun pilote actif. Ajoutez votre premier pilote pour commencer.
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {activePilots.map((pilot) => (
                                    <div
                                        key={pilot.id}
                                        className="p-4 rounded-lg border transition-all hover:shadow-md"
                                    >
                                        {editingId === pilot.id ? (
                                            <div className="space-y-3">
                                                <Input
                                                    value={editData.name || ""}
                                                    onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                                                    placeholder="Nom du pilote"
                                                />
                                                <Input
                                                    value={editData.nickname || ""}
                                                    onChange={(e) => setEditData({ ...editData, nickname: e.target.value })}
                                                    placeholder="Pseudo (optionnel)"
                                                />
                                                <div>
                                                    <label className="text-sm font-medium mb-2 block">Couleur</label>
                                                    <div className="grid grid-cols-4 gap-2">
                                                        {pilotColors.map((color) => (
                                                            <button
                                                                key={color}
                                                                onClick={() => setEditData({ ...editData, color })}
                                                                className={`w-6 h-6 rounded-full border-2 transition-all ${
                                                                    editData.color === color ? 'border-white scale-110' : 'border-gray-400'
                                                                }`}
                                                                style={{ backgroundColor: color }}
                                                            />
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <Button onClick={handleSave} size="sm" className="flex-1">
                                                        <CheckIcon className="w-4 h-4 mr-2" />
                                                        Sauver
                                                    </Button>
                                                    <Button onClick={handleCancel} variant="outline" size="sm">
                                                        <XMarkIcon className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="space-y-3">
                                                <div className="flex justify-between items-start">
                                                    <div className="flex items-center gap-3">
                                                        <div
                                                            className="w-4 h-4 rounded-full border"
                                                            style={{ backgroundColor: pilot.color }}
                                                        />
                                                        <div>
                                                            <h5 className="font-semibold">{pilot.name}</h5>
                                                            {pilot.nickname && (
                                                                <p className="text-sm text-muted-foreground">
                                                                    &quot;{pilot.nickname}&quot;
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <Badge variant="secondary">Actif</Badge>
                                                </div>
                                                <div className="flex gap-2">
                                                    <Button
                                                        onClick={() => handleEdit(pilot)}
                                                        variant="outline"
                                                        size="sm"
                                                    >
                                                        <PencilIcon className="w-4 h-4" />
                                                    </Button>
                                                    <Button
                                                        onClick={() => handleToggleActive(pilot)}
                                                        variant="outline"
                                                        size="sm"
                                                    >
                                                        <PauseIcon className="w-4 h-4" />
                                                    </Button>
                                                    <Button
                                                        onClick={() => handleDelete(pilot.id)}
                                                        variant="destructive"
                                                        size="sm"
                                                    >
                                                        <TrashIcon className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Pilotes inactifs */}
                {inactivePilots.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Pilotes Inactifs</CardTitle>
                            <CardDescription>{inactivePilots.length} pilotes désactivés</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                                {inactivePilots.map((pilot) => (
                                    <div
                                        key={pilot.id}
                                        className="p-3 rounded-lg border opacity-60"
                                    >
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className="w-3 h-3 rounded-full border"
                                                    style={{ backgroundColor: pilot.color }}
                                                />
                                                <span className="font-medium text-sm">{pilot.name}</span>
                                            </div>
                                            <Button
                                                onClick={() => handleToggleActive(pilot)}
                                                variant="outline"
                                                size="sm"
                                            >
                                                <PlayIcon className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}