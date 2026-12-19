import { logoDaBandeira } from "./bandeiras";
import type { Faixa } from "./postos";

// desenha o marcador (logo + preço) numa imagem que o mapa repete na GPU

export type Logos = Record<string, HTMLImageElement>;

// ícone "fuel" do lucide, para bandeira sem logo
const BOMBA =
  "M3 22h12M4 9h10M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0V9.8a2 2 0 0 0-.6-1.4L18 5";

const CORES = {
  dark: {
    // nada de branco puro: sobre o mapa escuro ele "brilha" e embaça o texto
    fundo: "#121212",
    borda: "#4a4a4a",
    texto: "#d4d4d4",
    barato: "#5fc486",
    caro: "#e58080",
  },
  light: {
    fundo: "#ffffff",
    borda: "#8f8f8f",
    texto: "#000000",
    barato: "#15803d",
    caro: "#b91c1c",
  },
};

const ALTURA = 30;
const LOGO = 20;
const MARGEM = 5;

export const carregarLogos = async (marcas: string[]): Promise<Logos> => {
  const logos: Logos = {};
  await Promise.all(
    marcas.map(async (marca) => {
      const imagem = new Image();
      imagem.src = logoDaBandeira(marca) ?? "";
      // sem o logo o marcador sai com o ícone da bomba
      await imagem.decode().then(
        () => (logos[marca] = imagem),
        () => undefined,
      );
    }),
  );
  return logos;
};

export const desenharMarcador = (
  logo: HTMLImageElement | undefined,
  preco: string,
  tema: "dark" | "light",
  escala: number,
  faixa: Faixa = "",
): ImageData => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const cores = CORES[tema];
  const fonte = `700 12px ${getComputedStyle(document.body).fontFamily}`;

  ctx.font = fonte;
  const larguraTexto = preco ? Math.ceil(ctx.measureText(preco).width) + 6 : 0;
  const largura = MARGEM * 2 + LOGO + larguraTexto;

  canvas.width = Math.ceil(largura * escala);
  canvas.height = Math.ceil(ALTURA * escala);
  ctx.scale(escala, escala);

  ctx.beginPath();
  ctx.roundRect(0.5, 0.5, largura - 1, ALTURA - 1, ALTURA / 2);
  ctx.fillStyle = cores.fundo;
  ctx.fill();
  ctx.strokeStyle = cores.borda;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const y = (ALTURA - LOGO) / 2;
  if (logo) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(MARGEM + LOGO / 2, ALTURA / 2, LOGO / 2, 0, Math.PI * 2);
    ctx.clip();
    // os logos têm fundo branco: um pouco apagados no tema escuro
    ctx.globalAlpha = tema === "dark" ? 0.88 : 1;
    ctx.drawImage(logo, MARGEM, y, LOGO, LOGO);
    ctx.restore();
  } else {
    ctx.save();
    ctx.translate(MARGEM, y);
    ctx.scale(LOGO / 24, LOGO / 24);
    ctx.strokeStyle = cores.texto;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke(new Path2D(BOMBA));
    ctx.restore();
  }

  if (preco) {
    ctx.font = fonte;
    ctx.fillStyle = faixa ? cores[faixa] : cores.texto;
    ctx.textBaseline = "middle";
    ctx.fillText(preco, MARGEM + LOGO + 4, ALTURA / 2 + 0.5);
  }

  return ctx.getImageData(0, 0, canvas.width, canvas.height);
};
