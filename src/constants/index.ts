// App Constants

export const COLORS = {
  primary: '#2563eb',
  primaryDark: '#1d4ed8',
  secondary: '#10b981',
  danger: '#ef4444',
  warning: '#f59e0b',
  info: '#3b82f6',
  
  gray: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#111827',
  },
  
  sport: {
    football: '#22c55e',
    basketball: '#f97316',
    tennis: '#eab308',
    volleyball: '#3b82f6',
    default: '#6b7280',
  },
};

export const SPORT_TYPES = [
  { id: 'football', name: 'Football', emoji: '⚽', color: '#22c55e' },
  { id: 'basketball', name: 'Basketball', emoji: '🏀', color: '#f97316' },
  { id: 'tennis', name: 'Tennis', emoji: '🎾', color: '#eab308' },
  { id: 'padel', name: 'Padel', emoji: '🎾', color: '#84cc16' },
  { id: 'volleyball', name: 'Volleyball', emoji: '🏐', color: '#3b82f6' },
  { id: 'badminton', name: 'Badminton', emoji: '🏸', color: '#06b6d4' },
  { id: 'running', name: 'Running', emoji: '🏃', color: '#ec4899' },
];

export const LOCATIONS = [
  'Düsseldorf',
  'Cologne',
  'Essen',
  'Dortmund',
  'Bonn',
  'Other',
];

// Supabase config - will be set via environment variables
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

// App settings
export const DEFAULT_EVENT_DURATION = 90; // minutes
export const MIN_PARTICIPANTS = 2;
export const MAX_PARTICIPANTS = 30;