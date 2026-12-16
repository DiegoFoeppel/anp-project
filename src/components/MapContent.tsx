import { MapMarker, MarkerContent, MarkerTooltip, useMap } from "./ui/map";
import BandeiraIcon from "./BandeiraIcon";
import { formatarPreco } from "@/helpers/functions";
import type { Info } from "@/helpers/types";

type MapContentProps = {
  filteredPostos: Info[];
  onSelect: (posto: Info) => void;
};

const MapContent = ({ filteredPostos, onSelect }: MapContentProps) => {
  const { isLoaded } = useMap();

  if (!isLoaded) return null;

  return (
    <>
      {filteredPostos.map((posto) =>
        posto.lat === null || posto.lng === null ? null : (
          <MapMarker
            key={posto.codigoSimp}
            longitude={posto.lng}
            latitude={posto.lat}
            onClick={() => onSelect(posto)}
          >
            <MarkerContent className=''>
              <div className='flex flex-row items-center gap-1 whitespace-nowrap rounded-full bg-white p-1 text-[11px] font-semibold text-black shadow-md dark:bg-black dark:text-white border'>
                <BandeiraIcon distribuidora={posto.distribuidora} />
                {typeof posto.precoExibicao === "number" && (
                  <span className='pr-0.5'>
                    {formatarPreco(posto.precoExibicao)}
                  </span>
                )}
              </div>
            </MarkerContent>

            <MarkerTooltip>{posto.razaoSocial}</MarkerTooltip>
          </MapMarker>
        ),
      )}
    </>
  );
};

export default MapContent;
