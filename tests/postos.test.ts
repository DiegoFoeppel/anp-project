import { describe, expect, it } from "vitest";
import {
  aplicarFiltros,
  coletaMaisRecente,
  etanolOuGasolina,
  faixaDoPreco,
  faixasDePreco,
  filtrarPorFaixa,
  resumoDePrecos,
  getPostosParaLista,
  getPostosParaMapa,
  idadeDaColeta,
  precosExibidos,
} from "../src/helpers/postos";

const base = {
  id: "1",
  cnpj: "00000000000191",
  bairro: "CENTRO",
  distribuidora: "SHELL",
  precos: [{ produto: "GASOLINA COMUM", preco: 6.5 }],
};

describe("aplicarFiltros", () => {
  it("deixa passar quando não há filtro selecionado", () => {
    expect(aplicarFiltros(base as never, { bairro: "", distribuidora: "" })).toBe(true);
  });

  it("filtra por distribuidora (a bandeira da UI) ignorando caixa", () => {
    expect(aplicarFiltros(base as never, { distribuidora: "shell" })).toBe(true);
    expect(aplicarFiltros(base as never, { distribuidora: "IPIRANGA" })).toBe(false);
  });
});

describe("getPostosParaLista", () => {
  const postos = [
    base,
    { ...base, id: "2", distribuidora: "IPIRANGA", precos: [] },
  ];

  it("mantém só os postos da distribuidora escolhida", () => {
    const r = getPostosParaLista(postos, "GASOLINA COMUM", { distribuidora: "IPIRANGA" }, "", false);
    expect(r.map((p) => p.id)).toEqual(["2"]);
  });

  it("no modo 'com preços' remove postos sem preço do combustível", () => {
    const r = getPostosParaLista(postos, "GASOLINA COMUM", {}, "", true);
    expect(r.map((p) => p.id)).toEqual(["1"]);
  });
});

describe("ordenação da lista", () => {
  const mk = (id: string, preco?: number, razaoSocial = id) => ({
    ...base,
    id,
    razaoSocial,
    precos: preco === undefined ? [] : [{ produto: "GASOLINA COMUM", preco }],
  });
  const postos = [mk("b", 7), mk("sem"), mk("a", 6), mk("c", 8)];
  const ids = (ordem?: string) =>
    getPostosParaLista(postos, "GASOLINA COMUM", {}, ordem, false).map((p) => p.id);

  it("por padrão ordena do menor preço e deixa postos sem preço no fim", () => {
    expect(ids()).toEqual(["a", "b", "c", "sem"]);
    expect(ids("")).toEqual(["a", "b", "c", "sem"]);
  });

  it("MAIOR_PRECO ordena do maior e mantém os sem preço no fim", () => {
    expect(ids("MAIOR_PRECO")).toEqual(["c", "b", "a", "sem"]);
  });

  it("NOME ordena por razão social", () => {
    expect(ids("NOME")).toEqual(["a", "b", "c", "sem"]);
  });

  it("não altera o array de entrada", () => {
    const copia = postos.map((p) => p.id);
    ids();
    expect(postos.map((p) => p.id)).toEqual(copia);
  });
});

describe("preço vindo da API (texto com vírgula)", () => {
  const mk = (id: string, preco: string, precoNumero?: number | null) => ({
    ...base,
    id,
    precos: [{ produto: "GASOLINA COMUM", preco, precoNumero }],
  });

  it("usa precoNumero para ordenar, e não o texto", () => {
    const postos = [mk("caro", "10,10", 10.1), mk("barato", "9,99", 9.99)];
    const r = getPostosParaLista(postos, "GASOLINA COMUM", {}, "", false);
    expect(r.map((p) => p.id)).toEqual(["barato", "caro"]);
    expect(r[0].precoExibicao).toBe(9.99);
  });

  it("converte o texto quando precoNumero não vem", () => {
    const postos = [mk("b", "7,29"), mk("a", "6,49")];
    const r = getPostosParaLista(postos, "GASOLINA COMUM", {}, "", false);
    expect(r.map((p) => [p.id, p.precoExibicao])).toEqual([["a", 6.49], ["b", 7.29]]);
  });

  it("trata preço inválido como sem preço", () => {
    const r = getPostosParaLista([mk("x", "", null)], "GASOLINA COMUM", {}, "", true);
    expect(r).toEqual([]);
  });
});

describe("getPostosParaMapa", () => {
  it("não manda para o mapa postos sem coordenada", () => {
    const postos = [
      { ...base, id: "ok", lat: -3.7, lng: -38.5 },
      { ...base, id: "sem", lat: null, lng: null },
    ];
    const r = getPostosParaMapa(postos, {}, "GASOLINA COMUM", false);
    expect(r.map((p) => p.id)).toEqual(["ok"]);
  });
});

