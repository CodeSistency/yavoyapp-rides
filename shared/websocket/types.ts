/**
 * WebSocket Types
 * 
 * Type definitions for WebSocket events and connection state.
 */

export type ConnectionStatus =
    | 'disconnected'
    | 'connecting'
    | 'connected'
    | 'reconnecting'
    | 'error';

export interface WebSocketError {
    message: string;
    code?: string | number;
}

export interface ConnectionState {
    status: ConnectionStatus;
    reconnectAttempts: number;
    connectedAt?: Date;
    lastError?: WebSocketError;
}

export interface WebSocketConfig {
    url: string;
    namespace: string;
    token?: string;
    options?: {
        autoConnect?: boolean;
        reconnection?: boolean;
        reconnectionAttempts?: number;
        reconnectionDelay?: number;
        timeout?: number;
    };
}

export type EventHandler<T = unknown> = (data: T) => void;

export interface WebSocketClientInterface {
    initialize(config: WebSocketConfig): Promise<void>;
    connect(): Promise<void>;
    disconnect(): void;
    emit<T = unknown>(event: string, data: T): void;
    on<T = unknown>(event: string, handler: EventHandler<T>): void;
    off(event: string, handler?: EventHandler): void;
    joinRoom(room: string): void;
    leaveRoom(room: string): void;
    getStatus(): ConnectionStatus;
    isConnected(): boolean;
    getConnectionState(): ConnectionState;
}
