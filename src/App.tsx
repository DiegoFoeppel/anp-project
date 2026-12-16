import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MapView } from "./components/MapView";

const queryClient = new QueryClient();

function App() {
  return (
    <>
      <QueryClientProvider client={queryClient}>
        <MapView />
      </QueryClientProvider>
    </>
  );
}

export default App;