describe("data de coleta do preço exibido", () => {
  it("usa a data do preço do combustível escolhido", () => {
    const posto = {
      ...base,
      precos: [
        { produto: "ETANOL", preco: "4,50", precoNumero: 4.5, dataColeta: "2026-01-01" },
        { produto: "GASOLINA COMUM", preco: "6,50", precoNumero: 6.5, dataColeta: "2026-02-02" },
      ],
    };
    const [r] = getPostosParaLista([posto], "GASOLINA COMUM", {}, "", false);
    expect(r.dataColeta).toBe("2026-02-02");
  });

  it("fica null quando o posto não tem o combustível", () => {
    const [r] = getPostosParaLista([{ ...base, precos: [] }], "GASOLINA COMUM", {}, "", false);
    expect(r.dataColeta).toBeNull();
  });
});

describe("data da coleta", () => {
  it("pega a data mais nova e ignora quem não tem preço", () => {
    expect(
      coletaMaisRecente([
        { dataColeta: "2026-08-28" },
        { dataColeta: null },
        { dataColeta: "2026-09-14" },
      ]),
    ).toBe("2026-09-14");
    expect(coletaMaisRecente([])).toBeNull();
  });

  it("só informa a idade quando o preço está velho", () => {
    expect(idadeDaColeta("2026-09-14", "2026-09-20")).toBe("");
    expect(idadeDaColeta("2026-09-14", "2026-10-14")).toBe("há 30 dias");
    expect(idadeDaColeta("2026-09-14", "2026-12-18")).toBe("há 3 meses");
  });
});

describe("data da coleta", () => {
  it("pega a data mais nova e ignora quem não tem preço", () => {
    expect(
      coletaMaisRecente([
        { dataColeta: "2026-08-28" },
        { dataColeta: null },
        { dataColeta: "2026-09-14" },
      ]),
    ).toBe("2026-09-14");
    expect(coletaMaisRecente([])).toBeNull();
  });

  it("só informa a idade quando o preço está velho", () => {
    expect(idadeDaColeta("2026-09-14", "2026-09-20")).toBe("");
    expect(idadeDaColeta("2026-09-14", "2026-10-14")).toBe("há 30 dias");
    expect(idadeDaColeta("2026-09-14", "2026-12-18")).toBe("há 3 meses");
  });
});

describe("comparação de preços", () => {
  it("separa o quarto mais barato e o mais caro", () => {
    const faixas = faixasDePreco([5, 5.2, 5.4, 5.6, 5.8]);
    expect(faixas).toEqual({ barato: 5.2, caro: 5.6 });
    expect([5, 5.4, 5.8, null].map((p) => faixaDoPreco(p, faixas))).toEqual([
      "barato",
      "",
      "caro",
      "",
    ]);
  });

  it("não destaca ninguém com poucos preços ou todos iguais", () => {
    expect(faixasDePreco([5, 6])).toBeNull();
    expect(faixasDePreco([5, 5, 5, 5, 5])).toBeNull();
  });

  it("resume média, menor e maior", () => {
    expect(resumoDePrecos([5, 6, 7])).toEqual({ menor: 5, maior: 7, media: 6 });
    expect(resumoDePrecos([])).toBeNull();
  });

  it("diz se o etanol compensa", () => {
    const precos = (etanol: number) => [
      { produto: "ETANOL", preco: etanol },
      { produto: "GASOLINA COMUM", preco: 6 },
    ];
    expect(etanolOuGasolina(precos(4.2))).toEqual({
      percentual: 70,
      melhor: "etanol",
    });
    expect(etanolOuGasolina(precos(4.8))?.melhor).toBe("gasolina");
    expect(etanolOuGasolina([{ produto: "ETANOL", preco: 4 }])).toBeNull();
  });
});

describe("filtro por faixa de preço", () => {
  const postos = [5, 5.4, 6, null].map((precoExibicao) => ({ precoExibicao }));
  const faixas = { barato: 5, caro: 6 };
  const precos = (faixa: "barato" | "medio" | "caro" | null) =>
    filtrarPorFaixa(postos, faixa, faixas).map((p) => p.precoExibicao);

  it("mostra só a faixa escolhida", () => {
    expect(precos("barato")).toEqual([5]);
    expect(precos("medio")).toEqual([5.4]);
    expect(precos("caro")).toEqual([6]);
    expect(precos(null)).toHaveLength(4);
  });
});

describe("preço antigo", () => {
  const posto = (id: string, preco: number, dataColeta: string) => ({
    codigoSimp: id,
    precos: [{ produto: "GASOLINA COMUM", preco, dataColeta }],
  });
  const lista = getPostosParaLista(
    [
      posto("velho", 5, "2026-09-01"),
      posto("caro", 7, "2026-12-14"),
      posto("barato", 6, "2026-12-01"),
    ],
    "GASOLINA COMUM",
    {},
    "MENOR_PRECO",
    false,
  );

  it("vai para depois dos atuais e fica fora das contas", () => {
    expect(lista.map((p) => p.codigoSimp)).toEqual(["barato", "caro", "velho"]);
    expect(precosExibidos(lista)).toEqual([6, 7]);
  });
});
