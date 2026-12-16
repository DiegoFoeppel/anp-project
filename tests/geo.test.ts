import { describe, expect, it } from "vitest";
import {
  circulo,
  formatarDistancia,
  limitesDoRaio,
  mensagemDeLocalizacao,
} from "../src/helpers/geo";
import { getPostosParaLista } from "../src/helpers/postos";

const ponto = { lat: -3.7319, lng: -38.5267 };

// distância em metros entre dois pontos (haversine)
const metros = (lng: number, lat: number) => {
  const rad = Math.PI / 180;
  const a =
    Math.sin(((lat - ponto.lat) * rad) / 2) ** 2 +
    Math.cos(ponto.lat * rad) *
      Math.cos(lat * rad) *
      Math.sin(((lng - ponto.lng) * rad) / 2) ** 2;
  return 2 * 6_371_008.8 * Math.asin(Math.sqrt(a));
};

describe("busca por perto", () => {
  it("desenha um anel fechado na distância do raio", () => {
    const anel = circulo(ponto, 5000).geometry.coordinates[0];
    expect(anel[0]).toEqual(anel[anel.length - 1]);
    for (const [lng, lat] of anel) {
      expect(metros(lng, lat)).toBeGreaterThan(4980);
      expect(metros(lng, lat)).toBeLessThan(5020);
    }
  });

  it("enquadra o raio em volta do ponto", () => {
    const [[oeste, sul], [leste, norte]] = limitesDoRaio(ponto, 2000);
    expect((oeste + leste) / 2).toBeCloseTo(ponto.lng);
    expect((sul + norte) / 2).toBeCloseTo(ponto.lat);
  });

  it("formata metros e quilômetros", () => {
    expect(formatarDistancia(850)).toBe("850 m");
    expect(formatarDistancia(1234)).toBe("1,2 km");
    expect(formatarDistancia(5000)).toBe("5 km");
  });

  it("explica cada falha de localização", () => {
    expect(mensagemDeLocalizacao(1)).toContain("negado");
    expect(mensagemDeLocalizacao(3)).toContain("demorou");
    expect(mensagemDeLocalizacao(2)).toContain("Não foi possível");
  });

  it("ordena pela distância", () => {
    const postos = [
      { distancia: 900, precos: [] },
      { distancia: 100, precos: [] },
    ];
    const lista = getPostosParaLista(postos, "ETANOL", {}, "DISTANCIA", false);
    expect(lista.map((p) => p.distancia)).toEqual([100, 900]);
  });
});
