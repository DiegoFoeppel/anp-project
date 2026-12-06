import {
  aleLogo,
  ipirangaLogo,
  petrobrasLogo,
  shellLogo,
  spLogo,
} from "./logos";

// Fonte única da "bandeira" de um posto.
//
// A API só manda `distribuidora` (cadastro de revendedores da ANP), que cobre todos os
// postos e usa nomes curtos: VIBRA, IPIRANGA, RAIZEN, ALE, SP, "BANDEIRA BRANCA"...
// A coluna `bandeira` do LPC não serve: nas linhas de GLP ela traz a marca do gás
// (ULTRAGAZ, LIQUIGÁS), e um mesmo CNPJ chega a ter mais de uma.
const LOGOS: Record<string, string> = {
  RAIZEN: shellLogo,
  IPIRANGA: ipirangaLogo,
  VIBRA: petrobrasLogo,
  ALE: aleLogo,
  SP: spLogo,
};

const normalizar = (nome: string) =>
  nome
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toUpperCase();

// Devolve a chave de LOGOS do posto, ou null quando não há logo.
// Aceita variações que começam com o nome da bandeira ("RAIZEN MIME" -> "RAIZEN"),
// mas só em palavra inteira, para "ALESAT" não virar "ALE".
export function chaveBandeira(distribuidora?: string | null): string | null {
  if (!distribuidora) return null;

  const nome = normalizar(distribuidora);
  if (LOGOS[nome]) return nome;

  return Object.keys(LOGOS).find((chave) => nome.startsWith(`${chave} `)) ?? null;
}

export function logoDaBandeira(distribuidora?: string | null) {
  const chave = chaveBandeira(distribuidora);
  return chave ? LOGOS[chave] : undefined;
}

export function isBandeiraBranca(distribuidora?: string | null): boolean {
  if (!distribuidora) return false;
  const nome = normalizar(distribuidora);
  return nome === "BANDEIRA BRANCA" || nome === "BRANCA";
}
