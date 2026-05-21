import { AppQueryClientProvider } from "./providers/query-client-provider";
import { useRoutes } from "react-router-dom";
import { routes } from "./routes";

export function App() {
  const element = useRoutes(routes);

  return (
    <AppQueryClientProvider>
      {element}
    </AppQueryClientProvider>
  );
}
