import { describe, expect, it } from "vitest";
import { postosParaGeoJSON } from "../src/helpers/camada";
import type { Info } from "../src/helpers/types";

const posto = (extra: Partial<Info>) =>
  ({
    codigoSimp: "1",
    razaoSocial: "POSTO ALFA",
    distribuidora: "RAIZEN",
    lat: -3.7,
    lng: -38.5,
    precos: [],
    ...extra,
  }) as Info;

describe("camada de postos no mapa", () => {
  it("deixa de fora quem não tem coordenada", () => {
    const { features } = postosParaGeoJSON(
      [posto({ lat: null }), posto({ codigoSimp: "2" })],
      "dark",
    );
    expect(features.map((f) => f.properties.id)).toEqual(["2"]);
    expect(features[0].geometry.coordinates).toEqual([-38.5, -3.7]);
  });

  it("reaproveita a imagem de mesma bandeira e preço", () => {
    const { features } = postosParaGeoJSON(
      [
        posto({ precoExibicao: 6.39 }),
        posto({ codigoSimp: "2", precoExibicao: 6.39 }),
        posto({ codigoSimp: "3", precoExibicao: null }),
      ],
      "dark",
    );
    expect(features[0].properties.icone).toBe(features[1].properties.icone);
    expect(features[2].properties.preco).toBe("");
    expect(features[2].properties.ordem).toBe(0);
  });
});
