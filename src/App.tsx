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
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ChangePassword from "./pages/ChangePassword"; // Import ChangePassword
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
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/change-password" element={<ChangePassword />} /> {/* New route for changing password */}
            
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