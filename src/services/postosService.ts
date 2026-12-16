import { api } from "@/api/axios";
import type { Cidade, Filtros, Info } from "@/helpers/types";

export type BuscaPostosParams = {
  municipio?: string;
  uf?: string;
  cnpj?: string;
};

export type BuscaPostosResponse = {
  postos: Info[];
  filtros: Filtros;
  cidade: Cidade | null;
};

export async function getCities(city: string) {
  const res = await api.get("/api/postos/cidades", {
    params: { cidade: city },
  });
  // com menos de 2 letras a API devolve [] no lugar de { cidades }
  return res.data.cidades ?? [];
}

// `params` cuida do encode (acentos, espaços), então não montamos query string na mão.
export async function getPostos(
  params: BuscaPostosParams,
): Promise<BuscaPostosResponse> {
  const res = await api.get("/api/lpc", { params });
  return res.data;
}

export async function getPostosPorCoordenadas(lat: number, lng: number) {
  const res = await api.get("/api/lpc/coordinates", { params: { lat, lng } });
  return res.data;
}
