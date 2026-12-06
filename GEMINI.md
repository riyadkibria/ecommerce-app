# Project Instructions: Ecommerce App

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **State/Database:** Supabase (Auth & Database)
- **Styling:** Tailwind CSS 4
- **Utilities:** `tsx` for scripts, `dotenv`

## Key Directories

- `app/`: Application logic, routes, and Server Actions.
  - `app/actions/`: Server Actions for auth, products, cart, etc.
  - `app/api/`: API route handlers.
- `components/`: Shared UI components organized by feature (auth, cart, products).
- `lib/`: Core library configurations (Supabase client, RedX, SSLCommerz).
- `scripts/`: Utility scripts for data migration and synchronization.
- `types/`: Global TypeScript type definitions.

## Commands

- **Development:** `npm run dev`
- **Build:** `npm run build`
- **Linting:** `npm run lint`
- **Data Import:** `npm run import-products`, `npm run import-redx`

## Strict Code Editing Rules

1. **Safety First:** Never introduce code that exposes secrets or API keys.
2. **Conventions:** Follow existing patterns for Server Actions and Supabase client usage.
3. **Types:** Maintain strict TypeScript types. Do not use `any`.
4. **Server Components:** Prefer Server Components and Server Actions unless client-side interactivity is explicitly required.
5. **No Suppression:** Do not suppress linting or TypeScript errors without explicit justification.
6. **Testing:** Verify changes by running `npm run build` or `npm run lint` to ensure no regressions.
7. **Modifications:** Before modifying core logic in `lib/`, verify its impact across the `app/` directory.

# 
