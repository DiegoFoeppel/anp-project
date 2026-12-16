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
import { useBuscaPertoMutation } from "@/hooks/useBuscaPertoMutation";
import { useLocalizacao } from "@/hooks/useLocalizacao";
import { MARGEM_INUTIL_METROS, type Ponto } from "@/helpers/geo";
import { AvisoInicial } from "./AvisoInicial";
import { BuscaPerto } from "./BuscaPerto";
import { Filters } from "./Filters";
import CamadaPostos from "./CamadaPostos";
import { PontoDeBusca } from "./PontoDeBusca";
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
  // busca por perto: ponto marcado, raio em metros e a ordem da lista
  const [ponto, setPonto] = useState<Ponto | null>(null);
  const [raio, setRaio] = useState(5000);
  const [escolhendo, setEscolhendo] = useState(false);
  const [porDistancia, setPorDistancia] = useState(true);
  const buscaPerto = useBuscaPertoMutation();
  const localizacao = useLocalizacao();
  const [margem, setMargem] = useState<number | null>(null);
  const ordem = ponto && porDistancia ? "DISTANCIA" : "MENOR_PRECO";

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

  const mostrarPostos = (novos: Info[], novosFiltros: Filtros) => {
    setPostos(novos);
    setFiltros(novosFiltros);
    setMultipleFilters(SEM_FILTROS);
    setBuscaNome("");
    setSelecionado(null);
  };

  const buscarPerto = (novoPonto: Ponto, novoRaio = raio) => {
    localizacao.cancelar();
    setEscolhendo(false);
    if (novoPonto !== ponto) setMargem(null);
    setPonto(novoPonto);
    setRaio(novoRaio);
    setCidade(null);
    buscaPerto.mutate(
      { ponto: novoPonto, raio: novoRaio },
      { onSuccess: (data) => mostrarPostos(data.postos, data.filtros) },
    );
  };

  const pertoDeMim = () => {
    if (localizacao.localizando) return localizacao.cancelar();

    setEscolhendo(false);
    localizacao.localizar((minhaPosicao, erroMetros) => {
      if (erroMetros > MARGEM_INUTIL_METROS) {
        // leva o mapa à região aproximada e pede o ponto exato
        if (ponto) limparPonto();
        setMargem(erroMetros);
        setEscolhendo(true);
        moveMap(minhaPosicao.lng, minhaPosicao.lat, 10);
        return;
      }
      buscarPerto(minhaPosicao);
      setMargem(erroMetros);
    });
  };

  const limparPonto = () => {
    localizacao.cancelar();
    buscaPerto.reset();
    setPonto(null);
    mostrarPostos([], { bairros: [], bandeiras: [] });
  };

  const aplicarResultado = (data: BuscaPostosResponse, porCnpj: boolean) => {
    // uma busca nova descarta o ponto (e uma resposta que ainda esteja vindo)
    localizacao.cancelar();
    buscaPerto.reset();
    setPonto(null);
    setEscolhendo(false);
    mostrarPostos(data.postos, data.filtros);
    setCidade(data.cidade);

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

        <BuscaPerto
          ponto={ponto}
          raio={raio}
          escolhendo={escolhendo}
          buscando={buscaPerto.isPending}
          erro={buscaPerto.isError}
          localizando={localizacao.localizando}
          erroLocalizacao={localizacao.erro}
          margem={margem}
          onPertoDeMim={pertoDeMim}
          onEscolher={(valor) => {
            localizacao.cancelar();
            setMargem(null);
            setEscolhendo(valor);
          }}
          onRaio={(novo) => ponto && novo !== raio && buscarPerto(ponto, novo)}
          onLimpar={limparPonto}
        />

        <div className='border-b mb-3'></div>

        {ponto && buscaPerto.isSuccess && postos.length === 0 && (
          <p className='my-3 text-sm text-muted-foreground'>
            Nenhum posto nesse raio. Aumente o raio ou arraste o marcador.
          </p>
        )}

        {/* com um ponto marcado, quem avisa é a mensagem de raio vazio */}
        {postos.length === 0 && !ponto && <AvisoInicial />}

        {postos.length > 0 && (
          <>
            {cidade && (
              <p className='mb-3 flex flex-row items-center gap-2'>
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
              porDistancia={porDistancia}
              onPorDistancia={ponto ? setPorDistancia : undefined}
            />
          </>
        )}
      </aside>

      <main className='flex-1 h-full'>
        <Map ref={mapRef} center={[-38.5434, -3.71839]} zoom={11}>
          <PontoDeBusca
            ponto={ponto}
            raio={raio}
            escolhendo={escolhendo}
            onPonto={buscarPerto}
            onCancelar={() => setEscolhendo(false)}
          />

          <CamadaPostos
            postos={postosParaMapa}
            onSelect={setSelecionado}
            bloqueado={escolhendo}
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
