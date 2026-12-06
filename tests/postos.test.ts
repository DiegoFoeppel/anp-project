import { describe, expect, it } from "vitest";
import { aplicarFiltros, getPostosParaLista } from "../src/helpers/postos";

const base = {
  id: "1",
  cnpj: "00000000000191",
  bairro: "CENTRO",
  bandeira: "SHELL",
  precos: [{ produto: "GASOLINA COMUM", preco: 6.5 }],
};

describe("aplicarFiltros", () => {
  it("deixa passar quando não há filtro selecionado", () => {
    expect(aplicarFiltros(base as never, { bairro: "", bandeira: "" })).toBe(true);
  });

  it("filtra por bandeira ignorando caixa", () => {
    expect(aplicarFiltros(base as never, { bandeira: "shell" })).toBe(true);
    expect(aplicarFiltros(base as never, { bandeira: "IPIRANGA" })).toBe(false);
  });
});

describe("getPostosParaLista", () => {
  const postos = [
    base,
    { ...base, id: "2", bandeira: "IPIRANGA", precos: [] },
  ];

  it("mantém só os postos da bandeira escolhida", () => {
    const r = getPostosParaLista(postos, "GASOLINA COMUM", { bandeira: "IPIRANGA" }, "", false);
    expect(r.map((p) => p.id)).toEqual(["2"]);
  });

  it("no modo 'com preços' remove postos sem preço do combustível", () => {
    const r = getPostosParaLista(postos, "GASOLINA COMUM", {}, "", true);
    expect(r.map((p) => p.id)).toEqual(["1"]);
  });
});
