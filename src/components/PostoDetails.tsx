import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import LinhaPreco from "./LinhaPreco";
import type { Info } from "@/helpers/types";

type PostoDetailsProps = {
  posto: Info | null;
  onClose: () => void;
};

export function PostoDetails({ posto, onClose }: PostoDetailsProps) {
  if (!posto) return null;

  return (
    // não modal: o mapa e a lista continuam usáveis com o painel aberto
    <Sheet
      open
      onOpenChange={(open) => !open && onClose()}
      modal={false}
      disablePointerDismissal
    >
      <SheetContent showOverlay={false}>
        <SheetHeader>
          <SheetTitle>Detalhes do posto</SheetTitle>
          <SheetDescription className='sr-only'>
            Endereço, bandeira e preços
          </SheetDescription>
        </SheetHeader>
        <div className='grid flex-1 auto-rows-min gap-3 overflow-y-auto px-4'>
          <p>Nome: {posto.razaoSocial}</p>
          <p>Endereço: {posto.endereco}</p>
          <p>Bairro: {posto.bairro || "não informado"}</p>
          <p>Bandeira: {posto.distribuidora || "não informada"}</p>
          {(posto.lat === null || posto.lng === null) && (
            <p className='text-muted-foreground'>Sem localização no mapa.</p>
          )}

          {posto.precos.length > 0 ? (
            posto.precos.map((preco) => (
              <LinhaPreco item={preco} key={preco.produto} />
            ))
          ) : (
            <p className='text-muted-foreground'>
              Sem preço no levantamento da ANP.
            </p>
          )}
        </div>
        <SheetFooter>
          <SheetClose render={<Button variant='outline'>Fechar</Button>} />
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
