import { keepPreviousData, queryOptions, useQuery } from "@tanstack/react-query";
import {
  getPostos,
  getPostosPorCoordenadas,
  type BuscaPostosResponse,
} from "@/services/postosService";
import type { Busca } from "@/helpers/url";

const buscar = async (busca: Busca): Promise<BuscaPostosResponse> => {
  if (busca.tipo === "perto") {
    const data = await getPostosPorCoordenadas(busca.lat, busca.lng, busca.raio);
    return { postos: data.postos, filtros: data.filtros, cidade: null };
  }
  return getPostos(
    busca.tipo === "cnpj"
      ? { cnpj: busca.cnpj }
      : { municipio: busca.municipio, uf: busca.uf },
  );
};

// a mesma chave serve à tela e à caixa de pesquisa, que confere antes de aplicar
export const opcoesDaBusca = (busca: Busca | null) =>
  queryOptions({
    queryKey: ["postos", busca],
    queryFn: () => buscar(busca as Busca),
    staleTime: 5 * 60_000,
  });

export const usePostosQuery = (busca: Busca | null) =>
  useQuery({
    ...opcoesDaBusca(busca),
    enabled: busca !== null,
    // enquanto a próxima busca carrega, a anterior continua na tela
    placeholderData: busca ? keepPreviousData : undefined,
  });
