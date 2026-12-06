import { describe, expect, it } from "vitest";
import {
  chaveBandeira,
  isBandeiraBranca,
  logoDaBandeira,
} from "../src/helpers/bandeiras";

describe("chaveBandeira", () => {
  it("reconhece as distribuidoras com logo", () => {
    for (const nome of ["RAIZEN", "IPIRANGA", "VIBRA", "ALE", "SP"]) {
      expect(chaveBandeira(nome)).toBe(nome);
    }
  });

  it("ignora caixa, acento e espaços sobrando", () => {
    expect(chaveBandeira("  Ipiranga ")).toBe("IPIRANGA");
  });

  it("associa variações com o nome da bandeira no começo (RAIZEN MIME)", () => {
    expect(chaveBandeira("RAIZEN MIME")).toBe("RAIZEN");
  });

  it("não confunde nomes que só começam com as mesmas letras", () => {
    expect(chaveBandeira("ALESAT")).toBeNull();
    expect(chaveBandeira("SPEED")).toBeNull();
  });

  it("devolve null para bandeira branca, vazio e distribuidoras sem logo", () => {
    expect(chaveBandeira("BANDEIRA BRANCA")).toBeNull();
    expect(chaveBandeira("RODOIL")).toBeNull();
    expect(chaveBandeira("")).toBeNull();
    expect(chaveBandeira(null)).toBeNull();
    expect(chaveBandeira(undefined)).toBeNull();
  });
});

describe("logoDaBandeira", () => {
  it("devolve um logo para as bandeiras conhecidas e undefined para as outras", () => {
    expect(logoDaBandeira("VIBRA")).toBeTruthy();
    expect(logoDaBandeira("RAIZEN MIME")).toBe(logoDaBandeira("RAIZEN"));
    expect(logoDaBandeira("BANDEIRA BRANCA")).toBeUndefined();
  });
});

describe("isBandeiraBranca", () => {
  it("identifica postos sem bandeira", () => {
    expect(isBandeiraBranca("BANDEIRA BRANCA")).toBe(true);
    expect(isBandeiraBranca("bandeira branca")).toBe(true);
    expect(isBandeiraBranca("BRANCA")).toBe(true);
    expect(isBandeiraBranca("VIBRA")).toBe(false);
    expect(isBandeiraBranca(null)).toBe(false);
  });
});
