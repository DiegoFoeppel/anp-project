import { describe, expect, it } from "vitest";
import {
  formatarCep,
  formatarCnpj,
  formatarPreco,
  siglaDoProduto,
  tiposCombustiveis,
  unidadeDoProduto,
} from "../src/helpers/functions";
import { filtrarPorNome } from "../src/helpers/postos";

describe("formatação", () => {
  it("mostra o preço com vírgula", () => {
    // o espaço entre R$ e o número é não separável
    expect(formatarPreco(6.5).replace(/\s/g, " ")).toBe("R$ 6,50");
  });

  it("usa a unidade de cada combustível", () => {
    expect(unidadeDoProduto("GASOLINA COMUM")).toBe("/L");
    expect(unidadeDoProduto("GNV")).toBe("/m³");
    expect(unidadeDoProduto("GLP")).toBe("/13 kg");
  });

  it("não repete sigla entre os combustíveis", () => {
    const siglas = [...tiposCombustiveis, "GLP"].map(siglaDoProduto);
    expect(new Set(siglas).size).toBe(siglas.length);
  });
});

describe("dados do posto", () => {
  it("pontua CNPJ e CEP", () => {
    expect(formatarCnpj("00000000000191")).toBe("00.000.000/0001-91");
    expect(formatarCep("01310100")).toBe("01310-100");
  });
});

describe("filtrarPorNome", () => {
  const postos = [{ razaoSocial: "POSTO ALFA" }, { razaoSocial: null }];

  it("ignora caixa e espaços nas pontas", () => {
    expect(filtrarPorNome(postos, " alfa ")).toEqual([postos[0]]);
  });

  it("sem texto, devolve tudo", () => {
    expect(filtrarPorNome(postos, "  ")).toBe(postos);
  });
});
