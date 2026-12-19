// Formato devolvido por GET /api/lpc (ver anp-backend, db/queries.ts).
// `bandeira`, `nome` e `dataColeta` não vêm mais da API: ficam opcionais por legado.
export type Info = {
  codigoSimp: string;
  cnpj: string;
  uf: string | null;
  razaoSocial: string | null;
  distribuidora: string | null;
  endereco: string | null;
  cidade: string | null;
  cep: string | null;
  bairro: string | null;
  lat: number | null;
  lng: number | null;
  precos: Preco[];
  // metros até o ponto marcado; só vem na busca por perto
  distancia?: number;
  // calculado no frontend por getPreco, para o combustível escolhido
  precoExibicao?: number | null;
  // preço muito atrás da coleta mais nova: não entra em cor nem em média
  precoAntigo?: boolean;
  nome?: string | null;
  dataColeta?: string | null;
};

export type Filtros = {
  bairros: string[];
  bandeiras: string[];
};

export type Preco = {
  produto: string;
  // texto cru da API, com vírgula decimal (ex.: "7,29")
  preco: string | number | null;
  // valor já convertido pela API (ex.: 7.29)
  precoNumero?: number | null;
  dataColeta?: string | null;
};

export type QueryType = "cnpj" | "municipio";

export type Cidade = {
  nome: string;
  uf: string;
  lat: number | null;
  lng: number | null;
};

export type CidadeOption = {
  municipio: string;
  uf: string;
  label: string; // "Fortaleza - CE", pro que aparece na tela
  value: string; // "FORTALEZA-CE", chave única pro Command usar internamente
};

export type CidadeOption2 = {
  municipio: string;
  uf: string;
};

export type Props = {
  municipio?: string;
  uf?: string;
  cnpj?: string;
};
