import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import PostoItem from "./PostoItem";
import type { Info } from "@/helpers/types";

type PostoDetailsProps = {
  posto: Info | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function PostoDetails({ posto, open, onOpenChange }: PostoDetailsProps) {
  if (!posto) return;

  const temPrecos = posto.precos.length > 0;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger render={<Button variant='outline'>Open</Button>} />
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Detalhes do posto</SheetTitle>
          <SheetDescription></SheetDescription>
        </SheetHeader>
        {/* <div className='grid flex-1 auto-rows-min gap-6 px-4'> */}
        <div className='grid flex-1 auto-rows-min gap-3 px-4'>
          <p>Nome: {posto?.razaoSocial}</p>
          <p>Endereço: {posto?.endereco}</p>
          <p>Bairro: {posto?.bairro}</p>
          <p>Distribuidora: {posto?.distribuidora}</p>
          {/* <p>Data Coleta: {posto?.dataColeta}</p> */}

          {temPrecos &&
            posto.precos.map((produto) => (
              <PostoItem item={produto} key={produto.produto} />
            ))}
        </div>
        <SheetFooter>
          {/* <Button type='submit'>Save changes</Button> */}
          <SheetClose render={<Button variant='outline'>Fechar</Button>} />
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
