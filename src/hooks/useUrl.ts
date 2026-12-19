import { useCallback, useMemo, useSyncExternalStore } from "react";
import { escreverUrl, lerUrl, type EstadoUrl } from "@/helpers/url";

const MUDOU = "urlmudou";

const assinar = (avisar: () => void) => {
  window.addEventListener("popstate", avisar);
  window.addEventListener(MUDOU, avisar);
  return () => {
    window.removeEventListener("popstate", avisar);
    window.removeEventListener(MUDOU, avisar);
  };
};

export const useUrl = () => {
  const texto = useSyncExternalStore(assinar, () => window.location.search);
  const estado = useMemo(() => lerUrl(texto), [texto]);

  // `novaEntrada`: o botão voltar do navegador desfaz (usado nas buscas)
  const mudarUrl = useCallback(
    (mudanca: Partial<EstadoUrl>, novaEntrada = false) => {
      const atual = window.location.search;
      const proximo = escreverUrl({ ...lerUrl(atual), ...mudanca });
      if (proximo === atual) return;

      const endereco = window.location.pathname + proximo;
      if (novaEntrada) window.history.pushState(null, "", endereco);
      else window.history.replaceState(null, "", endereco);
      window.dispatchEvent(new Event(MUDOU));
    },
    [],
  );

  return [estado, mudarUrl] as const;
};
