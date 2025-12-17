/**
 * Ride API Endpoints
 * 
 * Uses type-safe versioning utility.
 */

import { customerApi } from '@/shared/api/versioning';

export const rideEndpoints = {
    vehicleTypes: customerApi.endpoint('/vehicle-types'),
    paymentMethods: customerApi.endpoint('/payment-methods'),
    create: customerApi.endpoint('/rides'),
    current: customerApi.endpoint('/rides/current'),
    details: (rideId: number) => customerApi.endpoint('/rides/:id', { id: rideId }),
    route: (rideId: number) => customerApi.endpoint('/rides/:id/route', { id: rideId }),
    cancel: (rideId: number) => customerApi.endpoint('/rides/:id/cancel', { id: rideId }),
    rating: (rideId: number) => customerApi.endpoint('/rides/:id/rating', { id: rideId }),
    sos: (rideId: number) => customerApi.endpoint('/rides/:id/sos', { id: rideId }),
} as const;

export type RideEndpoints = typeof rideEndpoints;

