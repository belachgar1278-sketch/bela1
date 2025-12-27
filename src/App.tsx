import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout";
import Index from "./pages/Index";
import LocationTracking from "./pages/LocationTracking";
import CommunicationOverview from "./pages/CommunicationOverview";
import PhotosAndFiles from "./pages/PhotosAndFiles";
import AppAndScreenTime from "./pages/AppAndScreenTime";
import SafetyAndAlerts from "./pages/SafetyAndAlerts";
import Settings from "./pages/Settings";
import ChildManagement from "./pages/ChildManagement";
import NotFound from "./pages/NotFound";
import Setup from "./pages/Setup"; // Import Setup page
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import { ChildProvider } from "./context/ChildContext";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/setup" element={<Setup />} /> {/* New route for setup */}
            
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={
                <ChildProvider>
                  <Layout />
                </ChildProvider>
              }>
                <Route index element={<Index />} />
                <Route path="location" element={<LocationTracking />} />
                <Route path="communication" element={<CommunicationOverview />} />
                <Route path="files" element={<PhotosAndFiles />} />
                <Route path="screen-time" element={<AppAndScreenTime />} />
                <Route path="safety" element={<SafetyAndAlerts />} />
                <Route path="settings" element={<Settings />} />
                <Route path="children" element={<ChildManagement />} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              </Route>
            </Route>
            {/* This route should be outside ProtectedRoute */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;