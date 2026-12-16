import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Button } from "@/components/ui/button";
import { logoDaBandeira } from "@/helpers/bandeiras";
import {
  formatarDataBR,
  formatarPreco,
  unidadeDoProduto,
} from "@/helpers/functions";
import { formatarDistancia } from "@/helpers/geo";
import { MapPin, Fuel, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Info } from "@/helpers/types";

type CartaoPostoProps = {
  posto: Info;
  combustivel: string;
  onClick: (posto: Info) => void;
};

const CartaoPosto = ({ posto, combustivel, onClick }: CartaoPostoProps) => {
  const logo = logoDaBandeira(posto.distribuidora);
  // injetado por getPostosParaLista, para o combustível escolhido
  const preco = posto.precoExibicao;
  const semLocal = posto.lat === null || posto.lng === null;

  return (
    <div
      onClick={() => onClick(posto)}
      className='group cursor-pointer rounded-xl border bg-card p-4 transition-all hover:border-primary/40 hover:shadow-md flex flex-col justify-between gap-3'
    >
      {/* Cabeçalho: nome + preço em destaque */}
      <div className='flex items-start justify-between gap-3'>
        <div className='flex items-center gap-2.5 min-w-0'>
          {logo ? (
            <img
              src={logo}
              alt={`Bandeira ${posto.distribuidora}`}
              className='h-7 w-7 shrink-0 object-contain rounded-md border p-0.5'
            />
          ) : (
            <div className='flex h-7 w-7 shrink-0 items-center justify-center rounded-md border bg-muted text-muted-foreground'>
              <Fuel className='h-4 w-4' />
            </div>
          )}

          <div className='min-w-0'>
            <h3 className='truncate font-semibold text-sm text-foreground group-hover:text-primary transition-colors'>
              {posto.razaoSocial || "Posto sem nome"}
            </h3>
            <p className='truncate text-xs text-muted-foreground'>
              {posto.distribuidora || "Bandeira não informada"}
              {posto.distancia != null &&
                ` · ${formatarDistancia(posto.distancia)}`}
            </p>
          </div>
        </div>

        <div className='text-right shrink-0'>
          {typeof preco === "number" ? (
            <>
              <span className='block text-base font-bold text-foreground leading-tight'>
                {formatarPreco(preco)}
                <span className='text-xs font-normal text-muted-foreground'>
                  {" "}
                  {unidadeDoProduto(combustivel)}
                </span>
              </span>
              {posto.dataColeta && (
                <span className='text-[10px] text-muted-foreground'>
                  {formatarDataBR(posto.dataColeta)}
                </span>
              )}
            </>
          ) : (
            <span className='inline-block rounded-md bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground'>
              Sem preço
            </span>
          )}
        </div>
      </div>

      {/* Localização e endereço */}
      <div className='flex items-center gap-1.5 text-xs text-muted-foreground pt-1 border-t border-border/40'>
        <MapPin className='h-3.5 w-3.5 shrink-0 text-muted-foreground/70' />
        <div className='flex flex-col'>
          <span>{posto.endereco}</span>
          <span>{posto.bairro}</span>
          {semLocal && <span className='italic'>Sem localização no mapa</span>}
        </div>
      </div>
    </div>
  );
};

type RenderPostosListProps = {
  postos: Info[];
  combustivel: string;
  busca: string;
  onBusca: (busca: string) => void;
  onSelect: (posto: Info) => void;
  porDistancia: boolean;
  // só existe quando há um ponto marcado
  onPorDistancia?: (porDistancia: boolean) => void;
};

// cartões montados de cada vez; mais entram conforme a rolagem chega ao fim
const BLOCO = 50;

const Cartoes = ({
  postos,
  combustivel,
  onSelect,
}: Pick<RenderPostosListProps, "postos" | "combustivel" | "onSelect">) => {
  const lista = useRef<HTMLDivElement>(null);
  const fim = useRef<HTMLDivElement>(null);
  const [montados, setMontados] = useState({ de: postos, limite: BLOCO });
  // lista nova (busca, filtro ou ordem) volta ao primeiro bloco
  const limite = montados.de === postos ? montados.limite : BLOCO;

  useEffect(() => {
    lista.current?.scrollTo(0, 0);
  }, [postos]);

  useEffect(() => {
    if (!fim.current || limite >= postos.length) return;
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          setMontados({ de: postos, limite: limite + BLOCO });
        }
      },
      { root: lista.current, rootMargin: "600px" },
    );
    observador.observe(fim.current);
    return () => observador.disconnect();
  }, [postos, limite]);

  return (
    <div
      ref={lista}
      className='no-scrollbar flex-1 overflow-y-auto space-y-3 pb-4 my-4'
    >
      {postos.slice(0, limite).map((p) => (
        <CartaoPosto
          key={p.codigoSimp}
          posto={p}
          combustivel={combustivel}
          onClick={onSelect}
        />
      ))}
      <div ref={fim} />
    </div>
  );
};

const RenderPostosList = ({
  postos,
  combustivel,
  busca,
  onBusca,
  onSelect,
  porDistancia,
  onPorDistancia,
}: RenderPostosListProps) => (
  <div className='flex flex-col flex-1 min-h-0'>
    <InputGroup className='shrink-0'>
      <InputGroupInput
        value={busca}
        onChange={(e) => onBusca(e.target.value)}
        placeholder='Digite o nome do posto'
      />
      {busca && (
        <InputGroupAddon align='inline-end'>
          <InputGroupButton
            size='icon-xs'
            aria-label='Limpar busca'
            onClick={() => onBusca("")}
          >
            <X />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>

    <div className='mt-2.5 flex items-center justify-between gap-2'>
      <p className='whitespace-nowrap'>
        {postos.length} {postos.length === 1 ? "posto" : "postos"}
      </p>
      {onPorDistancia && (
        <div className='flex gap-1'>
          <Button
            size='sm'
            variant={porDistancia ? "secondary" : "ghost"}
            aria-pressed={porDistancia}
            onClick={() => onPorDistancia(true)}
          >
            Mais perto
          </Button>
          <Button
            size='sm'
            variant={porDistancia ? "ghost" : "secondary"}
            aria-pressed={!porDistancia}
            onClick={() => onPorDistancia(false)}
          >
            Menor preço
          </Button>
        </div>
      )}
    </div>
    <Cartoes postos={postos} combustivel={combustivel} onSelect={onSelect} />
  </div>
);

export default RenderPostosList;
