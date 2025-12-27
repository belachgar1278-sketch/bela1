import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout"; // Import the new Layout
import Index from "./pages/Index";
import LocationTracking from "./pages/LocationTracking";
import CommunicationOverview from "./pages/CommunicationOverview";
import PhotosAndFiles from "./pages/PhotosAndFiles";
import AppAndScreenTime from "./pages/AppAndScreenTime";
import SafetyAndAlerts from "./pages/SafetyAndAlerts";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}> {/* Use Layout as the parent route */}
            <Route index element={<Index />} /> {/* Index page as the default child of Layout */}
            <Route path="location" element={<LocationTracking />} />
            <Route path="communication" element={<CommunicationOverview />} />
            <Route path="files" element={<PhotosAndFiles />} />
            <Route path="screen-time" element={<AppAndScreenTime />} />
            <Route path="safety" element={<SafetyAndAlerts />} />
            <Route path="settings" element={<Settings />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;