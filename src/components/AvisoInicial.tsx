import { MapPinned } from "lucide-react";

// ocupa a barra lateral enquanto ainda não há postos para listar
export const AvisoInicial = () => (
  <div className='flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center'>
    <div className='flex size-12 items-center justify-center rounded-full border bg-card text-muted-foreground'>
      <MapPinned className='size-5' />
    </div>
    <p className='font-medium text-foreground'>Escolha onde procurar</p>
    <p className='text-sm text-muted-foreground'>
      Pesquise uma cidade ou CNPJ, ou use "Perto de mim". Os postos, preços e
      filtros aparecem aqui.
    </p>
  </div>
);
