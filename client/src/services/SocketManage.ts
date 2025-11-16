import {io, Socket} from "socket.io-client";
import {Plant} from "../types/Plant";
import {AppPreferencesConfig} from "./PreferencesConfig";

class SocketService {
    private socket: Socket | null = null;

    async connect() {
        if (this.socket && this.socket.connected) {
            console.log("SocketService::Already connected, skipping...");
            return;
        }
        
        if (this.socket && !this.socket.connected) {
            console.log("SocketService::Socket exists but disconnected, attempting to reconnect...");
            this.socket.connect();
            await new Promise(resolve => setTimeout(resolve, 1000));
            if (this.socket.connected) {
                console.log("SocketService::Successfully reconnected existing socket");
            } else {
                console.log("SocketService::Reconnection in progress, socket.io will retry automatically");
            }
            return;
        }
        
        const token = await AppPreferencesConfig.get<string>('tokenIonic');
        if (!token) {
            console.warn("SocketService::No token found, skipping connection");
            return;
        }
        this.socket = io(import.meta.env.VITE_API_URL, {
            transports: ['websocket', 'polling'],
            auth: {
                token: token
            },
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 500,
            reconnectionDelayMax: 5000,
        });

        this.socket.on('connect', () => {
            const checkId = setInterval(() => {
                if (this.socket?.id) {
                    console.log('SocketService::Connected with ID:', this.socket.id);
                    clearInterval(checkId);
                }
            }, 50);
        });

        this.socket.on('disconnect', () => {
            console.log('SocketService::Disconnected');
        });

        this.socket.on('connect_error', (error) => {
            console.log('SocketService::Connection error:', error);
        });

    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
            console.log('SocketService::Manually disconnected');
        }
    }

    isConnected() {
        return this.socket !== null && this.socket.connected;
    }

    addListener(handlers: {
        onPlantAdded?: (plant: Plant) => void;
        onPlantUpdated?: (plant: Plant) => void;
        onPlantDeleted?: (data: { id: number }) => void;
    }) {
        if (!this.socket) return () => {
        };

        if (handlers.onPlantAdded) {
            this.socket.on("plantAdded", handlers.onPlantAdded);
        }
        if (handlers.onPlantUpdated) {
            this.socket.on("plantUpdated", handlers.onPlantUpdated);
        }
        if (handlers.onPlantDeleted) {
            this.socket.on("plantDeleted", handlers.onPlantDeleted);
        }

        return () => {
            if (!this.socket) return;
            if (handlers.onPlantAdded) this.socket.off("plantAdded", handlers.onPlantAdded);
            if (handlers.onPlantUpdated) this.socket.off("plantUpdated", handlers.onPlantUpdated);
            if (handlers.onPlantDeleted) this.socket.off("plantDeleted", handlers.onPlantDeleted);
        };
    }
}

export const socketService = new SocketService();