import { Button } from "@/components/ui/button";
import { useState, type Dispatch, type SetStateAction } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { getPostos } from "@/services/postosService";
import { detectarTipoBusca } from "@/helpers/functions";

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import type {
  Cidade,
  CidadeOption,
  Filtros,
  Info,
  Props,
} from "@/helpers/types";
import { useCitiesQuery } from "@/hooks/useCitiesQuery";

type SearchInputProps = {
  setPostos: Dispatch<SetStateAction<Info[]>>;
  setFiltros: Dispatch<SetStateAction<Filtros>>;
  setCidade: Dispatch<SetStateAction<Cidade | null>>;
  moveMap: (lng: number, lat: number, zoom?: number) => void;
  query: string;
  setQuery: Dispatch<SetStateAction<string>>;
};

export function SearchInput({
  setPostos,
  setFiltros,
  setCidade,
  moveMap,
  query,
  setQuery,
}: SearchInputProps) {
  const debouncedSearchTerm = useDebounce(query, 500);
  const tipo = detectarTipoBusca(query);
  const [open, setOpen] = useState(false);
  const [loadingBusca, setLoadingBusca] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const {
    data: cidades = [],
    isLoading: carregandoCidades,
    isError: erroCidades,
  } = useCitiesQuery(debouncedSearchTerm);

  const opcoes: CidadeOption[] = cidades.map(
    (c: { municipio: string; uf: string }) => ({
      municipio: c.municipio,
      uf: c.uf,
      label: `${c.municipio} - ${c.uf}`,
      value: `${c.municipio}-${c.uf}`,
    }),
  );

  const onSubmit = async ({ municipio, uf, cnpj }: Props) => {
    setLoadingBusca(true);
    setErro(null);

    try {
      const data = await getPostos(cnpj ? { cnpj } : { municipio, uf });

      setPostos(data.postos);
      setFiltros(data.filtros);
      setCidade(data.cidade);

      // a API devolve cidade: null quando não consegue localizar o município
      const alvo = [data.cidade, ...data.postos].find(
        (p) => p && p.lat !== null && p.lng !== null,
      );
      if (alvo && alvo.lat !== null && alvo.lng !== null) {
        moveMap(alvo.lng, alvo.lat);
      }

      setQuery("");
    } catch {
      setErro("Não foi possível carregar os postos. Tente novamente.");
    } finally {
      setLoadingBusca(false);
    }
  };

  const handleSelect = (opcao: CidadeOption) => {
    setOpen(false);
    onSubmit({ municipio: opcao.municipio, uf: opcao.uf });
  };

  const cnpjCompleto = query.replace(/\D/g, "").length === 14;

  return (
    <div className='flex flex-col gap-4'>
      <Button
        onClick={() => setOpen(true)}
        variant='outline'
        className='w-full my-2'
        disabled={loadingBusca}
      >
        {loadingBusca ? "Buscando postos..." : "Pesquisar postos"}
      </Button>
      {erro && (
        <p role='alert' className='text-sm text-destructive'>
          {erro}
        </p>
      )}
      <CommandDialog open={open} onOpenChange={setOpen}>
        {/* quem filtra é o servidor; o filtro do cmdk descartaria "são" x "SAO" */}
        <Command shouldFilter={false}>
          <CommandInput
            placeholder='Digite o nome de uma cidade...'
            value={query}
            onValueChange={(value) => setQuery(value)}
          />
          <CommandList>
            {tipo === "texto" && (
              <>
                <CommandEmpty>
                  {erroCidades
                    ? "Não foi possível buscar as cidades."
                    : carregandoCidades
                      ? "Buscando cidades..."
                      : "Nenhuma cidade encontrada."}
                </CommandEmpty>
                {/* sem o filtro do cmdk, um grupo vazio ainda mostraria o título */}
                {opcoes.length > 0 && (
                  <CommandGroup heading='Cidades'>
                    {opcoes.map((opcao) => (
                      <CommandItem
                        key={opcao.value}
                        value={opcao.value}
                        onSelect={() => handleSelect(opcao)}
                      >
                        {opcao.label}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}
              </>
            )}

            {tipo === "cnpj" && (
              <CommandGroup heading='CNPJ'>
                <CommandItem
                  disabled={!cnpjCompleto}
                  onSelect={() => onSubmit({ cnpj: query.replace(/\D/g, "") })}
                >
                  {cnpjCompleto
                    ? `Buscar posto com CNPJ ${query}`
                    : `Digite os 14 dígitos do CNPJ... (${query.replace(/\D/g, "").length}/14)`}
                </CommandItem>
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </CommandDialog>
    </div>
  );
}

{
  /* <Label htmlFor='sheet-demo-name'>Municipio</Label> */
}
{
  /* <Input
        id='sheet-demo-name'
        placeholder='Pesquise pela Cidade ou pelo CPNJ'
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      /> */
}

{
  /* <p>{query}</p>
      <p>{selectedCity?.municipio}</p> */
}

{
  /* <Button
        type='submit'
        onClick={onSubmit}
        className='w-full my-2'
        disabled={!selectedCity}
      >
        Pesquisar
      </Button> */
}
