# PostosBR — frontend

Dashboard em mapa para consultar os postos de combustível do Brasil com os dados abertos da ANP. Busque por cidade ou CNPJ, veja os postos no mapa e numa lista lateral, e compare os preços do combustível escolhido.

Os postos cobertos pelo **LPC (Levantamento de Preços de Combustíveis)** mostram preços. Os demais aparecem só com dados cadastrais e localização.

Este projeto é o frontend. Os dados vêm da API do projeto `anp-backend` (Express + PostgreSQL/PostGIS).

## Stack

React 19, TypeScript, Vite, Tailwind v4, shadcn/base-ui, MapLibre GL, TanStack Query e axios.

## Como rodar

1. Suba o backend (`anp-backend`, porta 8001 por padrão).
2. Instale as dependências: `npm install`.
3. Copie `.env.example` para `.env` e ajuste a URL da API, se precisar:

   ```
   VITE_API_URL=http://localhost:8001
   ```

4. Inicie o servidor de desenvolvimento: `npm run dev`.

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | servidor de desenvolvimento (Vite) |
| `npm run build` | `tsc -b` + build de produção |
| `npm run lint` | oxlint |
| `npm run preview` | serve o build de produção |

## Estrutura

- `src/api`, `src/services`, `src/hooks`: axios, chamadas à API e hooks do TanStack Query.
- `src/components/MapView.tsx`: tela principal, dona do estado (postos, filtros, combustível, cidade).
- `src/helpers/postos.ts`: filtros, preço de exibição e ordenação da lista e do mapa.
- `src/components/ui`: componentes shadcn e o wrapper do MapLibre.

## Documentação do projeto

- [`spec.md`](spec.md): objetivo, requisitos, critérios de aceite e o status de cada um.
- [`REVIEW.md`](REVIEW.md): revisão do código, o que já foi corrigido e sugestões de UI/UX.
- [`CLAUDE.md`](CLAUDE.md): guia para o Claude Code (comandos, arquitetura e regras de commit).
