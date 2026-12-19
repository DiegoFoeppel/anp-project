# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

PostosBR: a React 19 + TypeScript + Vite frontend that shows Brazilian gas stations (ANP/LPC fuel price data) on a MapLibre map with a sidebar for searching by city or CNPJ, filtering, and sorting by fuel price. UI text and domain terms are in Portuguese (posto = station, combustível = fuel, bandeira = brand, municipio = city).

## Commands

- `npm run dev` — Vite dev server
- `npm run build` — `tsc -b && vite build` (type-check is part of the build)
- `npm run lint` — oxlint (config in `.oxlintrc.json`)
- `npm test` — Vitest (`tests/`). Um teste só: `npx vitest run tests/postos.test.ts -t "nome"`.
- `npm run preview` — preview the production build

There is no lint gate in the build. Check types with `npx tsc -b`.

`spec.md` holds the product spec and acceptance criteria; `REVIEW.md` holds the code review and UI/UX suggestions. Update both as items get fixed. The backend lives in `../anp-backend` and has its own `spec.md`.

## Configuration

- `VITE_API_URL` (in `.env`) is the base URL of the backend API used by `src/api/axios.ts`.
- `@` alias maps to `src/` (set in `vite.config.ts`; mirrored in tsconfig).
- Tailwind v4 via `@tailwindcss/vite`; shadcn config in `components.json`. `src/components/ui/` holds shadcn/base-ui generated primitives (including a MapLibre `map.tsx` wrapper exposing `Map`, `MapControls`, `MapRef`).

## Architecture

- **Data layer** (`src/api/axios.ts` → `src/services/postosService.ts` → `src/hooks/*`): axios instance, service functions (`/api/postos/cidades`, `/api/lpc`, `/api/lpc/coordinates`, all using axios `params`), and TanStack Query hooks (only the city autocomplete uses one). Always go through the service, never call axios in components. `QueryClientProvider` is set up in `App.tsx`.
- **State**: whatever is shareable lives in the URL (`src/helpers/url.ts`, `src/hooks/useUrl.ts`): the search (city, CNPJ or point+radius), fuel, filters, sort and open station. Searches push a history entry; filters replace it. Server data comes from one query, `usePostosQuery`; don't copy it into component state.
- **Main screen** (`src/components/MapView.tsx`): derives everything from the URL and the query. Local state is only momentary (name search, picking a point, geolocation). `SearchInput` fetches through the same query options and only applies searches that return stations. Station details (`PostoDetails`) are a non-modal sheet, so the map stays usable.
- **Performance**: stations are a MapLibre GeoJSON source drawn on the canvas (`CamadaPostos`, chip images from `src/helpers/marcador.ts`), clustered above 300. Never render one DOM `MapMarker` per station; the list mounts cards in blocks of 50.
- **Nearby search**: `BuscaPerto` (sidebar) and `PontoDeBusca` (map), with `useLocalizacao`.
- **Formatting**: always use `formatarPreco`, `unidadeDoProduto` and `siglaDoProduto` from `src/helpers/functions.ts`.
- **Derived data** (`src/helpers/postos.ts`): `getPostosParaMapa` / `getPostosParaLista` apply the bairro/bandeira filters, compute `precoExibicao` for the selected fuel, and sort; they're memoized in `MapView`. Shared types are in `src/helpers/types.ts`; fuel types and misc helpers in `src/helpers/functions.ts`; brand logos in `src/helpers/logos.ts`.

## Known rough edges

See `REVIEW.md` for the full list. Code comments and identifiers are mostly in Portuguese. Highlights:

- The API returns `distribuidora` (not `bandeira`); the UI labels it "Bandeira" and filters on `distribuidora`. Resolve brand and logo only through `src/helpers/bandeiras.ts`; never use the LPC `bandeira` column (unreliable). Prices arrive as text (`"7,29"`); use `precoComoNumero` rather than `preco`. See `REVIEW.md`.

## Git workflow

- Write commit messages in English, following Conventional Commits (`feat:`, `fix:`, `test:`, `docs:`, `refactor:`, `chore:`), with an optional scope such as `fix(search): ...`.
- **Never commit right after implementing.** Finish the phase, run `npm test`, `npm run lint` and `npm run build` here plus `npm test` in `anp-backend` to check nothing broke, then stop and wait for the user to try it. Commit only after they say so: they usually want adjustments first, and committing early means rewriting history.
- Group commits by related change (e.g. several UI tweaks together). Don't split every tiny edit, such as an icon swap, and don't pack many unrelated features into one commit.
- Use a short imperative subject line (about 50 characters or fewer). When the change isn't obvious, add a body that says what changed and why.
- If a check fails because of the change, show the error (file and line), then fix it or report it.
- Don't commit `.env` or scratch/test files (throwaway components, sample data) unless asked.
- Only push when the user asks.
