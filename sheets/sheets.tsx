/**
 * Sheet Registry
 * 
 * Central registration of all ActionSheets using react-native-actions-sheet.
 * This file defines and exports all sheets for the app.
 */

import { SheetDefinition } from 'react-native-actions-sheet';

// Import ride sheets
import HomeSheet from '@/features/ride/sheets/HomeSheet';
import SelectDestinationSheet from '@/features/ride/sheets/SelectDestinationSheet';
import ConfirmOriginSheet from '@/features/ride/sheets/ConfirmOriginSheet';
import SelectVehicleSheet from '@/features/ride/sheets/SelectVehicleSheet';
import PaymentMethodSheet from '@/features/ride/sheets/PaymentMethodSheet';
import SearchingDriverSheet from '@/features/ride/sheets/SearchingDriverSheet';
import DriverAssignedSheet from '@/features/ride/sheets/DriverAssignedSheet';
import DriverComingSheet from '@/features/ride/sheets/DriverComingSheet';
import DriverArrivedSheet from '@/features/ride/sheets/DriverArrivedSheet';
import InTransitSheet from '@/features/ride/sheets/InTransitSheet';
import ArrivedDestinationSheet from '@/features/ride/sheets/ArrivedDestinationSheet';
import RatingSheet from '@/features/ride/sheets/RatingSheet';

// Import saved places sheets
import { SelectPlaceCategorySheet, AddSavedPlaceSheet } from '@/features/saved-places';

// Type declarations for sheets
declare module 'react-native-actions-sheet' {
    interface Sheets {
        'home-sheet': SheetDefinition;
        'select-destination': SheetDefinition;
        'confirm-origin': SheetDefinition;
        'select-vehicle': SheetDefinition;
        'payment-method': SheetDefinition;
        'searching-driver': SheetDefinition;
        'driver-assigned': SheetDefinition;
        'driver-coming': SheetDefinition;
        'driver-arrived': SheetDefinition;
        'in-transit': SheetDefinition;
        'arrived-destination': SheetDefinition;
        'rating': SheetDefinition;
        'select-place-category': SheetDefinition;
        'add-saved-place': SheetDefinition;
    }
}

// Sheet definitions map
export const sheets = {
    'home-sheet': HomeSheet,
    'select-destination': SelectDestinationSheet,
    'confirm-origin': ConfirmOriginSheet,
    'select-vehicle': SelectVehicleSheet,
    'payment-method': PaymentMethodSheet,
    'searching-driver': SearchingDriverSheet,
    'driver-assigned': DriverAssignedSheet,
    'driver-coming': DriverComingSheet,
    'driver-arrived': DriverArrivedSheet,
    'in-transit': InTransitSheet,
    'arrived-destination': ArrivedDestinationSheet,
    'rating': RatingSheet,
    'select-place-category': SelectPlaceCategorySheet,
    'add-saved-place': AddSavedPlaceSheet,
} as const;

export type SheetId = keyof typeof sheets;
