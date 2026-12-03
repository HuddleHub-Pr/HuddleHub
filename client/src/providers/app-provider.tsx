"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { createQueryClient } from "@/lib/react-query/query-client";
import { makeStore } from "@/store";

export function AppProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [{ store, persistor }] = useState(() => makeStore());
  const [queryClient] = useState(() => createQueryClient());

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      </PersistGate>
    </Provider>
  );
}
