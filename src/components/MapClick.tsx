import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import type { MapMouseEvent } from "maplibre-gl";
import type { Info } from "@/helpers/types";
import {
  useMap,
  MarkerContent,
  MapMarker,
  MarkerPopup,
  MarkerTooltip,
} from "./ui/map";
import { Button } from "./ui/button";
import { getPostosPorCoordenadas } from "@/services/postosService";

// For child components inside Map, use the useMap hook
function MapClick({
  setPostos,
}: {
  setPostos: Dispatch<SetStateAction<Info[]>>;
}) {
  const { map, isLoaded } = useMap();
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | null>(
    null,
  );
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!map || !isLoaded) return;

    const handleClick = (e: MapMouseEvent) => {
      const { lat, lng } = e.lngLat;

      setCoordinates({ lat: lat, lng: lng });
    };

    map.on("contextmenu", handleClick);

    return () => {
      map.off("contextmenu", handleClick);
    };
  }, [map, isLoaded]);

  if (!coordinates) return null;

  const handleLoad = async () => {
    try {
      if (!coordinates) return;

      const { lat, lng } = coordinates;
      const data = await getPostosPorCoordenadas(lat, lng);

      setPostos(data.postos);
      setErro(null);
    } catch {
      setErro("Não foi possível carregar os postos próximos.");
    }
  };

  return (
    <MapMarker latitude={coordinates.lat} longitude={coordinates.lng}>
      <MarkerContent>
        <div className='bg-primary size-4 rounded-full border-2 border-white shadow-lg' />
      </MarkerContent>

      <MarkerPopup>
        <p>Buscar postos próximos: </p>
        <Button onClick={handleLoad}> Carregar postos</Button>
        {erro && (
          <p role="alert" className="text-sm text-destructive">
            {erro}
          </p>
        )}
      </MarkerPopup>

      <MarkerTooltip>
        Clique no marcador para pesquisar postos próximos
      </MarkerTooltip>
    </MapMarker>
  );
}

export default MapClick;
