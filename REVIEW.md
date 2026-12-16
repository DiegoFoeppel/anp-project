# Review do frontend

## O que já funciona

- **Camadas de dados:** `api/axios.ts` → `services` → `hooks`, com `QueryClientProvider` em `App.tsx`. O autocomplete já usa TanStack Query com debounce e `placeholderData`.
- **Dados derivados:** `getPostosParaMapa` e `getPostosParaLista` ficam em `helpers/postos.ts` e são memoizados.
- **Busca por CNPJ ou cidade:** `detectarTipoBusca` escolhe o modo, e o botão de CNPJ só habilita com 14 dígitos.
- **Mapa:** `flyTo` suave ao trocar de cidade; marcador com ícone da bandeira; clique no mapa busca postos próximos.
- **Persistência:** o combustível escolhido fica no `localStorage`.

## Correções (bugs e dívida técnica)

1. ~~**Build quebrado**~~: ✅ `baseUrl` removido e os 114 erros de tipo corrigidos. `npm run build` passa.
2. ~~**Filtro de bandeira grava a chave errada**~~: ✅ corrigido. O select lia `bandeira` e gravava `distribuidora`. A API não manda `bandeira`: `filtros.bandeiras` é montado a partir de `distribuidora`. Por isso o estado e o filtro usam `distribuidora` e a tela mostra o rótulo "Bandeira". (Uma primeira correção usou `bandeira` e escondia todos os postos; foi revertida.)
3. ~~**`axios` fora do `package.json`**~~: ✅ adicionado às dependências.
4. ~~**Hook duplicado e errado**~~: ✅ `usePostosQuery.ts` removido.
5. 🟡 **Busca fora da camada de hooks:** o service agora é a única porta para a API (inclusive `MapClick`), mas `SearchInput` ainda guarda loading e erro em `useState` em vez de `useMutation`. Fica como refatoração opcional.
6. ~~**Erros engolidos**~~: ✅ `SearchInput` e `MapClick` mostram mensagem (`role="alert"`) quando a API falha, e `cidade: null` não quebra mais a busca (o mapa vai para o primeiro posto).
7. ~~**Query string sem encode**~~: ✅ o service usa `params` do axios.
8. ~~**Props sem tipo**~~: ✅ todas as props estão tipadas e `npx tsc -b` passa sem erros (eram 114). `Filters` passa `setMode` direto ao `Switch`.
9. ~~**`console.log` espalhados**~~: ✅ removidos de `MapExample` e `SearchInput`.
10. ~~**Estado ruim em `MapExample`**~~: ✅ `geojson`, `loadMode` e imports sem uso removidos; `filtros` agora é `Filtros`. A ordem da lista é a constante `MENOR_PRECO` até existir um controle na tela.
11. ~~**Código morto**~~: ✅ componentes sem uso, `Info2`, código comentado de `helpers/postos.ts`, `usePostosQuery.ts` e variáveis sem uso removidos. Resta código comentado em `MapExample.tsx` e `RenderPostosList.tsx`, e o nome `MapExample` (herança do exemplo do shadcn; `MapView` diria melhor).
12. ~~**Sem testes**~~: 🟡 Vitest configurado (`npm test`) com testes de `aplicarFiltros` e `getPostosParaLista`. Faltam `detectarTipoBusca` e a ordenação.

## Corrigido depois

- ✅ Primeira visita sem preços: o combustível começa em Gasolina Comum.
- ✅ Busca com acento: o `cmdk` filtrava de novo os resultados do servidor (`shouldFilter={false}`).

- ✅ Revisão de consistência: formato de preço e unidade, busca por CNPJ, mensagens de vazio, filtros limpos a cada busca, busca por nome também no mapa, detalhes sem blur, textos em português. `MapExample` virou `MapView` e `PostoMarker` foi removido.

- ✅ Painel do posto com hierarquia (preço em destaque e idade da coleta, endereço, CNPJ, copiar, "Como chegar") e botão para limpar a busca por nome.

## Sugestões de UI/UX (para você decidir, nada disso foi aplicado)

1. **Feedback de carregamento e erro:** hoje a busca não mostra nada enquanto espera. Um skeleton na lista, um spinner no botão e um aviso de erro ("Não foi possível carregar os postos. Tentar de novo") resolvem a maior lacuna da experiência.
2. **Estado vazio na lateral:** antes da primeira busca a barra fica quase vazia. Uma frase do tipo "Busque uma cidade ou CNPJ para ver os postos" e uma busca inicial mais visível ajudam. Hoje o mapa abre fixo em Fortaleza, sem relação com o que o usuário buscou.
3. **Campo de busca visível:** trocar o botão "Pesquisar postos" (que abre um diálogo) por um input com autocomplete direto na lateral. É um passo a menos e fica mais claro que dá para buscar por cidade ou CNPJ. Pode manter o atalho `Ctrl+K` do diálogo.
4. **Destaque do mais barato:** na lista, marcar o menor preço (selo "Mais barato") e mostrar a diferença para a média da cidade. É o dado que o usuário mais quer.
5. **Preço no marcador:** mostrar o preço do combustível escolhido no pin (ou numa etiqueta ao lado), com cor verde → vermelho conforme o preço. Hoje o mapa só mostra a bandeira, então não dá para comparar sem abrir cada posto.
6. **Lista e mapa ligados:** clicar num item da lista abre o popup do marcador, e passar o mouse no item destaca o pin. O `moveMap` já existe, falta ligar a seleção.
7. **Filtro por bandeira com logos:** já existe `logos.ts`, então o select de bandeira poderia mostrar o ícone. Um botão "Limpar filtros" e um contador de resultados ("23 postos") também ajudam.
8. **Dados do preço:** mostrar "atualizado em dd/mm" por preço (`formatarDataBR` já existe) e avisar quando o preço tem mais de 2 semanas. Também formatar como `R$ 7,29` de forma consistente.
9. **Painel no celular:** a lateral fixa de 380 px ocupa a tela toda no celular. Em telas pequenas, usar um painel inferior (o `Sheet` do shadcn já está no projeto) que sobe sobre o mapa.
10. **Acessibilidade:** `aria-label` nos botões só com ícone, foco visível no diálogo de busca e contraste das cores de bandeira/produto.
11. **Busca por "Pesquisar nesta área":** botão no mapa que busca postos na região visível, usando o endpoint de coordenadas ou o `bbox` do `/geojson`. Dá uma navegação mais natural que clicar num ponto.

