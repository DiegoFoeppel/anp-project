// helpers/postos.ts
import { type Info, type Preco } from "./types";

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

// além disso o preço não é comparável com os da coleta mais nova
export const DIAS_DE_VALIDADE = 30;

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

  const recente = coletaMaisRecente(data);
  return data.map((posto) => ({
    ...posto,
    precoAntigo:
      !!recente &&
      !!posto.dataColeta &&
      diasEntre(posto.dataColeta, recente) > DIAS_DE_VALIDADE,
  }));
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

      // um preço antigo não passa na frente dos atuais
      if (a.precoAntigo !== b.precoAntigo) return a.precoAntigo ? 1 : -1;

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

export type Faixas = { barato: number; caro: number };
export type Faixa = "barato" | "caro" | "";

type ComPreco = { precoExibicao?: number | null; precoAntigo?: boolean };

// preços que podem ser comparados entre si
export const precosExibidos = (postos: ComPreco[]) =>
  postos.flatMap((p) =>
    typeof p.precoExibicao === "number" && !p.precoAntigo
      ? [p.precoExibicao]
      : [],
  );

// cortes do quarto mais barato e do quarto mais caro. null = poucos preços ou
// todos parecidos demais para destacar alguém
export const faixasDePreco = (precos: number[]): Faixas | null => {
  if (precos.length < 5) return null;
  const ordenados = [...precos].sort((a, b) => a - b);
  const barato = ordenados[Math.floor((ordenados.length - 1) * 0.25)];
  const caro = ordenados[Math.ceil((ordenados.length - 1) * 0.75)];
  return barato < caro ? { barato, caro } : null;
};

export const faixaDoPreco = (
  preco: number | null | undefined,
  faixas: Faixas | null,
): Faixa => {
  if (typeof preco !== "number" || !faixas) return "";
  if (preco <= faixas.barato) return "barato";
  return preco >= faixas.caro ? "caro" : "";
};

export const resumoDePrecos = (precos: number[]) =>
  precos.length === 0
    ? null
    : {
        menor: Math.min(...precos),
        maior: Math.max(...precos),
        media: precos.reduce((soma, p) => soma + p, 0) / precos.length,
      };

// etanol rende cerca de 70% da gasolina: até essa proporção ele sai mais barato.
// null quando o posto não tem os dois preços
export const etanolOuGasolina = (precos: Preco[]) => {
  const de = (produto: string) => {
    const item = precos.find((p) => p.produto === produto);
    return item ? precoComoNumero(item) : null;
  };
  const etanol = de("ETANOL");
  const gasolina = de("GASOLINA COMUM");
  if (!etanol || !gasolina) return null;

  const percentual = Math.round((etanol / gasolina) * 100);
  return { percentual, melhor: percentual <= 70 ? "etanol" : "gasolina" };
};

export const FAIXAS_DE_FILTRO = ["barato", "medio", "caro"] as const;
export type FaixaDeFiltro = (typeof FAIXAS_DE_FILTRO)[number];

// só os postos da faixa escolhida; sem escolha (ou sem faixas), todos
export const filtrarPorFaixa = <T extends ComPreco>(
  postos: T[],
  escolhida: FaixaDeFiltro | null,
  faixas: Faixas | null,
): T[] => {
  if (!escolhida || !faixas) return postos;
  const alvo: Faixa = escolhida === "medio" ? "" : escolhida;
  return postos.filter(
    (p) =>
      typeof p.precoExibicao === "number" &&
      !p.precoAntigo &&
      faixaDoPreco(p.precoExibicao, faixas) === alvo,
  );
};
