import { useQuery } from "@tanstack/react-query";
import { getCities } from "@/services/postosService";

export function useCitiesQuery(debouncedSearchTerm: string) {
  return useQuery({
    queryKey: ["searchCities", debouncedSearchTerm],
    queryFn: () => getCities(debouncedSearchTerm),
    // a API só busca a partir de 2 letras
    enabled: debouncedSearchTerm.length >= 2,
    // Keeps previous results on screen while loading new ones for a smoother UX
    placeholderData: (previousData) => previousData,
  });
}
