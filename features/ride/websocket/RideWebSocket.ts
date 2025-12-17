/**
 * Ride WebSocket Handler
 * 
 * Manages WebSocket subscriptions for ride events.
 */

import { WebSocketClient } from '@/shared/websocket';
import {
    RIDE_EVENTS,
    RideCreatedEvent,
    RideDriverAssignedEvent,
    RideDriverLocationEvent,
    RideArrivedAtPickupEvent,
    RideStartedEvent,
    RideProgressUpdateEvent,
    RideArrivedAtDestinationEvent,
    RideCompletedEvent,
    RideCancelledEvent,
    RideNoDriversAvailableEvent,
    RideRouteRecalculatedEvent,
} from './events';

type EventHandler<T> = (data: T) => void;
type Unsubscribe = () => void;

export class RideWebSocket {
    private wsClient: WebSocketClient;
    private handlers = new Map<string, Set<EventHandler<unknown>>>();

    constructor(wsClient: WebSocketClient) {
        this.wsClient = wsClient;
    }

    // Room management
    joinUserRoom(userId: number): void {
        this.wsClient.joinRoom(`user:${userId}`);
    }

    leaveUserRoom(userId: number): void {
        this.wsClient.leaveRoom(`user:${userId}`);
    }

    joinRideRoom(rideId: number): void {
        this.wsClient.joinRoom(`ride:${rideId}`);
    }

    leaveRideRoom(rideId: number): void {
        this.wsClient.leaveRoom(`ride:${rideId}`);
    }

    // Event subscriptions
    onRideCreated(handler: EventHandler<RideCreatedEvent>): Unsubscribe {
        return this.subscribe(RIDE_EVENTS.CREATED, handler);
    }

    onDriverAssigned(handler: EventHandler<RideDriverAssignedEvent>): Unsubscribe {
        return this.subscribe(RIDE_EVENTS.DRIVER_ASSIGNED, handler);
    }

    onDriverLocation(handler: EventHandler<RideDriverLocationEvent>): Unsubscribe {
        return this.subscribe(RIDE_EVENTS.DRIVER_LOCATION, handler);
    }

    onArrivedAtPickup(handler: EventHandler<RideArrivedAtPickupEvent>): Unsubscribe {
        return this.subscribe(RIDE_EVENTS.ARRIVED_AT_PICKUP, handler);
    }

    onRideStarted(handler: EventHandler<RideStartedEvent>): Unsubscribe {
        return this.subscribe(RIDE_EVENTS.STARTED, handler);
    }

    onProgressUpdate(handler: EventHandler<RideProgressUpdateEvent>): Unsubscribe {
        return this.subscribe(RIDE_EVENTS.PROGRESS_UPDATE, handler);
    }

    onArrivedAtDestination(handler: EventHandler<RideArrivedAtDestinationEvent>): Unsubscribe {
        return this.subscribe(RIDE_EVENTS.ARRIVED_AT_DESTINATION, handler);
    }

    onRideCompleted(handler: EventHandler<RideCompletedEvent>): Unsubscribe {
        return this.subscribe(RIDE_EVENTS.COMPLETED, handler);
    }

    onRideCancelled(handler: EventHandler<RideCancelledEvent>): Unsubscribe {
        return this.subscribe(RIDE_EVENTS.CANCELLED, handler);
    }

    onNoDriversAvailable(handler: EventHandler<RideNoDriversAvailableEvent>): Unsubscribe {
        return this.subscribe(RIDE_EVENTS.NO_DRIVERS, handler);
    }

    onRouteRecalculated(handler: EventHandler<RideRouteRecalculatedEvent>): Unsubscribe {
        return this.subscribe(RIDE_EVENTS.ROUTE_RECALCULATED, handler);
    }

    // Cleanup
    cleanup(): void {
        this.handlers.forEach((_, event) => {
            this.wsClient.off(event);
        });
        this.handlers.clear();
    }

    // Private
    private subscribe<T>(event: string, handler: EventHandler<T>): Unsubscribe {
        if (!this.handlers.has(event)) {
            this.handlers.set(event, new Set());
        }

        this.handlers.get(event)!.add(handler as EventHandler<unknown>);
        this.wsClient.on(event, handler);

        return () => {
            this.handlers.get(event)?.delete(handler as EventHandler<unknown>);
            this.wsClient.off(event, handler as EventHandler<unknown>);
        };
    }
}
