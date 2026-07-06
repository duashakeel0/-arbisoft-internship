import type { ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { AttendanceProvider } from "./context/AttendanceContext";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: 1,
    },
  },
});

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <AttendanceProvider>
        <Toaster position="top-right" />
        {children}
      </AttendanceProvider>
    </QueryClientProvider>
  );
}
