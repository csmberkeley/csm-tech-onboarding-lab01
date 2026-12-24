// Same setup as csm_web's index.tsx: a router, plus a React Query client shared by the whole app.
import "./css/styles.scss";

import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter as Router } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

import App from "./components/App";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 5 minute stale time, same as csm_web
      staleTime: 1000 * 60 * 5
    }
  }
});

const root = createRoot(document.getElementById("app") as HTMLElement);
root.render(
  <React.StrictMode>
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <QueryClientProvider client={queryClient}>
        <App />
        {/* the flower icon in the bottom corner: open it to inspect the query cache */}
        <ReactQueryDevtools />
      </QueryClientProvider>
    </Router>
  </React.StrictMode>
);