## Também corrigido (fora da lista original)

- ✅ **Lista sem ordenação:** a ordenação de `getPostosParaLista` estava comentada. Agora ordena do menor preço (padrão), com postos sem preço no fim, e aceita `MAIOR_PRECO` e `NOME`. Ainda não há controle na tela para trocar a ordem (ver sugestão de UI/UX).
- ✅ **URL fixa em `MapClick`:** chamava `http://localhost:8001` direto e ignorava `VITE_API_URL`. Agora usa `getPostosPorCoordenadas` do service.
- ✅ **Preço como texto:** a API manda `preco` como texto com vírgula (`"7,29"`) e `precoNumero`. O frontend usava o texto cru, então a ordenação daria `NaN`. `precoComoNumero` usa `precoNumero` e, na falta dele, converte o texto. `PostoItem` mostra `R$ 7,29` ou "Indisponível".
- ✅ **Formato da API:** o tipo `Info` agora reflete `GET /api/lpc` (`codigoSimp`, campos anuláveis, sem `bandeira`/`nome`). A data de coleta da lista vem do preço do combustível escolhido, e não mais de `posto.dataColeta`.
- ✅ **Postos sem coordenada** não vão mais para o mapa nem quebram o `flyTo`.

## Pendências novas

1. ~~**Logo da bandeira inconsistente**~~: ✅ `helpers/bandeiras.ts` é a fonte única (`chaveBandeira`, `logoDaBandeira`, `isBandeiraBranca`), usada pelo mapa e pela lista. Aceita `RAIZEN MIME` como `RAIZEN`, sem confundir `ALESAT` com `ALE`. Veja "Bandeira x distribuidora" abaixo.
2. **Marcadores sem limite:** `MapContent` desenha um marcador por posto filtrado. Para cidades grandes convém renderizar só os postos dentro da área visível ou usar `MapClusterLayer`.
3. **Ordem sem controle:** a lista usa `MENOR_PRECO` fixo. `getPostosParaLista` já aceita `MAIOR_PRECO` e `NOME`; falta o seletor na tela.
4. **Busca com `useMutation`:** ver item 5 da lista de correções.
5. **Bundle de 1,5 MB:** o `vite build` avisa do tamanho. Dá para separar o MapLibre com `import()` dinâmico.

## Backend (`anp-backend`): endpoints necessários?

Nenhum endpoint novo é necessário para os requisitos atuais: `/api/postos/cidades`, `/api/lpc` e `/api/lpc/coordinates` cobrem RF1 a RF9. Pontos a considerar, nada feito lá:

- `/api/lpc` não tem paginação, e a busca só por UF devolveria o estado inteiro.
- `/api/lpc/coordinates` devolve os filtros e o `totalPostos`, mas o frontend ainda não usa o `totalPostos`.
- `/api/postos/geojson` (com `bbox`) não traz preços, então não serve ainda para "Pesquisar nesta área" (sugestão 11). Seria preciso um endpoint por `bbox` com preços.
- O backend não manda `bandeira` nem `nome`; só `distribuidora`. A UI chama isso de "Bandeira".

## Bandeira x distribuidora (dados reais do banco)

- `postos_via_api.distribuidora` (cadastro de revendedores) cobre todos os postos e usa nomes curtos: `BANDEIRA BRANCA` (22 mil), `VIBRA`, `IPIRANGA`, `RAIZEN`, `ALE`, `SP`, `RAIZEN MIME`... **É a fonte confiável**, e a única que a API manda.
- `precos_lpc.bandeira` só existe para postos do LPC e não serve como bandeira do posto: as linhas de GLP trazem a marca do gás (`ULTRAGAZ`, `LIQUIGÁS`...), e 261 CNPJs têm mais de uma bandeira. Há também divergências com o cadastro (ex.: 36 postos `VIBRA` com bandeira `LIQUIGÁS`).
- Por isso o frontend usa só `distribuidora`, e "Bandeira" é apenas o rótulo na tela. O campo `bandeira` morto saiu do tipo `Info`.
- Sem logo no projeto para `RODOIL`, `CHARRUA`, `SABBÁ` e outras (aparece o ícone de combustível). Para `BANDEIRA BRANCA` o ícone genérico é o certo. Basta adicionar o arquivo em `src/assets`, em `helpers/logos.ts` e na tabela `LOGOS` de `helpers/bandeiras.ts`.
- No backend, `getByFilter`/`filtros.distribuidoras` em `lpcController` (rota `/teste`) ainda usa a tabela legada `postos`, com outro formato. Vale unificar quando o item 11 do review do backend for resolvido.
