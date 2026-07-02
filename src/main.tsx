import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "react-hot-toast";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import App from "./App.tsx";
import { AttendanceProvider } from "./context/AttendanceContext";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AttendanceProvider>
        <Toaster position="top-right" />
        <App />
      </AttendanceProvider>
    </QueryClientProvider>
  </StrictMode>,
);
