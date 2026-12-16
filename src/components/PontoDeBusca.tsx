import { useEffect, useRef } from "react";
import type { MapMouseEvent } from "maplibre-gl";
import { MapGeoJSON, MapMarker, MarkerContent, MarkerTooltip, useMap } from "./ui/map";
import { circulo, limitesDoRaio, type Ponto } from "@/helpers/geo";

type PontoDeBuscaProps = {
  ponto: Ponto | null;
  raio: number;
  // modo "clique no mapa para marcar"
  escolhendo: boolean;
  onPonto: (ponto: Ponto) => void;
  onCancelar: () => void;
};

const COR = "#3b82f6";

// parte do "buscar perto" desenhada no mapa: cliques, marcador e círculo do raio
export function PontoDeBusca({
  ponto,
  raio,
  escolhendo,
  onPonto,
  onCancelar,
}: PontoDeBuscaProps) {
  const { map, isLoaded } = useMap();
  const handlers = useRef({ escolhendo, onPonto, onCancelar });

  useEffect(() => {
    handlers.current = { escolhendo, onPonto, onCancelar };
  });

  useEffect(() => {
    if (!map || !isLoaded) return;

    const marcar = (e: MapMouseEvent) =>
      handlers.current.onPonto({ lat: e.lngLat.lat, lng: e.lngLat.lng });
    const clique = (e: MapMouseEvent) => {
      if (handlers.current.escolhendo) marcar(e);
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape" && handlers.current.escolhendo) {
        handlers.current.onCancelar();
      }
    };

    // o botão direito continua como atalho
    map.on("contextmenu", marcar);
    map.on("click", clique);
    window.addEventListener("keydown", tecla);

    return () => {
      map.off("contextmenu", marcar);
      map.off("click", clique);
      window.removeEventListener("keydown", tecla);
    };
  }, [map, isLoaded]);

  useEffect(() => {
    if (!map || !escolhendo) return;
    const canvas = map.getCanvas();
    canvas.style.cursor = "crosshair";
    return () => {
      canvas.style.cursor = "";
    };
  }, [map, escolhendo]);

  // enquadra o raio sempre que o ponto ou o tamanho mudam
  useEffect(() => {
    if (!map || !ponto) return;
    map.fitBounds(limitesDoRaio(ponto, raio), { padding: 40, duration: 1500 });
  }, [map, ponto, raio]);

  if (!ponto) return null;

  return (
    <>
      <MapGeoJSON
        data={circulo(ponto, raio)}
        fillPaint={{ "fill-color": COR, "fill-opacity": 0.08 }}
        linePaint={{ "line-color": COR, "line-width": 1.5 }}
      />
      <MapMarker
        longitude={ponto.lng}
        latitude={ponto.lat}
        draggable
        onDragEnd={({ lat, lng }) => onPonto({ lat, lng })}
      >
        <MarkerContent>
          <div className='size-4 rounded-full border-2 border-white bg-blue-500 shadow-lg' />
        </MarkerContent>
        <MarkerTooltip>Arraste para buscar em outro lugar</MarkerTooltip>
      </MapMarker>
    </>
  );
}
