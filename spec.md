# Spec — ANP Postos (frontend)

## Objetivo

Dashboard em mapa para consultar os postos de combustível do Brasil, a partir dos dados abertos da ANP. O usuário busca por cidade ou CNPJ, vê os postos no mapa e numa lista lateral, e compara preços do combustível escolhido.

O **LPC (Levantamento de Preços de Combustíveis)** cobre só parte dos postos. Os postos com LPC mostram preços; os demais aparecem apenas com dados cadastrais e localização. O backend (`anp-backend`) fornece os dados por uma API REST somente leitura. Este projeto é o frontend que a consome.

## Requisitos funcionais

| # | Requisito | Origem (API) |
|---|-----------|--------------|
| RF1 | Buscar cidade com autocomplete (a partir de 2 caracteres, com debounce). | `GET /api/postos/cidades?cidade=` |
| RF2 | Buscar postos por município + UF ou por CNPJ (14 dígitos). | `GET /api/lpc` |
| RF3 | Enquadrar no mapa os postos da cidade buscada (`fitBounds`), ignorando pontos muito distantes; com menos de dois pontos, centralizar na cidade. | `lat`/`lng` dos postos; campo `cidade` de `/api/lpc` |
| RF4 | Mostrar os postos no mapa com marcador da bandeira, e popup/detalhes com dados cadastrais e preços. | `postos[]` |
| RF5b | Destacar no mapa os preços mais baratos e mais caros da lista, mostrar média/menor/maior e, no posto, se o etanol compensa. | `postos[].precos` |
| RF5 | Listar os postos na lateral, ordenados por menor preço (padrão), maior preço, nome ou distância (com ponto marcado); avisar a data dos preços. | `postos[].precos` |
| RF6 | Escolher o combustível de preferência e lembrar a escolha entre visitas (`localStorage`). | — |
| RF7 | Filtrar por bairro e bandeira, usando as opções devolvidas pela API. | `filtros.bairros/bandeiras` |
| RF8 | Alternar entre todos os postos e só os postos com preço (LPC). | — |
| RF9 | Buscar postos perto de um ponto marcado no mapa (botão ou botão direito), com raio de 2, 5 ou 10 km, distância e ordem por distância ou preço. Também a partir da localização atual ("Perto de mim"). | `GET /api/lpc/coordinates` |
| RF10 | Mostrar a data de coleta do preço e formatar valores em R$. | `precos[].dataColeta`, `precoNumero` |

A busca, o combustível, os filtros, a ordem e o posto aberto ficam na URL: recarregar, voltar e compartilhar o link mantêm a tela.

## Requisitos não funcionais

- **Stack:** React 19, TypeScript, Vite, Tailwind v4, shadcn/base-ui, MapLibre GL, TanStack Query, axios.
- **Configuração:** a URL da API vem de `VITE_API_URL`. Nenhuma URL fixa no código.
- **Camadas:** componente → hook (TanStack Query) → service → `api` (axios). Componentes não chamam `axios` direto.
- **Integridade dos dados:** CNPJ e CEP são sempre `string`, para não perder zeros à esquerda.
- **Estados de tela:** toda busca tem estado de carregando, vazio e erro visíveis ao usuário.
- **Tipagem:** sem erro de `tsc -b`; props dos componentes tipadas (sem `any` implícito).
- **Desempenho:** busca com debounce; listas e marcadores derivados com `useMemo`.
- **Idioma:** interface em português; código e identificadores de domínio em português, como no backend.

## Fora de escopo

- Backend, banco e carga de dados (projeto `anp-backend`).
- Autenticação, usuários e favoritos.
- Edição de dados: o frontend só lê.
- Preços de postos fora do LPC: eles nunca terão preço.
- Previsão de preços e alertas.

## Critérios de aceite

1. Digitar 2 ou mais caracteres abre sugestões de cidade; escolher uma carrega os postos e move o mapa até ela.
2. Buscar um CNPJ de 14 dígitos carrega o posto correspondente; com menos dígitos o botão de busca fica desabilitado.
3. A lista lateral fica ordenada pelo preço do combustível escolhido, e postos sem esse preço vão para o fim.
4. Os filtros de bairro e bandeira afetam a lista e o mapa juntos.
5. Postos sem preço aparecem com os dados cadastrais e sem quebrar a tela.
6. Falha de rede ou 4xx/5xx da API mostra uma mensagem ao usuário, e a tela não fica travada.
7. O combustível escolhido persiste após recarregar a página.
8. `npx tsc -b`, `npm run lint` e `npm test` rodam sem erros.

## Status dos critérios de aceite

Legenda: ✅ atendido · 🟡 parcial · ⬜ pendente.

| # | Status | Observação |
|---|---|---|
| 1 | ✅ | `SearchInput` + `useCitiesQuery` |
| 2 | ✅ | botão desabilitado até 14 dígitos |
| 3 | 🟡 | ordenação em `getPostosParaLista`; conferir a posição dos postos sem preço |
| 4 | 🟡 | o filtro de bandeira grava a chave `distribuidora` no estado (ver REVIEW.md, item 2) |
| 5 | 🟡 | não verificado manualmente |
| 6 | ✅ | mensagem de erro na busca e na busca por raio; botão mostra "Buscando postos..." |
| 7 | ✅ | `localStorage` em `MapExample` |
| 8 | 🟡 | `baseUrl` e `axios` corrigidos; `tsc -b` ainda tem 95 erros de tipo (ver REVIEW.md) |
