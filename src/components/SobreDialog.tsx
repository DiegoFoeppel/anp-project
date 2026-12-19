import { Info } from "lucide-react";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";

const Link = ({ href, children }: { href: string; children: string }) => (
  <a
    href={href}
    target='_blank'
    rel='noopener noreferrer'
    className='underline underline-offset-3 hover:text-foreground'
  >
    {children}
  </a>
);

// botão discreto com o aviso de projeto independente e a origem dos dados
export const SobreDialog = () => (
  <Dialog>
    <DialogTrigger
      render={
        <Button
          variant='ghost'
          size='sm'
          className='w-full shrink-0 text-muted-foreground'
        />
      }
    >
      <Info data-icon='inline-start' />
      Sobre e fontes
    </DialogTrigger>

    <DialogContent className='max-h-[85dvh] overflow-y-auto sm:max-w-md'>
      <DialogHeader>
        <DialogTitle>Sobre e fontes</DialogTitle>
        <DialogDescription>
          PostosBR é um projeto independente, sem vínculo com a ANP, com os postos,
          com as distribuidoras nem com qualquer governo.
        </DialogDescription>
      </DialogHeader>

      <section className='flex flex-col gap-1.5'>
        <h3 className='font-medium'>Aviso</h3>
        <p className='text-muted-foreground'>
          Os preços são de uma pesquisa por amostra: nem todo posto tem preço, e
          o valor na bomba pode ter mudado desde a coleta. Alguns endereços e
          pontos no mapa vêm errados da base original.
        </p>
      </section>

      <section className='flex flex-col gap-1.5'>
        <h3 className='font-medium'>Fontes dos dados</h3>
        <ul className='flex list-disc flex-col gap-1.5 pl-4 text-muted-foreground'>
          <li>
            Postos: cadastro de revendedores da{" "}
            <Link href='https://www.gov.br/anp/pt-br'>ANP</Link> (Agência
            Nacional do Petróleo, Gás Natural e Biocombustíveis).
          </li>
          <li>
            Preços: Levantamento de Preços de Combustíveis, publicado toda semana
            pela ANP.
          </li>
          <li>
            Mapa base: <Link href='https://carto.com/about-carto/'>CARTO</Link>,
            com dados do{" "}
            <Link href='https://www.openstreetmap.org/copyright'>
              OpenStreetMap
            </Link>
            .
          </li>
        </ul>
      </section>
    </DialogContent>
  </Dialog>
);
