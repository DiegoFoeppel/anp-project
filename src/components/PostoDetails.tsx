import { useState } from "react";
import { Check, Copy, Fuel, MapPin, Navigation } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { logoDaBandeira } from "@/helpers/bandeiras";
import {
  diasDesde,
  formatarCep,
  formatarCnpj,
  formatarDataBR,
  formatarPreco,
  idadeDoPreco,
  unidadeDoProduto,
} from "@/helpers/functions";
import { precoComoNumero } from "@/helpers/postos";
import { cn } from "@/lib/utils";
import type { Info, Preco } from "@/helpers/types";
import LinhaPreco from "./LinhaPreco";

// preço mais velho que isso ganha destaque de atenção
const DIAS_PARA_DESATUALIZAR = 14;

type PostoDetailsProps = {
  posto: Info | null;
  combustivel: string;
  onClose: () => void;
};

const PrecoEmDestaque = ({
  combustivel,
  item,
}: {
  combustivel: string;
  item: Preco | undefined;
}) => {
  const valor = item ? precoComoNumero(item) : null;
  const dias = item?.dataColeta ? diasDesde(item.dataColeta) : null;

  return (
    <section className='rounded-xl border bg-card p-4'>
      <h3 className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
        {combustivel}
      </h3>

      {valor === null ? (
        <p className='mt-1 text-muted-foreground'>
          Sem preço no levantamento da ANP.
        </p>
      ) : (
        <>
          <p className='mt-1 text-3xl font-bold tabular-nums text-foreground'>
            {formatarPreco(valor)}
            <span className='text-sm font-normal text-muted-foreground'>
              {" "}
              {unidadeDoProduto(combustivel)}
            </span>
          </p>
          {dias !== null && (
            <p
              className={cn(
                "mt-1 text-xs",
                dias > DIAS_PARA_DESATUALIZAR
                  ? "text-destructive"
                  : "text-muted-foreground",
              )}
            >
              Coletado em {formatarDataBR(item?.dataColeta)}, {idadeDoPreco(dias)}
            </p>
          )}
        </>
      )}
    </section>
  );
};

const BotaoCopiar = ({ texto, rotulo }: { texto: string; rotulo: string }) => {
  const [copiado, setCopiado] = useState(false);

  const copiar = async () => {
    await navigator.clipboard.writeText(texto);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  return (
    <Button
      variant='ghost'
      size='icon-sm'
      className='shrink-0'
      aria-label={copiado ? "Copiado" : rotulo}
      title={copiado ? "Copiado" : rotulo}
      onClick={copiar}
    >
      {copiado ? <Check /> : <Copy />}
    </Button>
  );
};

export function PostoDetails({ posto, combustivel, onClose }: PostoDetailsProps) {
  if (!posto) return null;

  const logo = logoDaBandeira(posto.distribuidora);
  const escolhido = posto.precos.find((p) => p.produto === combustivel);
  // gás de cozinha (GLP) não faz parte do app
  const outros = posto.precos.filter(
    (p) => p.produto !== combustivel && p.produto !== "GLP",
  );

  const cidade = [posto.cidade, posto.uf].filter(Boolean).join(" - ");
  const regiao = [posto.bairro, cidade].filter(Boolean).join(", ");
  const enderecoCompleto = [posto.endereco, regiao].filter(Boolean).join(", ");

  const temLocal = posto.lat !== null && posto.lng !== null;
  const destino = temLocal ? `${posto.lat},${posto.lng}` : enderecoCompleto;
  const linkRota = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destino)}`;

  return (
    // não modal: o mapa e a lista continuam usáveis com o painel aberto
    <Sheet
      open
      onOpenChange={(open) => !open && onClose()}
      modal={false}
      disablePointerDismissal
    >
      <SheetContent showOverlay={false} className='gap-0'>
        <SheetHeader className='flex-row items-center gap-3 border-b pr-12'>
          {logo ? (
            <img
              src={logo}
              alt=''
              className='size-11 shrink-0 rounded-lg border object-contain p-1'
            />
          ) : (
            <div className='flex size-11 shrink-0 items-center justify-center rounded-lg border bg-muted text-muted-foreground'>
              <Fuel className='size-5' />
            </div>
          )}
          <div className='min-w-0'>
            <SheetTitle className='text-base leading-snug'>
              {posto.razaoSocial || "Posto sem nome"}
            </SheetTitle>
            <SheetDescription className='text-xs'>
              {posto.distribuidora || "Bandeira não informada"}
            </SheetDescription>
          </div>
        </SheetHeader>

        <div className='flex flex-1 flex-col gap-5 overflow-y-auto p-4'>
          <PrecoEmDestaque combustivel={combustivel} item={escolhido} />

          {outros.length > 0 && (
            <section>
              <h3 className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                Outros combustíveis
              </h3>
              {outros.map((preco) => (
                <LinhaPreco item={preco} key={preco.produto} />
              ))}
            </section>
          )}

          <section className='flex flex-col gap-2'>
            <h3 className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
              Localização
            </h3>
            <div className='flex items-start gap-2'>
              <MapPin className='mt-0.5 size-4 shrink-0 text-muted-foreground' />
              <div className='min-w-0 flex-1'>
                <p className='text-foreground'>{posto.endereco}</p>
                <p className='text-xs text-muted-foreground'>{regiao}</p>
                {posto.cep && (
                  <p className='text-xs text-muted-foreground'>
                    CEP {formatarCep(posto.cep)}
                  </p>
                )}
                {!temLocal && (
                  <p className='text-xs italic text-muted-foreground'>
                    Sem localização no mapa
                  </p>
                )}
              </div>
              <BotaoCopiar texto={enderecoCompleto} rotulo='Copiar endereço' />
            </div>
          </section>

          {posto.cnpj && (
            <section className='flex items-center justify-between border-t pt-3'>
              <p className='text-xs text-muted-foreground'>
                CNPJ{" "}
                <span className='tabular-nums text-foreground'>
                  {formatarCnpj(posto.cnpj)}
                </span>
              </p>
              <BotaoCopiar texto={posto.cnpj} rotulo='Copiar CNPJ' />
            </section>
          )}
        </div>

        <SheetFooter className='border-t'>
          <a
            href={linkRota}
            target='_blank'
            rel='noreferrer'
            className={cn(buttonVariants({ size: "lg" }), "w-full")}
          >
            <Navigation />
            Como chegar
          </a>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
