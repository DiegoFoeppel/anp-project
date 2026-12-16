import { useRef, useState } from "react";
import { mensagemDeLocalizacao, type Ponto } from "@/helpers/geo";

// pede a localização atual uma vez; `cancelar` descarta uma resposta atrasada
export const useLocalizacao = () => {
  const [localizando, setLocalizando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const pedidoAtual = useRef(0);

  const cancelar = () => {
    pedidoAtual.current += 1;
    setLocalizando(false);
    setErro(null);
  };

  const localizar = (onPosicao: (ponto: Ponto, margem: number) => void) => {
    cancelar();
    if (!navigator.geolocation) {
      setErro(mensagemDeLocalizacao(0));
      return;
    }

    const pedido = pedidoAtual.current;
    setLocalizando(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (pedido !== pedidoAtual.current) return;
        setLocalizando(false);
        onPosicao(
          { lat: coords.latitude, lng: coords.longitude },
          coords.accuracy,
        );
      },
      (falha) => {
        if (pedido !== pedidoAtual.current) return;
        setLocalizando(false);
        setErro(mensagemDeLocalizacao(falha.code));
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
    );
  };

  return { localizando, erro, localizar, cancelar };
};
