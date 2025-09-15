import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import SymptomReportPage from "./pages/SymptomReport";
import WaterQualityPage from "./pages/WaterQuality";
import AlertsPage from "./pages/Alerts";
import DashboardPage from "./pages/Dashboard";
import EducationPage from "./pages/Education";
import CommunityWallPage from "./pages/CommunityWall";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/report" element={<SymptomReportPage />} />
            <Route path="/water" element={<WaterQualityPage />} />
            <Route path="/alerts" element={<AlertsPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/education" element={<EducationPage />} />
            <Route path="/community" element={<CommunityWallPage />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

createRoot(document.getElementById("root")!).render(<App />);
