# SportsHub React Native App - Implementation Plan

## Overview
Create a React Native mobile app that mirrors the SportsHub web app functionality with mobile-native UX improvements.

## Tech Stack

### Core
- **Framework**: React Native 0.73+ with Expo SDK 50
- **Language**: TypeScript
- **Navigation**: React Navigation 6 (Native Stack + Bottom Tabs)
- **State Management**: Zustand (lightweight, simple)
- **Backend**: Supabase (same as web app)

### UI Libraries
- **Components**: React Native Paper (Material Design 3)
- **Icons**: Phosphor React Native
- **Animations**: React Native Reanimated 3
- **Date/Time**: date-fns

### Features to Port
1. Event list with filtering
2. Event creation
3. Event view (join, payment tracking)
4. Post-match settlement (NEW feature)
5. Admin dashboard
6. Cageball reservation (link out or embed)

## Folder Structure
```
SportsHubMobile/
├── src/
│   ├── api/              # Supabase clients & queries
│   ├── components/       # Reusable UI components
│   ├── screens/          # Screen components
│   ├── navigation/       # Navigation config
│   ├── store/            # Zustand stores
│   ├── hooks/            # Custom hooks
│   ├── utils/            # Helpers, formatters
│   ├── types/            # TypeScript types
│   └── constants/        # App constants
├── assets/               # Images, fonts
└── App.tsx
```

## Implementation Phases

### Phase 1: Setup & Foundation
- [ ] Initialize Expo project with TypeScript
- [ ] Setup navigation structure
- [ ] Setup Supabase connection
- [ ] Create type definitions
- [ ] Setup theming (light/dark)

### Phase 2: Core Screens
- [ ] EventListScreen (main feed)
- [ ] EventDetailScreen (view event, join, payments)
- [ ] CreateEventScreen (new event form)
- [ ] Profile/SettingsScreen

### Phase 3: Post-Match Settlement (New Feature)
- [ ] SettlementScreen (organizer check-in)
- [ ] Attendance tracker (who showed up)
- [ ] Auto-calculation of split costs
- [ ] WhatsApp share integration
- [ ] Payment status tracking per player

### Phase 4: Polish & Enhancements
- [ ] Push notifications (optional)
- [ ] Deep linking for event invites
- [ ] Offline support
- [ ] Biometric auth for admin

## Key Differences from Web
- Native share sheet for WhatsApp
- Push notifications for reminders
- Bottom sheet for quick actions
- Swipe gestures for common actions
- Camera for receipt uploads (future)

## Post-Match Settlement Flow
1. Organizer opens event after match time
2. Taps "End Match & Settle"
3. Checks off attendees who actually came
4. App calculates: `Total Cost / Actual Attendees`
5. Shows summary with amounts per person
6. One-tap share to WhatsApp group
7. Tracks payment status in app

## Getting Started

```bash
# Initialize project
npx create-expo-app SportsHubMobile --template expo-template-typescript

# Install dependencies
cd SportsHubMobile
npx expo install @react-navigation/native @react-navigation/native-stack
npx expo install react-native-screens react-native-safe-area-context
npx expo install @supabase/supabase-js
npx expo install react-native-paper
npx expo install phosphor-react-native
npx expo install zustand
npx expo install date-fns
```

## Notes
- Keep Supabase schema identical to web app
- Use same types from web where possible
- Mobile-first UX: less text, more icons
- WhatsApp sharing via `react-native-share` or native Linking
