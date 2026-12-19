import { tiposCombustiveis } from "./functions";
import { FAIXAS_DE_FILTRO, type FaixaDeFiltro } from "./postos";

// O que está na tela mora na URL: dá para recarregar, voltar e compartilhar.

export type Busca =
  | { tipo: "cidade"; municipio: string; uf: string }
  | { tipo: "cnpj"; cnpj: string }
  | { tipo: "perto"; lat: number; lng: number; raio: number };

export const ORDENS = ["distancia", "preco", "maior", "nome"] as const;
export type Ordem = (typeof ORDENS)[number];

export type EstadoUrl = {
  busca: Busca | null;
  combustivel: string | null;
  bairro: string;
  bandeira: string;
  soComPreco: boolean;
  faixa: FaixaDeFiltro | null;
  // null = padrão: distância na busca por perto, menor preço nas outras
  ordem: Ordem | null;
  // codigoSimp do posto com o painel aberto
  posto: string | null;
};

export const RAIOS = [2000, 5000, 10000];
export const RAIO_PADRAO = 5000;

const coordenada = (valor: string | null, limite: number) => {
  if (!valor) return null;
  const n = Number(valor);
  return Number.isFinite(n) && Math.abs(n) <= limite ? n : null;
};

const lerBusca = (p: URLSearchParams): Busca | null => {
  const lat = coordenada(p.get("lat"), 90);
  const lng = coordenada(p.get("lng"), 180);
  if (lat !== null && lng !== null) {
    const raio = Number(p.get("raio"));
    return {
      tipo: "perto",
      lat,
      lng,
      raio: RAIOS.includes(raio) ? raio : RAIO_PADRAO,
    };
  }

  const cnpj = p.get("cnpj") ?? "";
  if (/^\d{14}$/.test(cnpj)) return { tipo: "cnpj", cnpj };

  const municipio = p.get("cidade");
  const uf = p.get("uf");
  return municipio && uf ? { tipo: "cidade", municipio, uf } : null;
};

export const lerUrl = (texto: string): EstadoUrl => {
  const p = new URLSearchParams(texto);
  const combustivel = p.get("combustivel");

  return {
    busca: lerBusca(p),
    combustivel:
      combustivel && tiposCombustiveis.includes(combustivel)
        ? combustivel
        : null,
    bairro: p.get("bairro") ?? "",
    bandeira: p.get("bandeira") ?? "",
    soComPreco: p.get("precos") === "1",
    faixa: FAIXAS_DE_FILTRO.find((x) => x === p.get("faixa")) ?? null,
    ordem: ORDENS.find((o) => o === p.get("ordem")) ?? null,
    posto: p.get("posto"),
  };
};

export const escreverUrl = (estado: EstadoUrl) => {
  const p = new URLSearchParams();
  const { busca } = estado;

  if (busca?.tipo === "cidade") {
    p.set("cidade", busca.municipio);
    p.set("uf", busca.uf);
  } else if (busca?.tipo === "cnpj") {
    p.set("cnpj", busca.cnpj);
  } else if (busca?.tipo === "perto") {
    p.set("lat", busca.lat.toFixed(6));
    p.set("lng", busca.lng.toFixed(6));
    p.set("raio", String(busca.raio));
  }

  if (estado.combustivel) p.set("combustivel", estado.combustivel);
  if (estado.bairro) p.set("bairro", estado.bairro);
  if (estado.bandeira) p.set("bandeira", estado.bandeira);
  if (estado.soComPreco) p.set("precos", "1");
  if (estado.faixa) p.set("faixa", estado.faixa);
  if (estado.ordem) p.set("ordem", estado.ordem);
  if (estado.posto) p.set("posto", estado.posto);

  const texto = p.toString();
  return texto ? `?${texto}` : "";
};
