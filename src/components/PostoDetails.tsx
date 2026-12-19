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
  formatarCep,
  formatarCnpj,
} from "@/helpers/functions";
import { formatarDistancia } from "@/helpers/geo";
import { cn } from "@/lib/utils";
import type { Info } from "@/helpers/types";
import { etanolOuGasolina } from "@/helpers/postos";
import LinhaPreco from "./LinhaPreco";

const TITULO = "text-sm font-medium text-foreground";

type PostoDetailsProps = {
  posto: Info | null;
  combustivel: string;
  onClose: () => void;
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

  const comparacao = etanolOuGasolina(posto.precos);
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
      {/* sem foco automático: o primeiro botão apareceria contornado ao abrir */}
      <SheetContent
        showOverlay={false}
        initialFocus={false}
        className='gap-0'
      >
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
              {posto.distancia != null &&
                ` · a ${formatarDistancia(posto.distancia)} do ponto`}
            </SheetDescription>
          </div>
        </SheetHeader>

        <div className='flex flex-1 flex-col gap-5 overflow-y-auto p-4'>
          <section>
            <h3 className={TITULO}>Preços</h3>
            {escolhido ? (
              <LinhaPreco item={escolhido} />
            ) : (
              <p className='text-xs text-muted-foreground'>
                Sem preço de {combustivel} no levantamento da ANP.
              </p>
            )}
            {outros.map((preco) => (
              <LinhaPreco item={preco} key={preco.produto} />
            ))}
            {comparacao && (
              <p className='mt-2 rounded-lg border bg-muted/50 p-2.5 text-xs text-muted-foreground'>
                <span className='font-medium text-foreground'>
                  {comparacao.melhor === "etanol"
                    ? "Aqui o etanol compensa."
                    : "Aqui a gasolina compensa."}
                </span>{" "}
                O etanol custa {comparacao.percentual}% da gasolina comum; ele
                vale a pena até cerca de 70%.
              </p>
            )}
          </section>

          <section className='flex flex-col gap-2'>
            <h3 className={TITULO}>Localização</h3>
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
