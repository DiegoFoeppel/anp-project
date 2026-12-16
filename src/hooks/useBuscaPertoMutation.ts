import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getPostosPorCoordenadas } from "@/services/postosService";
import type { Ponto } from "@/helpers/geo";

// mutação porque é disparada por um gesto (só a resposta do último pedido é usada);
// o cache evita repetir a busca ao alternar entre raios
export const useBuscaPertoMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ ponto, raio }: { ponto: Ponto; raio: number }) =>
      queryClient.fetchQuery({
        queryKey: ["postosPerto", ponto.lat, ponto.lng, raio],
        queryFn: () => getPostosPorCoordenadas(ponto.lat, ponto.lng, raio),
        staleTime: 5 * 60_000,
      }),
  });
};
