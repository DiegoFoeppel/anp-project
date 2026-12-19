import { Fuel, Search, X } from "lucide-react";
import { logoDaBandeira } from "@/helpers/bandeiras";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Filtros } from "@/helpers/types";
import type { Ordem } from "@/helpers/url";
import { SelectCombo } from "./Select";
import { TogglePostos } from "./TogglePostos";

const ORDEM_LABEL: Record<Ordem, string> = {
  distancia: "Mais perto",
  preco: "Menor preço",
  maior: "Maior preço",
  nome: "Nome",
};

// sem logo conhecido, a bomba genérica mantém os nomes alinhados
const LogoBandeira = ({ distribuidora }: { distribuidora: string }) => {
  const logo = logoDaBandeira(distribuidora);
  return logo ? (
    <img src={logo} alt='' className='size-4 shrink-0 object-contain' />
  ) : (
    <Fuel className='text-muted-foreground' />
  );
};

type FiltersProps = {
  filtros: Filtros;
  selecionados: { bairro: string; distribuidora: string };
  onFiltro: (mudanca: { bairro?: string; bandeira?: string }) => void;
  soComPreco: boolean;
  onSoComPreco: (soComPreco: boolean) => void;
  nome: string;
  onNome: (nome: string) => void;
  ordem: Ordem;
  // "Mais perto" só existe quando há um ponto marcado
  temPonto: boolean;
  onOrdem: (ordem: Ordem) => void;
};

export function Filters({
  filtros,
  selecionados,
  onFiltro,
  soComPreco,
  onSoComPreco,
  nome,
  onNome,
  ordem,
  temPonto,
  onOrdem,
}: FiltersProps) {
  const ordens = (Object.keys(ORDEM_LABEL) as Ordem[])
    .filter((valor) => temPonto || valor !== "distancia")
    .map((value) => ({ value, label: ORDEM_LABEL[value] }));

  return (
    <div className='flex flex-col gap-2'>
      <div className='grid grid-cols-2 gap-2'>
        <SelectCombo
          data={filtros.bairros}
          nome='Bairro'
          value={selecionados.bairro}
          onSelect={(valor) => onFiltro({ bairro: valor ?? "" })}
        />
        <SelectCombo
          data={filtros.bandeiras}
          nome='Bandeira'
          value={selecionados.distribuidora}
          icone={(item) => <LogoBandeira distribuidora={item} />}
          onSelect={(valor) => onFiltro({ bandeira: valor ?? "" })}
        />
      </div>

      <InputGroup>
        <InputGroupInput
          value={nome}
          onChange={(e) => onNome(e.target.value)}
          placeholder='Filtrar por nome'
          aria-label='Filtrar por nome do posto'
        />
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
        {nome && (
          <InputGroupAddon align='inline-end'>
            <InputGroupButton
              size='icon-xs'
              aria-label='Limpar filtro de nome'
              onClick={() => onNome("")}
            >
              <X />
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>

      <div className='flex items-center justify-between gap-2'>
        <TogglePostos mode={soComPreco} setMode={onSoComPreco} />
        <Select
          items={ordens}
          value={ordem}
          onValueChange={(valor) => valor && onOrdem(valor)}
        >
          <SelectTrigger size='sm' aria-label='Ordenar por'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            <SelectGroup>
              {ordens.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
