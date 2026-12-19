import { ChartColumn } from "lucide-react";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import {
  formatarDataBR,
  formatarPreco,
  unidadeDoProduto,
} from "@/helpers/functions";

type ResumoDePrecosProps = {
  resumo: {
    media: number;
    menor: number;
    maior: number;
    total: number;
    // postos fora das contas por terem preço velho
    antigos: number;
  };
  combustivel: string;
  // "Fortaleza, CE"; vazio na busca por perto
  local: string;
  coleta: string;
  // "há 3 meses"; vazio quando o preço é recente
  idade: string;
};

// lugar das métricas da lista atual: as próximas entram aqui
export const ResumoDePrecos = ({
  resumo,
  combustivel,
  local,
  coleta,
  idade,
}: ResumoDePrecosProps) => {
  const unidade = unidadeDoProduto(combustivel);
  const metricas = [
    { rotulo: "Preço médio", valor: formatarPreco(resumo.media), unidade },
    { rotulo: "Preços comparados", valor: String(resumo.total), unidade: "" },
    { rotulo: "Menor preço", valor: formatarPreco(resumo.menor), unidade },
    { rotulo: "Maior preço", valor: formatarPreco(resumo.maior), unidade },
  ];

  return (
    <Dialog>
      <DialogTrigger
        render={<Button variant='outline' className='w-full shrink-0' />}
      >
        <ChartColumn data-icon='inline-start' />
        Resumo de preços
        <span className='ml-auto font-normal text-muted-foreground'>
          coleta de {formatarDataBR(coleta).slice(0, 5)}
        </span>
      </DialogTrigger>

      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>Resumo de preços</DialogTitle>
          <DialogDescription>
            {[combustivel, local].filter(Boolean).join(" · ")}, conforme os
            filtros escolhidos.
          </DialogDescription>
        </DialogHeader>

        <dl className='grid grid-cols-2 gap-2'>
          {metricas.map((m) => (
            <div key={m.rotulo} className='rounded-lg border p-3'>
              <dt className='text-muted-foreground'>{m.rotulo}</dt>
              <dd className='text-xl font-semibold tabular-nums'>
                {m.valor}
                <span className='text-sm font-normal text-muted-foreground'>
                  {" "}
                  {m.unidade}
                </span>
              </dd>
            </div>
          ))}
        </dl>

        <p className='text-muted-foreground'>
          Preços coletados até {formatarDataBR(coleta)}
          {idade && ` (${idade})`}.
          {resumo.antigos > 0 &&
            ` Ficaram de fora ${resumo.antigos} com preço de mais de 30 dias antes disso.`}
        </p>
      </DialogContent>
    </Dialog>
  );
};
