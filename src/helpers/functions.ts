export function detectarTipoBusca(query: string): "cnpj" | "texto" {
  const soDigitos = query.replace(/\D/g, "");
  if (soDigitos.length >= 11) return "cnpj"; // já parece CNPJ sendo digitado
  return "texto";
}

export function formatarDataBR(
  dataIso: string | Date | null | undefined,
): string {
  if (!dataIso) return "";

  // Se a string for "YYYY-MM-DD", adicionamos "T00:00:00" para evitar
  // que o JavaScript converta para UTC e volte 1 dia por causa do fuso horário BR (-3h).
  const data =
    typeof dataIso === "string" && dataIso.length === 10
      ? new Date(`${dataIso}T00:00:00`)
      : new Date(dataIso);

  if (isNaN(data.getTime())) return "";

  return new Intl.DateTimeFormat("pt-BR").format(data);
}

export const formatarPreco = (valor: number) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// a API não manda a unidade: GNV é vendido por m³ e GLP por botijão
export const unidadeDoProduto = (produto: string) =>
  produto === "GNV" ? "/m³" : produto === "GLP" ? "/13 kg" : "/L";

const SIGLAS: Record<string, string> = {
  "GASOLINA COMUM": "GC",
  "GASOLINA ADITIVADA": "GA",
  ETANOL: "ET",
  "DIESEL S10": "S10",
  "DIESEL S500": "S500",
  GNV: "GNV",
  GLP: "GLP",
};

export const siglaDoProduto = (produto: string) =>
  SIGLAS[produto] ?? produto.slice(0, 3);

// "00000000000191" -> "00.000.000/0001-91"
export const formatarCnpj = (cnpj: string) =>
  cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");

export const formatarCep = (cep: string) =>
  cep.replace(/^(\d{5})(\d{3})$/, "$1-$2");

// dias entre a data "AAAA-MM-DD" e hoje; null se a data for inválida
export const diasDesde = (dataIso: string, hoje = new Date()) => {
  const data = new Date(`${dataIso.slice(0, 10)}T00:00:00`);
  if (isNaN(data.getTime())) return null;
  return Math.floor((hoje.getTime() - data.getTime()) / 86_400_000);
};

export const idadeDoPreco = (dias: number) => {
  if (dias <= 0) return "hoje";
  if (dias === 1) return "ontem";
  if (dias < 60) return `há ${dias} dias`;
  return `há ${Math.floor(dias / 30)} meses`;
};

export const colors: Record<string, string> = {
  ETANOL: "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300",
  "DIESEL S10":
    "bg-yellow-50 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300",
  "DIESEL S500":
    "bg-yellow-50 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300",
  "GASOLINA COMUM": "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
  "GASOLINA ADITIVADA":
    "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  GNV: "bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
  GLP: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
};

// usado na primeira visita, para a lista já abrir com preços
export const COMBUSTIVEL_PADRAO = "GASOLINA COMUM";

export const tiposCombustiveis = [
  "GASOLINA COMUM",
  "DIESEL S500",
  "GNV",
  "ETANOL",
  "DIESEL S10",
  "GASOLINA ADITIVADA",
];
