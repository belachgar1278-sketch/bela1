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
import Login from "./pages/Login"; // Import Login page
import Register from "./pages/Register"; // Import Register page
import { AuthProvider } from "./context/AuthContext"; // Import AuthProvider
import ProtectedRoute from "./components/ProtectedRoute"; // Import ProtectedRoute

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider> {/* Wrap the entire app with AuthProvider */}
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            <Route element={<ProtectedRoute />}> {/* Protect all main app routes */}
              <Route path="/" element={<Layout />}>
                <Route index element={<Index />} />
                <Route path="location" element={<LocationTracking />} />
                <Route path="communication" element={<CommunicationOverview />} />
                <Route path="files" element={<PhotosAndFiles />} />
                <Route path="screen-time" element={<AppAndScreenTime />} />
                <Route path="safety" element={<SafetyAndAlerts />} />
                <Route path="settings" element={<Settings />} />
                <Route path="children" element={<ChildManagement />} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Route>
            </Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;