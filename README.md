# DishiSmart

Frontend for an AI-assisted nutritional formulation desk. The first demo is a school caterer mixing protein-enriched porridge from Kenyan staples.

## Stack

- Next.js (App Router)
- React + TypeScript
- Tailwind CSS

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

With `NEXT_PUBLIC_USE_MOCK=true` (default in `.env.example`) the app never calls a backend. It still runs the same request shape through `src/lib/mock/optimize.ts`.

## Environment

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend origin, e.g. `http://localhost:8000` |
| `NEXT_PUBLIC_USE_MOCK` | `true` forces the isolated mock. Omit or set `false` to try the live API first |

Copy `.env.example` to `.env.local` for local work. On Vercel, set the same keys in Project Settings → Environment Variables.

## API integration

All network calls live in `src/lib/api.ts`. Types live in `src/lib/types.ts`.

### `POST /optimize`

Request:

```json
{
  "product_name": "Protein-enriched porridge",
  "serving_size_g": 100,
  "servings": 300,
  "budget_kes": 25,
  "min_protein_g": 15,
  "ingredients": ["maize_flour", "sorghum_flour", "soy_flour", "green_grams"],
  "excluded_ingredients": [],
  "objective": "balanced"
}
```

The UI also sends optional `product_type`, `target_consumer`, `fibre_target_g`, and `calorie_target_kcal`. Extra fields can be ignored by the backend.

Expected response: `recommended_id` plus `formulations[]` with cost, protein, energy, fibre, budget utilization, batch cost, ingredient grams/%, and an explanation. See `OptimizeResponse` in `src/lib/types.ts`.

### `POST /copilot`

Used by the chat panel. Body: `{ message, current_request, last_result }`. Optional response fields: `reply`, `updated_request`, `result`.

If either endpoint is missing, `api.ts` falls back to the mock and still renders a result.

To swap mocks later, keep the types and replace the functions in `src/lib/mock/optimize.ts`.

## Demo flow

1. Edit the school porridge brief.
2. Tick available ingredients; mark others Out.
3. Choose lowest cost, highest protein, or balanced.
4. Optimize. The sheet fills from the API (or mock).
5. Compare the three candidate mixes.
6. Use copilot presets: reduce cost, increase protein, remove soy, scale to 300 servings, explain.

## Deploy

Vercel:

```bash
npx vercel
```

Set `NEXT_PUBLIC_API_URL` to the public backend URL. Until the backend is live, set `NEXT_PUBLIC_USE_MOCK=true`.

Any Node host:

```bash
npm run build
npm start
```

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```
