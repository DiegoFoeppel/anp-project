export type Ponto = { lat: number; lng: number };

const METROS_POR_GRAU = 111_320;

// polígono aproximando um círculo, para desenhar o raio da busca no mapa
export const circulo = (
  { lat, lng }: Ponto,
  raioMetros: number,
  lados = 64,
): GeoJSON.Feature<GeoJSON.Polygon> => {
  const dLat = raioMetros / METROS_POR_GRAU;
  const dLng = dLat / Math.cos((lat * Math.PI) / 180);
  const anel = Array.from({ length: lados }, (_, i) => {
    const angulo = (i / lados) * 2 * Math.PI;
    return [lng + dLng * Math.cos(angulo), lat + dLat * Math.sin(angulo)];
  });
  anel.push(anel[0]);

  return {
    type: "Feature",
    properties: {},
    geometry: { type: "Polygon", coordinates: [anel] },
  };
};

// cantos [sudoeste, nordeste] que enquadram o círculo
export const limitesDoRaio = (
  { lat, lng }: Ponto,
  raioMetros: number,
): [[number, number], [number, number]] => {
  const dLat = raioMetros / METROS_POR_GRAU;
  const dLng = dLat / Math.cos((lat * Math.PI) / 180);
  return [
    [lng - dLng, lat - dLat],
    [lng + dLng, lat + dLat],
  ];
};

// acima disso o navegador está chutando (comum em computador, sem GPS)
export const MARGEM_IMPRECISA_METROS = 500;
// acima do maior raio de busca o resultado não diz nada sobre "perto de mim"
export const MARGEM_INUTIL_METROS = 10_000;

// códigos de GeolocationPositionError; 0 = navegador sem suporte
export const mensagemDeLocalizacao = (codigo: number) => {
  if (codigo === 1) {
    return "Acesso à localização negado. Libere nas permissões do site ou marque um ponto no mapa.";
  }
  if (codigo === 3) {
    return "A localização demorou demais. Tente de novo ou marque um ponto no mapa.";
  }
  if (codigo === 0) {
    return "Este navegador não informa a localização. Marque um ponto no mapa.";
  }
  return "Não foi possível obter sua localização. Marque um ponto no mapa.";
};

export const formatarDistancia = (metros: number) =>
  metros < 1000
    ? `${Math.round(metros)} m`
    : `${(metros / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} km`;

const mediana = (valores: number[]) =>
  [...valores].sort((a, b) => a - b)[Math.floor(valores.length / 2)];

// cantos [sudoeste, nordeste] que enquadram os postos de uma cidade. Ficam de
// fora os pontos muito longe do miolo (coordenada errada na base ou distrito
// isolado), que afastariam o mapa demais. null = menos de dois pontos.
export const limitesDosPostos = (
  postos: { lat: number | null; lng: number | null }[],
): [[number, number], [number, number]] | null => {
  const pontos = postos.filter(
    (p): p is Ponto => p.lat !== null && p.lng !== null,
  );
  if (pontos.length < 2) return null;

  const centro = {
    lat: mediana(pontos.map((p) => p.lat)),
    lng: mediana(pontos.map((p) => p.lng)),
  };
  const escala = Math.cos((centro.lat * Math.PI) / 180);
  const distancias = pontos.map(
    (p) =>
      Math.hypot(p.lat - centro.lat, (p.lng - centro.lng) * escala) *
      METROS_POR_GRAU,
  );
  // 3x a distância que cobre 75% dos postos, e nunca menos de 5 km
  const tresQuartos = [...distancias].sort((a, b) => a - b)[
    Math.floor((distancias.length - 1) * 0.75)
  ];
  const corte = Math.max(3 * tresQuartos, 5_000);
  const perto = pontos.filter((_, i) => distancias[i] <= corte);

  const lats = perto.map((p) => p.lat);
  const lngs = perto.map((p) => p.lng);
  return [
    [Math.min(...lngs), Math.min(...lats)],
    [Math.max(...lngs), Math.max(...lats)],
  ];
};
