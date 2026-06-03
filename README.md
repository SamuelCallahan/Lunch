# Lunch

Lunch is a private family app for deciding what to eat, remembering lunches that worked, saving new lunch ideas, and building a shared grocery list.

This project is pinned to Expo SDK 54 so it can run in the normal App Store version of Expo Go on family iPhones and iPads. Newer Expo SDKs can be used later with TestFlight, EAS Go, or a custom development build.

## Run Locally

```sh
npm install
npx expo start --host lan --clear
```

Scan the Expo QR code with Expo Go on an iPhone or iPad. Without Supabase keys, the app runs in demo mode and saves data locally on the device.

## Supabase Setup

1. Create a Supabase project.
2. Open the SQL editor and run `supabase/schema.sql`.
3. Copy `.env.example` to `.env`.
4. Add your project URL and anon key:

```sh
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-or-anon-key
```

5. Restart Expo.
6. Sign in once from each family email.
7. In Supabase SQL editor, approve each family member:

```sql
insert into public.family_members (user_id)
select id from auth.users where email = 'person@example.com';
```

## Distribution

Use Expo Go while developing. For installation on all family iPhones and iPads without the dev server, create an Expo account, enroll in the Apple Developer Program, then use EAS Build and TestFlight.

Useful commands once those accounts exist:

```sh
npx eas login
npx eas build:configure
npx eas build --platform ios
```

## What Is Implemented

- Five-tab app: Inspiration, Log Lunch, Ideas, Groceries, Profile.
- Camera and photo-library selection for lunch logs and ideas.
- Per-person ratings with family averages.
- Meal ideas with ingredients that can be added to the shared grocery list.
- Supabase Auth, Postgres, Storage-ready data layer.
- Local demo mode for trying the app before cloud setup.
