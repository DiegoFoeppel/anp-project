import { useMemo, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { Map, MapControls, type MapRef } from "@/components/ui/map";
import { COMBUSTIVEL_PADRAO, tiposCombustiveis } from "@/helpers/functions";
import {
  filtrarPorNome,
  getPostosParaLista,
  getPostosParaMapa,
} from "@/helpers/postos";
import type { Cidade, Filtros, Info } from "@/helpers/types";
import type { BuscaPostosResponse } from "@/services/postosService";
import { Filters } from "./Filters";
import MapClick from "./MapClick";
import MapContent from "./MapContent";
import { PostoDetails } from "./PostoDetails";
import RenderPostosList from "./RenderPostosList";
import { SearchInput } from "./SearchInput";
import { SelectSimples } from "./Select";

const SEM_FILTROS = { bairro: "", distribuidora: "" };
// largura do painel de detalhes, para o posto não ficar escondido atrás dele
const LARGURA_DETALHES = 384;

export function MapView() {
  const [mode, setMode] = useState(false);
  const [postos, setPostos] = useState<Info[]>([]);
  const [filtros, setFiltros] = useState<Filtros>({
    bairros: [],
    bandeiras: [],
  });
  const [cidade, setCidade] = useState<Cidade | null>(null);
  const [buscaNome, setBuscaNome] = useState("");
  const [selecionado, setSelecionado] = useState<Info | null>(null);
  // sem controle na tela ainda: a lista sai do menor para o maior preço
  const ordem = "MENOR_PRECO";

  const [combustivel, setCombustivel] = useState(() => {
    return localStorage.getItem("combustivel") || COMBUSTIVEL_PADRAO;
  });

  const [multipleFilters, setMultipleFilters] = useState(SEM_FILTROS);

  const postosPorNome = useMemo(
    () => filtrarPorNome(postos, buscaNome),
    [postos, buscaNome],
  );

  const postosParaMapa = useMemo(
    () => getPostosParaMapa(postosPorNome, multipleFilters, combustivel, mode),
    [postosPorNome, multipleFilters, combustivel, mode],
  );

  const postosParaLista = useMemo(
    () =>
      getPostosParaLista(postosPorNome, combustivel, multipleFilters, ordem, mode),
    [postosPorNome, combustivel, multipleFilters, ordem, mode],
  );

  const mapRef = useRef<MapRef>(null);

  const moveMap = (lng: number, lat: number, zoom = 12, offsetX = 0) => {
    mapRef.current?.flyTo({
      center: [lng, lat],
      zoom,
      offset: [offsetX, 0],
      pitch: 45,
      bearing: 0,
      duration: 3000,
      essential: true,
    });
  };

  const aplicarResultado = (data: BuscaPostosResponse, porCnpj: boolean) => {
    setPostos(data.postos);
    setFiltros(data.filtros);
    setCidade(data.cidade);
    setMultipleFilters(SEM_FILTROS);
    setBuscaNome("");
    setSelecionado(null);

    // busca por CNPJ vai até o posto; busca por cidade, até a cidade
    const posto = data.postos.find((p) => p.lat !== null && p.lng !== null);
    const alvo = porCnpj ? posto : (data.cidade ?? posto);
    if (alvo && alvo.lat !== null && alvo.lng !== null) {
      moveMap(alvo.lng, alvo.lat, porCnpj ? 16 : 12);
    }
  };

  const abrirPosto = (posto: Info) => {
    setSelecionado(posto);
    if (posto.lat !== null && posto.lng !== null) {
      moveMap(posto.lng, posto.lat, 15, -LARGURA_DETALHES / 2);
    }
  };

  const handleCombustivelChange = (valor: string) => {
    if (!valor) return;

    setCombustivel(valor);
    localStorage.setItem("combustivel", valor);
  };

  return (
    <div className='flex h-screen w-screen'>
      <aside className='w-[380px] flex-shrink-0 h-full overflow-y-auto border-r bg-background flex flex-col p-4'>
        <div className='border-b mb-2'>
          <h2 className='my-1'>MapANP</h2>
        </div>

        <SelectSimples
          data={tiposCombustiveis}
          nome='Combustível'
          value={combustivel}
          onSelect={handleCombustivelChange}
        />

        <SearchInput onResultado={aplicarResultado} />

        <div className='border-b'></div>

        {postos.length > 0 && (
          <>
            {cidade && (
              <p className='my-2 flex flex-row items-center gap-2'>
                <MapPin size={16} />
                {cidade.nome}, {cidade.uf}
              </p>
            )}
            <Filters
              filtros={filtros}
              setMultipleFilters={setMultipleFilters}
              multipleFilters={multipleFilters}
              mode={mode}
              setMode={setMode}
            />

            <div className='border-b mb-4'></div>

            <RenderPostosList
              postos={postosParaLista}
              combustivel={combustivel}
              busca={buscaNome}
              onBusca={setBuscaNome}
              onSelect={abrirPosto}
            />
          </>
        )}
      </aside>

      <main className='flex-1 h-full'>
        <Map ref={mapRef} center={[-38.5434, -3.71839]} zoom={11}>
          <MapClick setPostos={setPostos} />

          <MapContent
            filteredPostos={postosParaMapa}
            onSelect={setSelecionado}
          />

          <MapControls />
        </Map>
      </main>

      <PostoDetails
        key={selecionado?.codigoSimp}
        posto={selecionado}
        combustivel={combustivel}
        onClose={() => setSelecionado(null)}
      />
    </div>
  );
}
