# Review do frontend

## O que já funciona

- **Camadas de dados:** `api/axios.ts` → `services` → `hooks`, com `QueryClientProvider` em `App.tsx`. O autocomplete já usa TanStack Query com debounce e `placeholderData`.
- **Dados derivados:** `getPostosParaMapa` e `getPostosParaLista` ficam em `helpers/postos.ts` e são memoizados.
- **Busca por CNPJ ou cidade:** `detectarTipoBusca` escolhe o modo, e o botão de CNPJ só habilita com 14 dígitos.
- **Mapa:** `flyTo` suave ao trocar de cidade; marcador com ícone da bandeira; clique no mapa busca postos próximos.
- **Persistência:** o combustível escolhido fica no `localStorage`.

## Correções (bugs e dívida técnica)

1. ~~**Build quebrado por `baseUrl`**~~: ✅ `baseUrl` removido dos tsconfigs. O `tsc -b` agora mostra os erros de tipo que ele escondia (95 restantes, em 16 arquivos). Eles viram as tasks 8 e 11.
2. ~~**Filtro de bandeira grava a chave errada**~~: ✅ corrigido. O select lia `bandeira` e gravava `distribuidora`. A API não manda `bandeira`: `filtros.bandeiras` é montado a partir de `distribuidora`. Por isso o estado e o filtro usam `distribuidora` e a tela mostra o rótulo "Bandeira". (Uma primeira correção usou `bandeira` e escondia todos os postos; foi revertida.)
3. ~~**`axios` fora do `package.json`**~~: ✅ adicionado às dependências.
4. ~~**Hook duplicado e errado**~~: ✅ `usePostosQuery.ts` removido.
5. 🟡 **Busca fora da camada de hooks:** o service agora é a única porta para a API (inclusive `MapClick`), mas `SearchInput` ainda guarda loading e erro em `useState` em vez de `useMutation`. Fica como refatoração opcional.
6. ~~**Erros engolidos**~~: ✅ `SearchInput` e `MapClick` mostram mensagem (`role="alert"`) quando a API falha, e `cidade: null` não quebra mais a busca (o mapa vai para o primeiro posto).
7. ~~**Query string sem encode**~~: ✅ o service usa `params` do axios.
8. **Props sem tipo:** `SearchInput`, `Filters` e `TogglePostos` recebem props sem tipagem (any implícito). `setMode={() => setMode(prev => !prev)}` em `Filters` ignora o valor do `Switch`.
9. **`console.log` espalhados** em `MapExample` e `SearchInput`.
10. **Estado ruim em `MapExample`:** `geojson` e `loadMode` nunca recebem valor útil, e `filtros` é tipado como `Filtros[]` mas guarda um objeto.
11. 🟡 **Código morto:** `Autocomplete.tsx`, `Filter.tsx` e `SearchTabs.tsx` já foram removidos (✅). Pendente: `MapExample.tsx` tem muito código comentado e `Info2` em `helpers/postos.ts` parece sobra de teste. `SearchInput.tsx` tem 11 avisos de variável sem uso. O nome `MapExample` também é herança do exemplo do shadcn; `MapView` ou `Dashboard` diria melhor o que é.
12. ~~**Sem testes**~~: 🟡 Vitest configurado (`npm test`) com testes de `aplicarFiltros` e `getPostosParaLista`. Faltam `detectarTipoBusca` e a ordenação.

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
