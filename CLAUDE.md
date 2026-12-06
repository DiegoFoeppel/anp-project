# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

MapANP: a React 19 + TypeScript + Vite frontend that shows Brazilian gas stations (ANP/LPC fuel price data) on a MapLibre map with a sidebar for searching by city or CNPJ, filtering, and sorting by fuel price. UI text and domain terms are in Portuguese (posto = station, combustível = fuel, bandeira = brand, municipio = city).

## Commands

- `npm run dev` — Vite dev server
- `npm run build` — `tsc -b && vite build` (type-check is part of the build)
- `npm run lint` — oxlint (config in `.oxlintrc.json`)
- `npm run preview` — preview the production build

There is no test runner configured.

## Configuration

- `VITE_API_URL` (in `.env`) is the base URL of the backend API used by `src/api/axios.ts`.
- `@` alias maps to `src/` (set in `vite.config.ts`; mirrored in tsconfig).
- Tailwind v4 via `@tailwindcss/vite`; shadcn config in `components.json`. `src/components/ui/` holds shadcn/base-ui generated primitives (including a MapLibre `map.tsx` wrapper exposing `Map`, `MapControls`, `MapRef`).

## Architecture

- **Data layer** (`src/api/axios.ts` → `src/services/postosService.ts` → `src/hooks/*`): axios instance, plain service functions (`GET /api/postos/cidades?cidade=` and `GET /api/lpc<queryString>`), and TanStack Query hooks. `QueryClientProvider` is set up in `App.tsx`.
- **Main screen** (`src/components/MapExample.tsx`, exported as `MyMap`): the single stateful container. It owns postos, filters, selected city, fuel type (persisted in `localStorage` under `combustivel`), sort order, and a list/map `mode` toggle. It passes state/setters down to `SearchInput` (fetches postos and filter options), `Filters`, `RenderPostosList`, and the map (`MapContent`, `MapClick`, `PostoMarker`). `moveMap` uses `mapRef.flyTo`.
- **Derived data** (`src/helpers/postos.ts`): `getPostosParaMapa` / `getPostosParaLista` apply the bairro/bandeira filters, compute `precoExibicao` for the selected fuel, and sort; they're memoized in `MyMap`. Shared types are in `src/helpers/types.ts`; fuel types and misc helpers in `src/helpers/functions.ts`; brand logos in `src/helpers/logos.ts`.

## Known inconsistencies

- `axios` is imported but is not listed in `package.json` dependencies.
- `src/hooks/usePostosQuery.ts` exports a function named `useCitiesQuery` (duplicate of the one in `useCitiesQuery.ts`) whose `queryFn` is `getPostos` — it looks like a mis-named/unfinished hook. `MyMap` still fetches with `axios` directly rather than through these hooks, so the service/hook layer is only partially adopted.
