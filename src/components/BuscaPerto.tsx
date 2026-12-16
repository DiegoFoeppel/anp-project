import { LoaderCircle, LocateFixed, MapPinned, X } from "lucide-react";
import { Button } from "./ui/button";
import {
  formatarDistancia,
  MARGEM_IMPRECISA_METROS,
  MARGEM_INUTIL_METROS,
  type Ponto,
} from "@/helpers/geo";

export const RAIOS = [2000, 5000, 10000];

type BuscaPertoProps = {
  ponto: Ponto | null;
  raio: number;
  escolhendo: boolean;
  buscando: boolean;
  erro: boolean;
  localizando: boolean;
  erroLocalizacao: string | null;
  // margem de erro da localização, quando o ponto veio dela
  margem: number | null;
  onPertoDeMim: () => void;
  onEscolher: (escolhendo: boolean) => void;
  onRaio: (raio: number) => void;
  onLimpar: () => void;
};

// parte do "buscar perto" que fica na barra lateral
export function BuscaPerto({
  ponto,
  raio,
  escolhendo,
  buscando,
  erro,
  localizando,
  erroLocalizacao,
  margem,
  onPertoDeMim,
  onEscolher,
  onRaio,
  onLimpar,
}: BuscaPertoProps) {
  return (
    <div className='my-2 flex flex-col gap-2'>
      <div className='grid grid-cols-2 gap-2'>
        {/* clicar de novo enquanto localiza cancela o pedido */}
        <Button variant='outline' aria-busy={localizando} onClick={onPertoDeMim}>
          <LocateFixed className={localizando ? "animate-pulse" : undefined} />
          {localizando ? "Cancelar" : "Perto de mim"}
        </Button>
        <Button
          variant={escolhendo ? "default" : "outline"}
          aria-pressed={escolhendo}
          onClick={() => onEscolher(!escolhendo)}
        >
          <MapPinned />
          {escolhendo ? "Cancelar" : "Marcar no mapa"}
        </Button>
      </div>

      {localizando && (
        <p className='text-xs text-muted-foreground'>
          Obtendo sua localização...
        </p>
      )}

      {escolhendo && (
        <p className='text-xs text-muted-foreground'>
          {margem !== null && margem > MARGEM_INUTIL_METROS
            ? `Sua localização veio muito imprecisa (margem de ${formatarDistancia(margem)}). Clique no mapa onde você está.`
            : "Clique no mapa para marcar o ponto. O botão direito também marca."}
        </p>
      )}

      {ponto && (
        <div className='flex items-center gap-1'>
          {/* o ícone ocupa lugar fixo para a linha não pular ao trocar o raio */}
          <span className='mr-auto flex items-center gap-1.5 text-xs text-muted-foreground'>
            Raio
            <LoaderCircle
              role='status'
              aria-label={buscando ? "Buscando postos" : undefined}
              aria-hidden={!buscando}
              className={buscando ? "size-3.5 animate-spin" : "invisible size-3.5"}
            />
          </span>
          {RAIOS.map((opcao) => (
            <Button
              key={opcao}
              size='sm'
              variant={opcao === raio ? "secondary" : "ghost"}
              aria-pressed={opcao === raio}
              onClick={() => onRaio(opcao)}
            >
              {formatarDistancia(opcao)}
            </Button>
          ))}
          <Button
            size='icon-sm'
            variant='ghost'
            aria-label='Remover o ponto marcado'
            title='Remover o ponto marcado'
            onClick={onLimpar}
          >
            <X />
          </Button>
        </div>
      )}

      {ponto && margem !== null && margem > MARGEM_IMPRECISA_METROS && (
        <p className='text-xs text-muted-foreground'>
          Localização aproximada (margem de {formatarDistancia(margem)}).
          Arraste o marcador para ajustar.
        </p>
      )}

      {erroLocalizacao && (
        <p role='alert' className='text-sm text-destructive'>
          {erroLocalizacao}
        </p>
      )}

      {erro && (
        <p role='alert' className='text-sm text-destructive'>
          Não foi possível carregar os postos próximos.
        </p>
      )}
    </div>
  );
}
