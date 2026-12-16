import {
  colors,
  formatarDataBR,
  formatarPreco,
  siglaDoProduto,
  unidadeDoProduto,
} from "@/helpers/functions";
import { cn } from "@/lib/utils";
import { precoComoNumero } from "@/helpers/postos";
import type { Preco } from "@/helpers/types";

const LinhaPreco = ({ item }: { item: Preco }) => {
  const valor = precoComoNumero(item);

  return (
    <div className='flex items-center justify-between border-b border-border/50 py-2.5 last:border-0'>
      {/* Esquerda: selo com a sigla + nome do produto */}
      <div className='flex items-center gap-2.5'>
        <span
          className={cn(
            "flex h-7 min-w-10 shrink-0 items-center justify-center rounded-full px-1 text-[10px] font-bold leading-none shadow-sm",
            colors[item.produto] ?? "bg-slate-700 text-white",
          )}
        >
          {siglaDoProduto(item.produto)}
        </span>

        <span className='text-sm font-medium text-foreground'>
          {item.produto}
        </span>
      </div>

      {/* Direita: preço com a unidade + data de coleta */}
      <div className='text-right'>
        <p className='text-base font-bold text-foreground leading-tight'>
          {valor === null ? "Sem preço" : formatarPreco(valor)}
          {valor !== null && (
            <span className='text-xs font-normal text-muted-foreground'>
              {" "}
              {unidadeDoProduto(item.produto)}
            </span>
          )}
        </p>
        <p className='text-[11px] text-muted-foreground mt-0.5'>
          {formatarDataBR(item.dataColeta)}
        </p>
      </div>
    </div>
  );
};

export default LinhaPreco;
