import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/api/axios", () => ({ api: { get: vi.fn() } }));

import { api } from "../src/api/axios";
import {
  getCities,
  getPostos,
  getPostosPorCoordenadas,
} from "../src/services/postosService";

const get = vi.mocked(api.get);

beforeEach(() => {
  get.mockReset();
  get.mockResolvedValue({ data: { cidades: [{ municipio: "SAO PAULO", uf: "SP" }] } });
});

describe("postosService", () => {
  it("getCities envia a cidade em params e devolve a lista", async () => {
    const r = await getCities("São Paulo");
    expect(get).toHaveBeenCalledWith("/api/postos/cidades", {
      params: { cidade: "São Paulo" },
    });
    expect(r).toEqual([{ municipio: "SAO PAULO", uf: "SP" }]);
  });

  it("getPostos envia município e UF em params (sem montar query string)", async () => {
    await getPostos({ municipio: "SÃO PAULO", uf: "SP" });
    expect(get).toHaveBeenCalledWith("/api/lpc", {
      params: { municipio: "SÃO PAULO", uf: "SP" },
    });
  });

  it("getPostos aceita só o CNPJ e mantém zeros à esquerda", async () => {
    await getPostos({ cnpj: "00000000000191" });
    expect(get).toHaveBeenCalledWith("/api/lpc", {
      params: { cnpj: "00000000000191" },
    });
  });

  it("getPostosPorCoordenadas usa lat e lng em params", async () => {
    await getPostosPorCoordenadas(-3.7, -38.5);
    expect(get).toHaveBeenCalledWith("/api/lpc/coordinates", {
      params: { lat: -3.7, lng: -38.5 },
    });
  });
});
