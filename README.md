# PACT

**The Habit App Built on Social Contracts**

Pact is a social habit accountability app where two people (or a small group) create shared habits tied to a social contract. Unlike solo habit trackers, Pact's core mechanic is that breaking a habit lets someone else down — which is the most powerful behavioral driver for consistency.

## Core User Flow

1. User signs up and creates a Pact (habit + partner invite + optional consequence)
2. Partner accepts via link or code
3. Both receive daily check-in notifications
4. Either person taps **Done** for each habit — both can see each other's status in real time
5. If either misses, the shared streak resets (a **Grace Token** can protect it once/month)
6. Weekly summary shows streak health, completion rates, and encouragement

## Tech Stack

- **Frontend:** React Native (Expo) — single codebase for iOS + Android
- **Backend:** Supabase — auth, real-time database, push notifications via Edge Functions
- **Notifications:** Expo Push Notifications + Supabase triggers
- **Payments:** RevenueCat — iOS + Android subscriptions
- **Analytics:** PostHog (free tier)

## Project Setup

```bash
npm install
cp .env.example .env   # Add your Supabase URL and anon key
npx expo start
```

## Database

See `supabase_schema.sql` for the full schema (profiles, pacts, habits, check_ins, streaks, nudges).
