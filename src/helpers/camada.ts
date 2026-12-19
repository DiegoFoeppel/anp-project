import { chaveBandeira } from "./bandeiras";
import { formatarPreco } from "./functions";
import { faixaDoPreco, type Faixa, type Faixas } from "./postos";
import type { Info } from "./types";

// com até esta quantidade dá para desenhar todos os postos separados
export const AGRUPAR_ACIMA_DE = 300;

export type PropriedadesPosto = {
  id: string;
  nome: string;
  // chave da imagem do marcador: postos iguais nisso dividem a mesma imagem
  icone: string;
  marca: string;
  preco: string;
  // cor do preço: entre os mais baratos, entre os mais caros ou neutro
  faixa: Faixa;
  // quem tem preço é desenhado por cima
  ordem: number;
};

export const postosParaGeoJSON = (
  postos: Info[],
  tema: string,
  faixas: Faixas | null = null,
): GeoJSON.FeatureCollection<GeoJSON.Point, PropriedadesPosto> => ({
  type: "FeatureCollection",
  features: postos.flatMap((posto) => {
    if (posto.lat === null || posto.lng === null) return [];

    const marca = chaveBandeira(posto.distribuidora) ?? "";
    const temPreco = typeof posto.precoExibicao === "number";
    const preco = temPreco ? formatarPreco(posto.precoExibicao as number) : "";

    const faixa = posto.precoAntigo
      ? ""
      : faixaDoPreco(posto.precoExibicao, faixas);

    return [
      {
        type: "Feature" as const,
        properties: {
          id: posto.codigoSimp,
          nome: posto.razaoSocial ?? "Posto sem nome",
          icone: `posto|${tema}|${marca}|${preco}|${faixa}`,
          marca,
          preco,
          faixa,
          ordem: temPreco ? 1 : 0,
        },
        geometry: { type: "Point" as const, coordinates: [posto.lng, posto.lat] },
      },
    ];
  }),
});
