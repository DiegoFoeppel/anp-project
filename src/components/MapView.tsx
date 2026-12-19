import { useEffect, useMemo, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { Map, MapControls, type MapRef } from "@/components/ui/map";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  COMBUSTIVEL_PADRAO,
  formatarDataBR,
  tiposCombustiveis,
} from "@/helpers/functions";
import {
  coletaMaisRecente,
  filtrarPorNome,
  idadeDaColeta,
  getPostosParaLista,
  getPostosParaMapa,
} from "@/helpers/postos";
import { RAIO_PADRAO, type Busca, type Ordem } from "@/helpers/url";
import type { Info } from "@/helpers/types";
import type { BuscaPostosResponse } from "@/services/postosService";
import { useLocalizacao } from "@/hooks/useLocalizacao";
import { usePostosQuery } from "@/hooks/usePostosQuery";
import { useUrl } from "@/hooks/useUrl";
import {
  limitesDosPostos,
  MARGEM_INUTIL_METROS,
  type Ponto,
} from "@/helpers/geo";
import { AvisoInicial } from "./AvisoInicial";
import { BuscaPerto } from "./BuscaPerto";
import { Filters } from "./Filters";
import CamadaPostos from "./CamadaPostos";
import { PontoDeBusca } from "./PontoDeBusca";
import { PostoDetails } from "./PostoDetails";
import RenderPostosList from "./RenderPostosList";
import { SearchInput } from "./SearchInput";
import { SelectSimples } from "./Select";

const SEM_POSTOS: Info[] = [];
const SEM_OPCOES = { bairros: [], bandeiras: [] };
// largura do painel de detalhes, para o posto não ficar escondido atrás dele
const LARGURA_DETALHES = 384;
const ORDEM_DA_LISTA: Record<Ordem, string> = {
  distancia: "DISTANCIA",
  preco: "MENOR_PRECO",
  maior: "MAIOR_PRECO",
  nome: "NOME",
};

