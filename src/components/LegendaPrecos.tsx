import { Button } from "./ui/button";
import { FAIXAS_DE_FILTRO, type FaixaDeFiltro } from "@/helpers/postos";

const OPCOES: Record<FaixaDeFiltro, { rotulo: string; cor: string }> = {
  barato: { rotulo: "Baratos", cor: "bg-green-600 dark:bg-green-400" },
  medio: { rotulo: "Médios", cor: "bg-foreground" },
  caro: { rotulo: "Caros", cor: "bg-red-600 dark:bg-red-400" },
};

type LegendaPrecosProps = {
  escolhida: FaixaDeFiltro | null;
  onEscolher: (faixa: FaixaDeFiltro | null) => void;
};

// explica as cores dos preços no mapa e filtra por elas
export const LegendaPrecos = ({ escolhida, onEscolher }: LegendaPrecosProps) => (
  <div
    role='group'
    aria-label='Mostrar por faixa de preço'
    className='absolute bottom-3 left-3 flex gap-1 rounded-xl border bg-background p-1 shadow-sm'
  >
    {FAIXAS_DE_FILTRO.map((faixa) => (
      <Button
        key={faixa}
        size='sm'
        variant={faixa === escolhida ? "secondary" : "ghost"}
        aria-pressed={faixa === escolhida}
        onClick={() => onEscolher(faixa === escolhida ? null : faixa)}
      >
        <span className={`size-2.5 rounded-full ${OPCOES[faixa].cor}`} />
        {OPCOES[faixa].rotulo}
      </Button>
    ))}
  </div>
);
