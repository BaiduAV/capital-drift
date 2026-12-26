import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { GameProvider } from "@/context/GameContext";
import AppLayout from "@/components/game/AppLayout";
import Dashboard from "@/pages/Dashboard";
import NotFound from "./pages/NotFound";

const Market = lazy(() => import("@/pages/Market"));
const Portfolio = lazy(() => import("@/pages/Portfolio"));
const Trade = lazy(() => import("@/pages/Trade"));
const History = lazy(() => import("@/pages/History"));
const Achievements = lazy(() => import("@/pages/Achievements"));
const Welcome = lazy(() => import("@/pages/Welcome"));

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <GameProvider>
          <Suspense fallback={<div data-testid="route-loading" role="status" className="p-6 text-primary">Capital Drift…</div>}>
            <Routes>
              <Route path="/welcome" element={<Welcome />} />
              <Route element={<AppLayout />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/market" element={<Market />} />
                <Route path="/portfolio" element={<Portfolio />} />
                <Route path="/trade" element={<Trade />} />
                <Route path="/history" element={<History />} />
                <Route path="/achievements" element={<Achievements />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </GameProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