export function MapView() {
  // o que é compartilhável vem da URL; aqui fica só o que é do momento
  const [url, mudarUrl] = useUrl();
  const { busca } = url;
  const consulta = usePostosQuery(busca);
  const postos = consulta.data?.postos ?? SEM_POSTOS;
  const filtros = consulta.data?.filtros ?? SEM_OPCOES;
  const cidade = consulta.data?.cidade ?? null;

  const [buscaNome, setBuscaNome] = useState("");
  const [escolhendo, setEscolhendo] = useState(false);
  const localizacao = useLocalizacao();
  // imprecisão da localização; `ponto` diz a qual marcador ela se refere
  const [margem, setMargem] = useState<{
    metros: number;
    ponto: string | null;
  } | null>(null);
  const [raioPreferido, setRaioPreferido] = useState(RAIO_PADRAO);
  const [combustivelSalvo, setCombustivelSalvo] = useState(
    () => localStorage.getItem("combustivel") || COMBUSTIVEL_PADRAO,
  );
  const combustivel = url.combustivel ?? combustivelSalvo;

  const lat = busca?.tipo === "perto" ? busca.lat : null;
  const lng = busca?.tipo === "perto" ? busca.lng : null;
  const raio = busca?.tipo === "perto" ? busca.raio : raioPreferido;
  // só muda quando o ponto muda: o mapa reenquadra a partir dele
  const ponto = useMemo<Ponto | null>(
    () => (lat === null || lng === null ? null : { lat, lng }),
    [lat, lng],
  );
  const padrao: Ordem = ponto ? "distancia" : "preco";
  // um link pode pedir "distancia" sem ter ponto marcado
  const ordem =
    !url.ordem || (url.ordem === "distancia" && !ponto) ? padrao : url.ordem;

  const selecionado = postos.find((p) => p.codigoSimp === url.posto) ?? null;

  const filtrosEscolhidos = useMemo(
    () => ({ bairro: url.bairro, distribuidora: url.bandeira }),
    [url.bairro, url.bandeira],
  );
  const postosPorNome = useMemo(
    () => filtrarPorNome(postos, buscaNome),
    [postos, buscaNome],
  );
  const postosParaMapa = useMemo(
    () =>
      getPostosParaMapa(
        postosPorNome,
        filtrosEscolhidos,
        combustivel,
        url.soComPreco,
      ),
    [postosPorNome, filtrosEscolhidos, combustivel, url.soComPreco],
  );
  const postosParaLista = useMemo(
    () =>
      getPostosParaLista(
        postosPorNome,
        combustivel,
        filtrosEscolhidos,
        ORDEM_DA_LISTA[ordem],
        url.soComPreco,
      ),
    [postosPorNome, combustivel, filtrosEscolhidos, ordem, url.soComPreco],
  );

  const coleta = useMemo(
    () => coletaMaisRecente(postosParaLista),
    [postosParaLista],
  );
  const idade = coleta ? idadeDaColeta(coleta, new Date()) : "";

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

  // CNPJ vai até o posto e cidade até a cidade; o raio é enquadrado pelo marcador
  const irAte = (alvoDaBusca: Busca, data: BuscaPostosResponse) => {
    if (alvoDaBusca.tipo === "perto") return;

    const aberto = data.postos.find((p) => p.codigoSimp === url.posto);
    const primeiro = data.postos.find((p) => p.lat !== null && p.lng !== null);
    const porCnpj = alvoDaBusca.tipo === "cnpj";
    // cidade: enquadra até onde há postos, em vez de um zoom fixo no centro
    const limites = !aberto && !porCnpj && limitesDosPostos(data.postos);
    if (limites) {
      mapRef.current?.fitBounds(limites, {
        padding: 48,
        maxZoom: 14,
        pitch: 0,
        bearing: 0,
        duration: 3000,
        essential: true,
      });
      return;
    }
    const alvo = aberto ?? (porCnpj ? primeiro : (data.cidade ?? primeiro));
    if (alvo && alvo.lat !== null && alvo.lng !== null) {
      const zoom = aberto ? 15 : porCnpj ? 16 : 12;
      moveMap(alvo.lng, alvo.lat, zoom, aberto ? -LARGURA_DETALHES / 2 : 0);
    }
  };

  // move o mapa quando chegam os dados de uma busca (digitada, link ou voltar)
  const chaveDaBusca = JSON.stringify(busca);
  const ultimaBuscaNoMapa = useRef("");
  useEffect(() => {
    if (!busca || !consulta.data || consulta.isPlaceholderData) return;
    if (ultimaBuscaNoMapa.current === chaveDaBusca) return;
    ultimaBuscaNoMapa.current = chaveDaBusca;
    irAte(busca, consulta.data);
    // `irAte` muda a cada render; o que importa é a busca e os dados dela
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chaveDaBusca, consulta.data, consulta.isPlaceholderData]);

  // uma busca nova leva embora os filtros, o nome digitado e o posto aberto
  const novaBusca = (proxima: Busca | null) => {
    localizacao.cancelar();
    setEscolhendo(false);
    setBuscaNome("");
    mudarUrl(
      { busca: proxima, bairro: "", bandeira: "", posto: null },
      true,
    );
  };

  const pesquisar = (proxima: Busca) => {
    // repetir a busca atual não muda a URL, então o mapa é movido aqui
    if (JSON.stringify(proxima) === chaveDaBusca && consulta.data) {
      irAte(proxima, consulta.data);
    } else {
      ultimaBuscaNoMapa.current = "";
    }
    novaBusca(proxima);
  };

  const buscarPerto = (novoPonto: Ponto, novoRaio = raio) => {
    if (novoPonto !== ponto) setMargem(null);
    setRaioPreferido(novoRaio);
    novaBusca({ tipo: "perto", ...novoPonto, raio: novoRaio });
  };

  const pertoDeMim = () => {
    if (localizacao.localizando) return localizacao.cancelar();

    setEscolhendo(false);
    localizacao.localizar((minhaPosicao, erroMetros) => {
      if (erroMetros > MARGEM_INUTIL_METROS) {
        // leva o mapa à região aproximada e pede o ponto exato
        if (ponto) novaBusca(null);
        setMargem({ metros: erroMetros, ponto: null });
        setEscolhendo(true);
        moveMap(minhaPosicao.lng, minhaPosicao.lat, 10);
        return;
      }
      // mesmas casas decimais da URL, para a margem casar com o marcador
      const arredondado = {
        lat: Number(minhaPosicao.lat.toFixed(6)),
        lng: Number(minhaPosicao.lng.toFixed(6)),
      };
      buscarPerto(arredondado);
      setMargem({
        metros: erroMetros,
        ponto: `${arredondado.lat},${arredondado.lng}`,
      });
    });
  };

  const margemAtual =
    margem && margem.ponto === (ponto ? `${ponto.lat},${ponto.lng}` : null)
      ? margem.metros
      : null;

  const abrirPosto = (posto: Info) => {
    mudarUrl({ posto: posto.codigoSimp });
    if (posto.lat !== null && posto.lng !== null) {
      moveMap(posto.lng, posto.lat, 15, -LARGURA_DETALHES / 2);
    }
  };

  const handleCombustivelChange = (valor: string) => {
    if (!valor) return;

    setCombustivelSalvo(valor);
    localStorage.setItem("combustivel", valor);
    mudarUrl({ combustivel: valor });
  };

  const semResultado = consulta.isSuccess && postos.length === 0;

  return (
    <div className='flex h-screen w-screen'>
      <aside className='flex h-full w-[380px] flex-shrink-0 flex-col gap-3 overflow-y-auto border-r bg-background p-4'>
        <h2>MapANP</h2>
        <Separator />

        <SearchInput onBuscar={pesquisar} />

        <BuscaPerto
          ponto={ponto}
          raio={raio}
          escolhendo={escolhendo}
          buscando={ponto !== null && consulta.isFetching}
          erro={ponto !== null && consulta.isError}
          localizando={localizacao.localizando}
          erroLocalizacao={localizacao.erro}
          margem={margemAtual}
          onPertoDeMim={pertoDeMim}
          onEscolher={(valor) => {
            localizacao.cancelar();
            setMargem(null);
            setEscolhendo(valor);
          }}
          onRaio={(novo) => ponto && novo !== raio && buscarPerto(ponto, novo)}
          onLimpar={() => novaBusca(null)}
        />

        <SelectSimples
          data={tiposCombustiveis}
          nome='Combustível'
          value={combustivel}
          onSelect={handleCombustivelChange}
        />

        <Separator />

        {semResultado && (
          <p className='text-sm text-muted-foreground'>
            {ponto
              ? "Nenhum posto nesse raio. Aumente o raio ou arraste o marcador."
              : "Nenhum posto encontrado para essa busca."}
          </p>
        )}

        {/* carga vinda de um link ou do botão voltar */}
        {busca && !ponto && consulta.isLoading && (
          <p className='text-sm text-muted-foreground'>Carregando postos...</p>
        )}
        {busca && !ponto && consulta.isError && (
          <div role='alert' className='flex flex-col items-start gap-2'>
            <p className='text-sm text-destructive'>
              Não foi possível carregar os postos.
            </p>
            <Button
              size='sm'
              variant='outline'
              onClick={() => consulta.refetch()}
            >
              Tentar de novo
            </Button>
          </div>
        )}

        {!busca && <AvisoInicial />}

        {postos.length > 0 && (
          <>
            <p className='flex items-center gap-2'>
              <MapPin size={16} className='shrink-0 text-primary' />
              <span>
                {cidade && `${cidade.nome}, ${cidade.uf} · `}
                {postosParaLista.length}{" "}
                {postosParaLista.length === 1 ? "posto" : "postos"}
              </span>
            </p>

            <Filters
              filtros={filtros}
              selecionados={filtrosEscolhidos}
              onFiltro={mudarUrl}
              soComPreco={url.soComPreco}
              onSoComPreco={(soComPreco) => mudarUrl({ soComPreco })}
              nome={buscaNome}
              onNome={setBuscaNome}
              ordem={ordem}
              temPonto={ponto !== null}
              onOrdem={(nova) =>
                mudarUrl({ ordem: nova === padrao ? null : nova })
              }
            />

            {coleta && (
              <p className='text-xs text-muted-foreground'>
                Preços coletados até {formatarDataBR(coleta)}
                {idade && ` (${idade})`}
              </p>
            )}

            <Separator />

            <RenderPostosList
              postos={postosParaLista}
              combustivel={combustivel}
              onSelect={abrirPosto}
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
            onSelect={(posto) => mudarUrl({ posto: posto.codigoSimp })}
            bloqueado={escolhendo}
          />

          <MapControls />
        </Map>
      </main>

      <PostoDetails
        key={selecionado?.codigoSimp}
        posto={selecionado}
        combustivel={combustivel}
        onClose={() => mudarUrl({ posto: null })}
      />
    </div>
  );
}
