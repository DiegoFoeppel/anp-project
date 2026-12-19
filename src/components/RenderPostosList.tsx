import { logoDaBandeira } from "@/helpers/bandeiras";
import {
  formatarDataBR,
  formatarPreco,
  unidadeDoProduto,
} from "@/helpers/functions";
import { formatarDistancia } from "@/helpers/geo";
import { coletaMaisRecente, diasEntre } from "@/helpers/postos";
import { MapPin, Fuel } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Info } from "@/helpers/types";

type CartaoPostoProps = {
  posto: Info;
  combustivel: string;
  // data mais nova da lista: só aparece a data de quem está atrás dela
  recente: string | null;
  onClick: (posto: Info) => void;
};

const CartaoPosto = ({
  posto,
  combustivel,
  recente,
  onClick,
}: CartaoPostoProps) => {
  const logo = logoDaBandeira(posto.distribuidora);
  // injetado por getPostosParaLista, para o combustível escolhido
  const preco = posto.precoExibicao;
  const semLocal = posto.lat === null || posto.lng === null;
  const atrasado =
    !!posto.dataColeta && !!recente && diasEntre(posto.dataColeta, recente) > 7;

  return (
    <button
      type='button'
      onClick={() => onClick(posto)}
      className='group flex w-full cursor-pointer flex-col justify-between gap-3 rounded-xl border bg-card p-4 text-left transition-all outline-none hover:border-primary/40 hover:shadow-md focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50'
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
            <span className='block truncate font-semibold text-sm text-foreground group-hover:text-primary transition-colors'>
              {posto.razaoSocial || "Posto sem nome"}
            </span>
            <span className='block truncate text-xs text-muted-foreground'>
              {posto.distribuidora || "Bandeira não informada"}
              {posto.distancia != null &&
                ` · ${formatarDistancia(posto.distancia)}`}
            </span>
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
              {atrasado && (
                <span className='text-[10px] text-muted-foreground'>
                  de {formatarDataBR(posto.dataColeta)}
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
    </button>
  );
};

type RenderPostosListProps = {
  postos: Info[];
  combustivel: string;
  onSelect: (posto: Info) => void;
};

// cartões montados de cada vez; mais entram conforme a rolagem chega ao fim
const BLOCO = 50;

const RenderPostosList = ({
  postos,
  combustivel,
  onSelect,
}: RenderPostosListProps) => {
  const lista = useRef<HTMLDivElement>(null);
  const fim = useRef<HTMLDivElement>(null);
  const [montados, setMontados] = useState({ de: postos, limite: BLOCO });
  // lista nova (busca, filtro ou ordem) volta ao primeiro bloco
  const limite = montados.de === postos ? montados.limite : BLOCO;
  const recente = useMemo(() => coletaMaisRecente(postos), [postos]);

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
    // altura mínima: em tela baixa, a barra inteira passa a rolar
    <div
      ref={lista}
      className='no-scrollbar flex min-h-64 flex-1 flex-col gap-3 overflow-y-auto *:shrink-0'
    >
      {postos.slice(0, limite).map((p) => (
        <CartaoPosto
          key={p.codigoSimp}
          posto={p}
          combustivel={combustivel}
          recente={recente}
          onClick={onSelect}
        />
      ))}
      <div ref={fim} />
    </div>
  );
};

export default RenderPostosList;
