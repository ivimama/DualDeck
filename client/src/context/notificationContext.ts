// Контекстът за известия (без компоненти – за да работи Fast Refresh в Vite).
import type { AlertColor } from '@mui/material';
import { createContext } from 'react';

export type Notify = (message: string, severity?: AlertColor) => void;

export const NotificationContext = createContext<Notify | null>(null);
