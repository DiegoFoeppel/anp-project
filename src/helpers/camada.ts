import { chaveBandeira } from "./bandeiras";
import { formatarPreco } from "./functions";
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
  // quem tem preço é desenhado por cima
  ordem: number;
};

export const postosParaGeoJSON = (
  postos: Info[],
  tema: string,
): GeoJSON.FeatureCollection<GeoJSON.Point, PropriedadesPosto> => ({
  type: "FeatureCollection",
  features: postos.flatMap((posto) => {
    if (posto.lat === null || posto.lng === null) return [];

    const marca = chaveBandeira(posto.distribuidora) ?? "";
    const temPreco = typeof posto.precoExibicao === "number";
    const preco = temPreco ? formatarPreco(posto.precoExibicao as number) : "";

    return [
      {
        type: "Feature" as const,
        properties: {
          id: posto.codigoSimp,
          nome: posto.razaoSocial ?? "Posto sem nome",
          icone: `posto|${tema}|${marca}|${preco}`,
          marca,
          preco,
          ordem: temPreco ? 1 : 0,
        },
        geometry: { type: "Point" as const, coordinates: [posto.lng, posto.lat] },
      },
    ];
  }),
});
