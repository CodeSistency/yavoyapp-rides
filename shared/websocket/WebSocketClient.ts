/**
 * WebSocket Core Client
 * 
 * Singleton service for managing WebSocket connections.
 * 
 * Features:
 * - Type-safe event handling
 * - Automatic reconnection
 * - Offline message queue
 * - Error handling
 * - Scalable for multiple modules
 */

import { io, Socket } from 'socket.io-client';
import {
    ConnectionStatus,
    ConnectionState,
    WebSocketConfig,
    WebSocketError,
    EventHandler,
    WebSocketClientInterface,
} from './types';

export class WebSocketClient implements WebSocketClientInterface {
    private static instance: WebSocketClient;
    private socket: Socket | null = null;
    private config: WebSocketConfig | null = null;
    private connectionState: ConnectionState = {
        status: 'disconnected',
        reconnectAttempts: 0,
    };
    private eventHandlers = new Map<string, Set<EventHandler>>();
    private offlineQueue: Array<{ event: string; data: unknown }> = [];
    private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    private stateChangeListeners = new Set<(state: ConnectionState) => void>();

    private constructor() { }

    static getInstance(): WebSocketClient {
        if (!WebSocketClient.instance) {
            WebSocketClient.instance = new WebSocketClient();
        }
        return WebSocketClient.instance;
    }

    /**
     * Initialize WebSocket connection
     */
    async initialize(config: WebSocketConfig): Promise<void> {
        console.log('🔌 [WebSocketClient] Initializing...', {
            url: config.url,
            namespace: config.namespace,
            alreadyConnected: this.socket?.connected,
        });

        if (this.socket?.connected) {
            console.warn('⚠️ [WebSocketClient] Already connected, skipping initialization');
            return;
        }

        this.config = config;
        await this.connect();
    }

    /**
     * Connect to WebSocket server
     */
    async connect(): Promise<void> {
        if (!this.config) {
            throw new Error('WebSocket not initialized. Call initialize() first.');
        }

        this.updateConnectionState({ status: 'connecting' });

        try {
            const { url, namespace, token, options } = this.config;
            const fullUrl = `${url}${namespace}`;

            console.log('🔌 [WebSocketClient] Connecting to:', fullUrl);

            this.socket = io(fullUrl, {
                auth: token ? { token } : undefined,
                autoConnect: options?.autoConnect ?? true,
                reconnection: options?.reconnection ?? true,
                reconnectionAttempts: options?.reconnectionAttempts ?? 5,
                reconnectionDelay: options?.reconnectionDelay ?? 1000,
                timeout: options?.timeout ?? 20000,
                transports: ['websocket'],
            });

            this.setupEventHandlers();

            return new Promise((resolve, reject) => {
                const timeout = setTimeout(() => {
                    console.error('❌ [WebSocketClient] Connection timeout');
                    reject(new Error('Connection timeout'));
                }, options?.timeout ?? 20000);

                this.socket!.on('connect', () => {
                    console.log('✅ [WebSocketClient] Connected');
                    clearTimeout(timeout);
                    this.updateConnectionState({
                        status: 'connected',
                        connectedAt: new Date(),
                        reconnectAttempts: 0,
                    });
                    this.flushOfflineQueue();
                    this.reregisterEventHandlers();
                    resolve();
                });

                this.socket!.on('connect_error', (error: Error) => {
                    console.error('❌ [WebSocketClient] Connection error:', error.message);
                    clearTimeout(timeout);
                    this.handleConnectionError(error);
                    reject(error);
                });
            });
        } catch (error) {
            console.error('❌ [WebSocketClient] Exception during connect:', error);
            this.updateConnectionState({
                status: 'error',
                lastError: {
                    message: error instanceof Error ? error.message : 'Unknown error',
                },
            });
            throw error;
        }
    }

