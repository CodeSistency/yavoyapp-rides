/**
 * Sheets Provider Component
 * 
 * Wraps the app with SheetProvider and registers all sheets.
 */

import React from 'react';
import { SheetProvider, SheetRegister } from 'react-native-actions-sheet';
import { sheets } from './sheets';

interface SheetsProviderProps {
    children: React.ReactNode;
}

export function SheetsProvider({ children }: SheetsProviderProps) {
    return (
        <SheetProvider>
            <SheetRegister sheets={sheets} />
            {children}
        </SheetProvider>
    );
}
