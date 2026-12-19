import { describe, expect, it } from "vitest";
import { escreverUrl, lerUrl } from "../src/helpers/url";

const vazio = lerUrl("");

describe("estado na URL", () => {
  it("sem parâmetros não há busca nem filtro", () => {
    expect(vazio.busca).toBeNull();
    expect(escreverUrl(vazio)).toBe("");
  });

  it("volta igual depois de escrever e ler", () => {
    const estado = {
      ...vazio,
      busca: { tipo: "cidade" as const, municipio: "SAO PAULO", uf: "SP" },
      combustivel: "DIESEL S10",
      bairro: "JARDIM SANTA FE",
      bandeira: "IPIRANGA",
      soComPreco: true,
      faixa: "barato" as const,
      posto: "123",
      ordem: "maior" as const,
    };
    expect(lerUrl(escreverUrl(estado))).toEqual(estado);
  });

  it("guarda o ponto e o raio da busca por perto", () => {
    const busca = { tipo: "perto" as const, lat: -3.7319, lng: -38.5267, raio: 2000 };
    expect(lerUrl(escreverUrl({ ...vazio, busca })).busca).toEqual(busca);
  });

  it("ignora valores inválidos digitados na URL", () => {
    expect(lerUrl("?lat=abc&lng=1").busca).toBeNull();
    expect(lerUrl("?cnpj=123").busca).toBeNull();
    expect(lerUrl("?ordem=xyz").ordem).toBeNull();
    expect(lerUrl("?combustivel=QUEROSENE").combustivel).toBeNull();
    expect(lerUrl("?lat=1&lng=2&raio=999999").busca).toMatchObject({
      raio: 5000,
    });
  });
});