    /**
     * Disconnect from server
     */
    disconnect(): void {
        console.log('🔌 [WebSocketClient] Disconnecting...');

        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }

        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }

        this.updateConnectionState({ status: 'disconnected' });
        this.eventHandlers.clear();
    }

    /**
     * Emit an event to the server
     */
    emit<T = unknown>(event: string, data: T): void {
        if (!this.socket?.connected) {
            this.offlineQueue.push({ event, data });
            console.warn(`⚠️ [WebSocketClient] Event queued (offline): ${event}`);
            return;
        }

        console.log(`📡 [WebSocketClient] Emitting: ${event}`);
        this.socket.emit(event, data);
    }

    /**
     * Subscribe to an event
     */
    on<T = unknown>(event: string, handler: EventHandler<T>): void {
        if (!this.eventHandlers.has(event)) {
            this.eventHandlers.set(event, new Set());
        }

        this.eventHandlers.get(event)!.add(handler as EventHandler);

        if (this.socket?.connected) {
            this.registerSocketListener(event, handler);
        }
    }

    /**
     * Unsubscribe from an event
     */
    off(event: string, handler?: EventHandler): void {
        if (handler) {
            this.eventHandlers.get(event)?.delete(handler);
            this.socket?.off(event, handler);
        } else {
            this.eventHandlers.delete(event);
            this.socket?.removeAllListeners(event);
        }
    }

    /**
     * Join a room
     */
    joinRoom(room: string): void {
        if (this.socket?.connected) {
            console.log(`🚪 [WebSocketClient] Joining room: ${room}`);
            this.socket.emit('join', room);
        }
    }

    /**
     * Leave a room
     */
    leaveRoom(room: string): void {
        if (this.socket?.connected) {
            console.log(`🚪 [WebSocketClient] Leaving room: ${room}`);
            this.socket.emit('leave', room);
        }
    }

    /**
     * Get connection status
     */
    getStatus(): ConnectionStatus {
        return this.connectionState.status;
    }

    /**
     * Check if connected
     */
    isConnected(): boolean {
        return this.socket?.connected ?? false;
    }

    /**
     * Get full connection state
     */
    getConnectionState(): ConnectionState {
        return { ...this.connectionState };
    }

    /**
     * Subscribe to connection state changes
     */
    onConnectionStateChange(listener: (state: ConnectionState) => void): () => void {
        this.stateChangeListeners.add(listener);
        return () => this.stateChangeListeners.delete(listener);
    }

    /**
     * Get socket instance (for advanced usage)
     */
    getSocket(): Socket | null {
        return this.socket;
    }

    // Private methods

    private registerSocketListener<T = unknown>(event: string, handler: EventHandler<T>): void {
        if (!this.socket) return;

        const wrappedHandler = (data: unknown) => {
            console.log(`📨 [WebSocketClient] Event received: ${event}`);
            handler(data as T);
        };

        this.socket.on(event, wrappedHandler);
    }

    private setupEventHandlers(): void {
        if (!this.socket) return;

        this.socket.on('connect', () => {
            console.log('✅ [WebSocketClient] Socket connected');
            this.updateConnectionState({
                status: 'connected',
                connectedAt: new Date(),
                reconnectAttempts: 0,
            });
            this.flushOfflineQueue();
            this.reregisterEventHandlers();
        });

        this.socket.on('disconnect', (reason: string) => {
            console.log('❌ [WebSocketClient] Socket disconnected:', reason);
            this.updateConnectionState({ status: 'disconnected' });
        });

        this.socket.on('reconnect_attempt', (attemptNumber: number) => {
            console.log(`🔄 [WebSocketClient] Reconnecting... (attempt ${attemptNumber})`);
            this.updateConnectionState({
                status: 'reconnecting',
                reconnectAttempts: attemptNumber,
            });
        });

        this.socket.on('reconnect', () => {
            console.log('✅ [WebSocketClient] Reconnected');
            this.updateConnectionState({
                status: 'connected',
                connectedAt: new Date(),
                reconnectAttempts: 0,
            });
            this.flushOfflineQueue();
            this.reregisterEventHandlers();
        });

        this.socket.on('reconnect_failed', () => {
            console.error('❌ [WebSocketClient] Reconnection failed');
            this.updateConnectionState({
                status: 'error',
                lastError: { message: 'Reconnection failed' },
            });
        });
    }

    private handleConnectionError(error: Error): void {
        const wsError: WebSocketError = {
            message: error.message || 'Connection error',
        };

        this.updateConnectionState({
            status: 'error',
            lastError: wsError,
        });
    }

    private updateConnectionState(updates: Partial<ConnectionState>): void {
        this.connectionState = { ...this.connectionState, ...updates };

        // Notify state change listeners
        this.stateChangeListeners.forEach((listener) => {
            listener(this.connectionState);
        });

        // Also emit to event handlers
        this.eventHandlers.get('connection:state-change')?.forEach((handler) => {
            handler(this.connectionState);
        });
    }

    private flushOfflineQueue(): void {
        if (this.offlineQueue.length === 0) return;

        console.log(`📤 [WebSocketClient] Flushing ${this.offlineQueue.length} queued events`);

        const queue = [...this.offlineQueue];
        this.offlineQueue = [];

        queue.forEach(({ event, data }) => {
            this.emit(event, data);
        });
    }

    private reregisterEventHandlers(): void {
        if (!this.socket?.connected) return;

        this.eventHandlers.forEach((handlers, event) => {
            handlers.forEach((handler) => {
                this.registerSocketListener(event, handler);
            });
        });
    }
}

// Export singleton instance getter
export const getWebSocketClient = () => WebSocketClient.getInstance();
