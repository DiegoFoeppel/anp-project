import { useEffect, useRef, useState } from "react";
import * as MapLibreGL from "maplibre-gl";
import { useMap } from "./ui/map";
import { AGRUPAR_ACIMA_DE, postosParaGeoJSON } from "@/helpers/camada";
import { carregarLogos, desenharMarcador, type Logos } from "@/helpers/marcador";
import type { Info } from "@/helpers/types";
import type { Faixas } from "@/helpers/postos";

type CamadaPostosProps = {
  postos: Info[];
  faixas: Faixas | null;
  onSelect: (posto: Info) => void;
  // escolhendo um ponto no mapa: cliques não abrem posto nem grupo
  bloqueado: boolean;
};

const FONTE = "postos";
const MARCADORES = "postos-marcadores";
const GRUPOS = "postos-grupos";
const CONTAGEM = "postos-contagem";
const CAMADAS = [MARCADORES, GRUPOS, CONTAGEM];
const VAZIO: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: [],
};

// Postos desenhados pelo próprio MapLibre (um canvas), e não um elemento por posto.
const CamadaPostos = ({
  postos,
  faixas,
  onSelect,
  bloqueado,
}: CamadaPostosProps) => {
  const { map, isLoaded, resolvedTheme } = useMap();
  const [logos, setLogos] = useState<Logos | null>(null);
  const agrupar = postos.length > AGRUPAR_ACIMA_DE;
  const atual = useRef({ postos, onSelect, bloqueado });

  useEffect(() => {
    atual.current = { postos, onSelect, bloqueado };
  });

  useEffect(() => {
    carregarLogos(["RAIZEN", "IPIRANGA", "VIBRA", "ALE", "SP"]).then(setLogos);
  }, []);

  // fonte, camadas e eventos (recriados quando o tema ou o agrupamento mudam)
  useEffect(() => {
    if (!map || !isLoaded) return;

    map.addSource(FONTE, {
      type: "geojson",
      data: VAZIO,
      cluster: agrupar,
      clusterMaxZoom: 12,
      clusterRadius: 40,
    });
    map.addLayer({
      id: MARCADORES,
      type: "symbol",
      source: FONTE,
      filter: ["!", ["has", "point_count"]],
      layout: {
        "icon-image": ["get", "icone"],
        "icon-allow-overlap": true,
        "icon-ignore-placement": true,
        "symbol-sort-key": ["get", "ordem"],
      },
    });
    const escuro = resolvedTheme === "dark";
    map.addLayer({
      id: GRUPOS,
      type: "circle",
      source: FONTE,
      filter: ["has", "point_count"],
      paint: {
        "circle-color": escuro ? "#000000" : "#ffffff",
        "circle-stroke-color": "#3b82f6",
        "circle-stroke-width": 2,
        "circle-radius": ["step", ["get", "point_count"], 16, 50, 20, 200, 26],
      },
    });
    map.addLayer({
      id: CONTAGEM,
      type: "symbol",
      source: FONTE,
      filter: ["has", "point_count"],
      layout: {
        "text-field": "{point_count_abbreviated}",
        // a mesma pilha de fontes do mapa base (outra daria 404 nos glifos)
        "text-font": [
          "Montserrat SemiBold",
          "Open Sans Bold",
          "Noto Sans Regular",
          "Noto Sans CJK JP Regular",
        ],
        "text-size": 12,
        "text-allow-overlap": true,
      },
      paint: { "text-color": escuro ? "#ffffff" : "#000000" },
    });

    const dica = new MapLibreGL.Popup({
      closeButton: false,
      closeOnClick: false,
      offset: 18,
      className:
        "[&_.maplibregl-popup-content]:bg-transparent! [&_.maplibregl-popup-content]:p-0! [&_.maplibregl-popup-content]:shadow-none! [&_.maplibregl-popup-tip]:hidden!",
    });

    const cursor = (valor: string) => {
      map.getCanvas().style.cursor = atual.current.bloqueado
        ? "crosshair"
        : valor;
    };

    const abrir = (e: MapLibreGL.MapLayerMouseEvent) => {
      if (atual.current.bloqueado) return;
      const id = e.features?.[0]?.properties.id;
      const posto = atual.current.postos.find((p) => p.codigoSimp === id);
      if (posto) atual.current.onSelect(posto);
    };
    const mostrarNome = (e: MapLibreGL.MapLayerMouseEvent) => {
      const feature = e.features?.[0];
      if (!feature) return;
      cursor("pointer");
      const texto = document.createElement("div");
      texto.className =
        "rounded-md bg-foreground px-2 py-1 text-xs text-background shadow-md";
      texto.textContent = feature.properties.nome;
      dica
        .setLngLat((feature.geometry as GeoJSON.Point).coordinates as [number, number])
        .setDOMContent(texto)
        .addTo(map);
    };
    const esconderNome = () => {
      cursor("");
      dica.remove();
    };
    const aproximar = async (e: MapLibreGL.MapLayerMouseEvent) => {
      const grupo = e.features?.[0];
      if (!grupo || atual.current.bloqueado) return;
      const fonte = map.getSource(FONTE) as MapLibreGL.GeoJSONSource;
      const zoom = await fonte.getClusterExpansionZoom(grupo.properties.cluster_id);
      map.easeTo({
        center: (grupo.geometry as GeoJSON.Point).coordinates as [number, number],
        zoom,
      });
    };
    const sobreGrupo = () => cursor("pointer");
    const foraDoGrupo = () => cursor("");

    map.on("click", MARCADORES, abrir);
    map.on("mousemove", MARCADORES, mostrarNome);
    map.on("mouseleave", MARCADORES, esconderNome);
    map.on("click", GRUPOS, aproximar);
    map.on("mouseenter", GRUPOS, sobreGrupo);
    map.on("mouseleave", GRUPOS, foraDoGrupo);

    return () => {
      map.off("click", MARCADORES, abrir);
      map.off("mousemove", MARCADORES, mostrarNome);
      map.off("mouseleave", MARCADORES, esconderNome);
      map.off("click", GRUPOS, aproximar);
      map.off("mouseenter", GRUPOS, sobreGrupo);
      map.off("mouseleave", GRUPOS, foraDoGrupo);
      dica.remove();
      try {
        for (const camada of CAMADAS) {
          if (map.getLayer(camada)) map.removeLayer(camada);
        }
        if (map.getSource(FONTE)) map.removeSource(FONTE);
      } catch {
        // o estilo pode estar sendo trocado
      }
    };
  }, [map, isLoaded, agrupar, resolvedTheme]);

  // dados: cria as imagens que faltam e atualiza a fonte
  useEffect(() => {
    if (!map || !isLoaded || !logos) return;
    const fonte = map.getSource(FONTE) as MapLibreGL.GeoJSONSource | undefined;
    if (!fonte) return;

    const dados = postosParaGeoJSON(postos, resolvedTheme, faixas);
    const escala = window.devicePixelRatio || 1;
    for (const { properties } of dados.features) {
      const { icone, marca, preco, faixa } = properties;
      if (map.hasImage(icone)) continue;
      map.addImage(
        icone,
        desenharMarcador(logos[marca], preco, resolvedTheme, escala, faixa),
        { pixelRatio: escala },
      );
    }
    fonte.setData(dados);

    // os postos ficam acima do círculo do raio
    for (const camada of CAMADAS) map.moveLayer(camada);
  }, [map, isLoaded, logos, postos, faixas, agrupar, resolvedTheme]);

  return null;
};

export default CamadaPostos;
