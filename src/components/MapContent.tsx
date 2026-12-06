import { useState } from "react";
import { MapMarker, MarkerContent, MarkerTooltip, useMap } from "./ui/map";
import BandeiraIcon from "./BandeiraIcon";
import { PostoDetails } from "./PostoDetails";
import type { Info } from "@/helpers/types";

type MapContentProps = {
  filteredPostos: Info[];
};

const MapContent = ({ filteredPostos }: MapContentProps) => {
  const { isLoaded } = useMap();

  const [selectedPosto, setSelectedPosto] = useState<Info | null>(null);
  const [open, setOpen] = useState(false);

  if (!isLoaded) return null;

  const handleClick = (posto: Info) => {
    setSelectedPosto(posto);
    setOpen(true);
  };

  return (
    <>
      <PostoDetails
        open={open}
        onOpenChange={() => setOpen((prev) => !prev)}
        posto={selectedPosto}
      />
      {filteredPostos.map((posto) =>
        posto.lat === null || posto.lng === null ? null : (
          <MapMarker
            key={posto.codigoSimp}
            longitude={posto.lng}
            latitude={posto.lat}
            onClick={() => handleClick(posto)}
          >
            <MarkerContent className=''>
              <div className='flex flex-row items-center gap-1 rounded-full bg-white p-1 text-[11px] font-semibold text-black shadow-md dark:bg-black dark:text-white border'>
                <BandeiraIcon
                  bandeira={posto.bandeira}
                  distribuidora={posto.distribuidora}
                />
                {posto.precoExibicao && (
                  <span className=''>{posto.precoExibicao}</span>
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
