// helpers/postos.ts
import { type Info } from "./types";

// Filtros selecionados na tela: chave = campo do posto, valor = texto escolhido.
type Filtros = Record<string, string | undefined>;

export const aplicarFiltros = (
  posto: Record<string, unknown>,
  filtros: Filtros,
): boolean => {
  return Object.entries(filtros).every(([chave, valorFiltro]) => {
    // Se o filtro não foi selecionado, for 'TODOS' ou vazio, deixa o posto passar
    // Ignora a chave 'exibirPreco' aqui pois já foi tratada acima

    // Se o filtro não foi selecionado, for 'TODOS' ou string vazia "", deixa o posto passar
    if (!valorFiltro) return true;

    const valorPosto = posto[chave as keyof typeof posto];

    // Se o valor for string, faz comparação case-insensitive
    if (typeof valorPosto === "string") {
      return valorPosto.toLowerCase() === String(valorFiltro).toLowerCase();
    }

    return valorPosto === valorFiltro;
  });
};

// busca por nome na barra lateral; vale para a lista e para o mapa
export const filtrarPorNome = <T extends { razaoSocial?: string | null }>(
  postos: T[],
  busca: string,
): T[] => {
  const termo = busca.trim().toLowerCase();
  if (!termo) return postos;
  return postos.filter((p) => (p.razaoSocial ?? "").toLowerCase().includes(termo));
};

// A API manda `preco` como texto com vírgula ("7,29") e `precoNumero` já convertido.
// Aceita também número puro. Devolve null quando não há valor válido.
export const precoComoNumero = (p: {
  preco?: string | number | null;
  precoNumero?: number | null;
}): number | null => {
  if (typeof p.precoNumero === "number" && Number.isFinite(p.precoNumero)) {
    return p.precoNumero;
  }
  if (typeof p.preco === "number") {
    return Number.isFinite(p.preco) ? p.preco : null;
  }
  if (!p.preco) return null;

  const n = Number(String(p.preco).replace(/[^\d,.-]/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
};

export const getPreco = (postos: Info[], combustivel: string) => {
  const data = postos.map((posto) => {
    const itemPreco = posto.precos?.find(
      (p: any) => p.produto.toUpperCase() === combustivel.toUpperCase(),
    );

    return {
      ...posto,
      precoExibicao: itemPreco ? precoComoNumero(itemPreco) : null,
      dataColeta: itemPreco?.dataColeta ?? null,
    };
  });

  return data;
};

// 1. Derivação para o Mapa
export const getPostosParaMapa = (
  postos: any[],
  filtros: Filtros,
  combustivel: string,
  mode: boolean,
) => {
  if (!postos) return [];
  return getPreco(postos, combustivel).filter((posto) => {
    // sem coordenada não há onde desenhar o marcador
    if (typeof posto.lat !== "number" || typeof posto.lng !== "number") {
      return false;
    }
    if (mode && posto.precoExibicao === null) {
      return false;
    }
    return aplicarFiltros(posto, filtros);
  });
};

// 2. Derivação para a Lista
// ordem: "MENOR_PRECO" (padrão, também para ""), "MAIOR_PRECO", "NOME" ou "DISTANCIA".
// Postos sem preço do combustível ficam sempre no fim.
export const getPostosParaLista = (
  postos: any[],
  combustivelAtivo: string,
  filtros: Filtros,
  ordem: string = "MENOR_PRECO",
  mode: boolean,
) => {
  if (!postos) return [];

  return getPreco(postos, combustivelAtivo)
    .filter((posto) => {
      // mode true: só postos com preço; mode false: todos
      if (mode && posto.precoExibicao === null) {
        return false;
      }

      return aplicarFiltros(posto, filtros);
    })
    .sort((a, b) => {
      if (ordem === "DISTANCIA") {
        return (a.distancia ?? Infinity) - (b.distancia ?? Infinity);
      }

      if (ordem === "NOME") {
        return (a.razaoSocial ?? "").localeCompare(b.razaoSocial ?? "");
      }

      if (a.precoExibicao === null && b.precoExibicao === null) return 0;
      if (a.precoExibicao === null) return 1;
      if (b.precoExibicao === null) return -1;

      return ordem === "MAIOR_PRECO"
        ? b.precoExibicao - a.precoExibicao
        : a.precoExibicao - b.precoExibicao;
    });
};

// data mais nova (AAAA-MM-DD) entre os preços exibidos; null sem nenhum preço
export const coletaMaisRecente = (
  postos: { dataColeta?: string | null }[],
): string | null =>
  postos.reduce<string | null>(
    (maior, { dataColeta }) =>
      dataColeta && (!maior || dataColeta > maior) ? dataColeta : maior,
    null,
  );

const DIA = 86_400_000;

export const diasEntre = (de: string, ate: Date | string) =>
  Math.floor((new Date(ate).getTime() - new Date(de).getTime()) / DIA);

// "há 3 meses"; vazio enquanto o preço ainda é recente (até 2 semanas)
export const idadeDaColeta = (data: string, hoje: Date | string) => {
  const dias = diasEntre(data, hoje);
  if (dias <= 14) return "";
  return dias < 60 ? `há ${dias} dias` : `há ${Math.floor(dias / 30)} meses`;
};
