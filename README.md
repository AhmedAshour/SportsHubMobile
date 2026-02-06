# SportsHub Mobile App

React Native mobile app for SportsHub - sports event management with post-match settlement.

## Features

- 📅 Browse and join sports events
- ⚽ Multiple sport types (football, basketball, tennis, etc.)
- 💰 Payment tracking per player
- ✅ Post-match settlement (NEW)
  - Check off who actually attended
  - Auto-calculate split costs
  - One-tap WhatsApp share
- 🎨 Clean, modern UI with React Native Paper

## Tech Stack

- React Native + Expo
- TypeScript
- React Navigation
- Zustand (state management)
- Supabase (backend)
- React Native Paper (UI)

## Installation

```bash
# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Edit .env with your Supabase credentials

# Start development server
npm start
```

## Environment Variables

Create `.env` file:

```
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Post-Match Settlement Flow

1. After match ends, organizer opens event
2. Taps "End Match & Calculate Split"
3. Checks off who actually attended
4. Adjusts final cost if needed
5. Taps "Complete & Share"
6. WhatsApp message auto-generated with:
   - Total cost
   - Attended count
   - Amount per person
   - Paid/unpaid status
   - PayPal link

## Project Structure

```
SportsHubMobile/
├── src/
│   ├── api/           # Supabase API calls
│   ├── components/    # Reusable UI components
│   ├── screens/       # Screen components
│   ├── navigation/    # Navigation setup
│   ├── store/         # Zustand stores
│   ├── hooks/         # Custom hooks
│   ├── utils/         # Helper functions
│   ├── types/         # TypeScript types
│   └── constants/     # App constants
├── assets/            # Images, fonts
├── App.tsx           # Entry point
└── PLAN.md           # Implementation plan
```

## New Features (vs Web App)

- **Post-Match Settlement**: Handle real attendance vs signups
- **Native Share**: WhatsApp integration via native share sheet
- **Offline Support**: Work without internet (coming soon)
- **Push Notifications**: Reminders for upcoming events (coming soon)

## License

MIT