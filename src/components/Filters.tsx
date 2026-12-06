import type { Dispatch, SetStateAction } from "react";
import type { Filtros } from "@/helpers/types";
import { SelectCombo } from "./Select";
import { TogglePostos } from "./TogglePostos";

export type FiltrosSelecionados = {
  bairro: string;
  distribuidora: string;
};

type FiltersProps = {
  filtros: Filtros;
  multipleFilters: FiltrosSelecionados;
  setMultipleFilters: Dispatch<SetStateAction<FiltrosSelecionados>>;
  mode: boolean;
  setMode: Dispatch<SetStateAction<boolean>>;
};

export function Filters({
  filtros,
  multipleFilters,
  setMultipleFilters,
  mode,
  setMode,
}: FiltersProps) {
  return (
    <div className='space-y-4'>
      <TogglePostos mode={mode} setMode={setMode} />

      <SelectCombo
        data={filtros.bairros}
        nome='Bairro'
        value={multipleFilters.bairro}
        onSelect={(valor) => {
          setMultipleFilters((prev) => ({
            ...prev,
            bairro: valor,
          }));
        }}
      />

      <SelectCombo
        data={filtros.bandeiras}
        nome='Bandeira'
        value={multipleFilters.distribuidora}
        onSelect={(valor) =>
          setMultipleFilters((prev) => ({
            ...prev,
            distribuidora: valor,
          }))
        }
      />
    </div>
  );
}
