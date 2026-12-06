# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

MapANP: a React 19 + TypeScript + Vite frontend that shows Brazilian gas stations (ANP/LPC fuel price data) on a MapLibre map with a sidebar for searching by city or CNPJ, filtering, and sorting by fuel price. UI text and domain terms are in Portuguese (posto = station, combustível = fuel, bandeira = brand, municipio = city).

## Commands

- `npm run dev` — Vite dev server
- `npm run build` — `tsc -b && vite build` (type-check is part of the build)
- `npm run lint` — oxlint (config in `.oxlintrc.json`)
- `npm test` — Vitest (`tests/`). Um teste só: `npx vitest run tests/postos.test.ts -t "nome"`.
- `npm run preview` — preview the production build

There is no lint gate in the build. Check types with `npx tsc -b` (currently fails on a deprecated `baseUrl`, see `REVIEW.md`).

`spec.md` holds the product spec and acceptance criteria; `REVIEW.md` holds the code review and UI/UX suggestions. Update both as items get fixed. The backend lives in `C:\Programming\anp-backend` and has its own `spec.md`.

## Configuration

- `VITE_API_URL` (in `.env`) is the base URL of the backend API used by `src/api/axios.ts`.
- `@` alias maps to `src/` (set in `vite.config.ts`; mirrored in tsconfig).
- Tailwind v4 via `@tailwindcss/vite`; shadcn config in `components.json`. `src/components/ui/` holds shadcn/base-ui generated primitives (including a MapLibre `map.tsx` wrapper exposing `Map`, `MapControls`, `MapRef`).

## Architecture

- **Data layer** (`src/api/axios.ts` → `src/services/postosService.ts` → `src/hooks/*`): axios instance, service functions (`/api/postos/cidades`, `/api/lpc`, `/api/lpc/coordinates`, all using axios `params`), and TanStack Query hooks (only the city autocomplete uses one). Always go through the service, never call axios in components. `QueryClientProvider` is set up in `App.tsx`.
- **Main screen** (`src/components/MapExample.tsx`, exported as `MyMap`): the single stateful container. It owns postos, filters, selected city, fuel type (persisted in `localStorage` under `combustivel`), sort order, and a list/map `mode` toggle. It passes state/setters down to `SearchInput` (fetches postos and filter options), `Filters`, `RenderPostosList`, and the map (`MapContent`, `MapClick`, `PostoMarker`). `moveMap` uses `mapRef.flyTo`.
- **Derived data** (`src/helpers/postos.ts`): `getPostosParaMapa` / `getPostosParaLista` apply the bairro/bandeira filters, compute `precoExibicao` for the selected fuel, and sort; they're memoized in `MyMap`. Shared types are in `src/helpers/types.ts`; fuel types and misc helpers in `src/helpers/functions.ts`; brand logos in `src/helpers/logos.ts`.

## Known rough edges

See `REVIEW.md` for the full list. Code comments and identifiers are mostly in Portuguese. Highlights:

- `SearchInput` calls the service directly and keeps loading/error in local state instead of a TanStack Query mutation. The API returns `distribuidora` (not `bandeira`); the UI labels it "Bandeira" and filters on `distribuidora`. Resolve brand and logo only through `src/helpers/bandeiras.ts`; never use the LPC `bandeira` column (unreliable). Prices arrive as text (`"7,29"`); use `precoComoNumero` rather than `preco`. See `REVIEW.md`.

## Git workflow

- Write commit messages in English, following Conventional Commits (`feat:`, `fix:`, `test:`, `docs:`, `refactor:`, `chore:`), with an optional scope such as `fix(search): ...`.
- Keep commits small and focused: one logical change per commit, never one big commit. Split unrelated changes (code, tests, docs, config) into separate commits and stage only the files for that change.
- Use a short imperative subject line (about 50 characters or fewer). When the change isn't obvious, add a body that says what changed and why.
- Before every commit, run `npm test` and `npm run lint`, plus `npx tsc -b` when touching types. If they fail because of the change, don't commit: show the error (file and line), then fix it or report it to the user. Pre-existing failures listed in `REVIEW.md` don't block docs-only commits.
- Don't commit `.env` or scratch/test files (throwaway components, sample data) unless asked.
- Only commit or push when the user asks.
