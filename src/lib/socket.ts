"use client";

import type { Forecast, LiveData } from "@/store/raceStore";
import { io, Socket } from "socket.io-client";

class SocketManager {
    private socket: Socket | null = null;
    private isConnected = false;

    connect(raceId: string) {
        if (this.socket?.connected) {
            this.socket.emit("join-race", raceId);
            return this.socket;
        }

        // URL du serveur Socket.IO
        const socketUrl =
            process.env.NODE_ENV === "production"
                ? process.env.NEXT_PUBLIC_SOCKET_URL || window.location.origin
                : "http://localhost:3001"; // Serveur de dev séparé

        this.socket = io(socketUrl, {
            autoConnect: false,
            transports: ["websocket", "polling"],
        });

        this.socket.on("connect", () => {
            console.log("Connected to Socket.IO server");
            this.isConnected = true;
            this.socket?.emit("join-race", raceId);
        });

        this.socket.on("disconnect", () => {
            console.log("Disconnected from Socket.IO server");
            this.isConnected = false;
        });

        this.socket.on("connect_error", (error) => {
            console.error("Socket connection error:", error);
        });

        this.socket.connect();
        return this.socket;
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
            this.isConnected = false;
        }
    }

    emitForecastUpdate(raceId: string, forecasts: Forecast[]) {
        if (this.socket?.connected) {
            this.socket.emit("forecast-update", { raceId, forecasts });
        }
    }

    emitLiveDataUpdate(raceId: string, liveData: LiveData[]) {
        if (this.socket?.connected) {
            this.socket.emit("live-data-update", { raceId, liveData });
        }
    }

    emitRaceStatusUpdate(
        raceId: string,
        isActive: boolean,
        startTime?: string
    ) {
        if (this.socket?.connected) {
            this.socket.emit("race-status-update", {
                raceId,
                isActive,
                startTime,
            });
        }
    }

    onForecastUpdate(
        callback: (data: { raceId: string; forecasts: Forecast[] }) => void
    ) {
        if (this.socket) {
            this.socket.on("forecast-updated", callback);
        }
    }

    onLiveDataUpdate(
        callback: (data: { raceId: string; liveData: LiveData[] }) => void
    ) {
        if (this.socket) {
            this.socket.on("live-data-updated", callback);
        }
    }

    onRaceStatusUpdate(
        callback: (data: {
            raceId: string;
            isActive: boolean;
            startTime?: string;
        }) => void
    ) {
        if (this.socket) {
            this.socket.on("race-status-updated", callback);
        }
    }

    getConnectionStatus() {
        return this.isConnected;
    }
}

export const socketManager = new SocketManager();
