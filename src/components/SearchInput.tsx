import { useRef, useState } from "react";
import { LoaderCircle, Search } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { InputGroupAddon } from "@/components/ui/input-group";
import { useDebounce } from "@/hooks/useDebounce";
import { useCitiesQuery } from "@/hooks/useCitiesQuery";
import { opcoesDaBusca } from "@/hooks/usePostosQuery";
import { detectarTipoBusca, formatarCnpj } from "@/helpers/functions";
import type { CidadeOption2 } from "@/helpers/types";
import type { Busca } from "@/helpers/url";

type SearchInputProps = {
  // só é chamado quando a busca tem resultado
  onBuscar: (busca: Busca) => void;
};

type Opcao = { label: string; busca: Busca };

export function SearchInput({ onBuscar }: SearchInputProps) {
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const debouncedSearchTerm = useDebounce(query, 500);
  const [loadingBusca, setLoadingBusca] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const destacada = useRef<Opcao | undefined>(undefined);

  const {
    data: cidades = [],
    isLoading: carregandoCidades,
    isError: erroCidades,
  } = useCitiesQuery(debouncedSearchTerm);

  const ehCnpj = detectarTipoBusca(query) === "cnpj";
  const digitos = query.replace(/\D/g, "");
  // com menos de 2 letras não mostra sugestões antigas
  const poucasLetras = query.trim().length < 2;

  let opcoes: Opcao[] = [];
  if (ehCnpj) {
    if (digitos.length === 14) {
      opcoes = [
        {
          label: `Buscar o CNPJ ${formatarCnpj(digitos)}`,
          busca: { tipo: "cnpj", cnpj: digitos },
        },
      ];
    }
  } else if (!poucasLetras) {
    opcoes = (cidades as CidadeOption2[]).map(({ municipio, uf }) => ({
      label: `${municipio} - ${uf}`,
      busca: { tipo: "cidade", municipio, uf },
    }));
  }

  const vazio = ehCnpj
    ? `Digite os 14 dígitos do CNPJ (${digitos.length}/14).`
    : poucasLetras
      ? "Digite pelo menos 2 letras."
      : erroCidades
        ? "Não foi possível buscar as cidades."
        : carregandoCidades
          ? "Buscando cidades..."
          : "Nenhuma cidade encontrada.";

  const buscar = async (busca: Busca) => {
    setLoadingBusca(true);
    setErro(null);

    try {
      // fica no cache, e a tela usa a mesma resposta
      const data = await queryClient.fetchQuery(opcoesDaBusca(busca));

      // sem resultado, mantém o que já estava na tela e avisa
      if (data.postos.length === 0) {
        setErro("Nenhum posto encontrado.");
        return;
      }

      onBuscar(busca);
      setQuery("");
    } catch {
      setErro("Não foi possível carregar os postos. Tente novamente.");
    } finally {
      setLoadingBusca(false);
    }
  };

  return (
    <div className='flex flex-col gap-2'>
      {/* quem filtra é o servidor, por isso `filter={null}` ("são" x "SAO") */}
      <Combobox
        items={opcoes}
        filter={null}
        autoHighlight
        onItemHighlighted={(opcao: Opcao | undefined) => {
          destacada.current = opcao;
        }}
        value={null}
        inputValue={query}
        onInputValueChange={(valor, detalhes) => {
          // só o que a pessoa digita; fechar a lista não apaga o texto
          if (detalhes.reason === "input-change") setQuery(valor);
        }}
        onValueChange={(opcao: Opcao | null) => {
          if (opcao) buscar(opcao.busca);
        }}
      >
        <ComboboxInput
          className='w-full'
          placeholder='Cidade ou CNPJ'
          aria-label='Pesquisar postos por cidade ou CNPJ'
          aria-busy={loadingBusca}
          disabled={loadingBusca}
          showTrigger={false}
          onKeyDown={(e) => {
            // as sugestões chegam depois de digitar, ainda sem destaque:
            // Enter escolhe a primeira, se ela for do texto atual
            const atual = ehCnpj || debouncedSearchTerm === query;
            if (e.key === "Enter" && !destacada.current && atual && opcoes[0]) {
              e.preventDefault();
              buscar(opcoes[0].busca);
            }
          }}
        >
          <InputGroupAddon>
            {loadingBusca ? (
              <LoaderCircle className='animate-spin' />
            ) : (
              <Search />
            )}
          </InputGroupAddon>
        </ComboboxInput>
        <ComboboxContent>
          <ComboboxEmpty>{vazio}</ComboboxEmpty>
          <ComboboxList>
            {(opcao: Opcao) => (
              <ComboboxItem key={opcao.label} value={opcao}>
                {opcao.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      {erro && (
        <p role='alert' className='text-sm text-destructive'>
          {erro}
        </p>
      )}
    </div>
  );
}
