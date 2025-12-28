"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";

const Login = () => {
  const [pin, setPin] = useState("");
  const [loadingLocal, setLoadingLocal] = useState(false); // Renamed to avoid conflict with authLoading
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth(); // Global auth loading state

  const handleLogin = async () => {
    if (pin !== "123456") {
      toast.error("Invalid PIN. Please try again.");
      return;
    }

    setLoadingLocal(true);
    const toastId = toast.loading("Logging in...", {
      id: "login-toast"
    });
    
    try {
      console.log("Attempting to invoke authenticate-fixed-parent edge function...");
      const { data, error } = await supabase.functions.invoke('authenticate-fixed-parent', {
        body: { pin_code: pin },
      });

      if (error) {
        console.error("Error invoking edge function:", error);
        throw new Error(`Edge function failed: ${error.message}`);
      }

      if (!data || !data.access_token || !data.refresh_token) {
        console.error("Edge function response missing tokens:", data);
        throw new Error("Edge function did not return valid session tokens.");
      }

      const { access_token, refresh_token } = data;
      console.log("Edge function returned tokens. Attempting to set session...");

      const { error: setSessionError } = await supabase.auth.setSession({
        access_token: access_token,
        refresh_token: refresh_token,
      });

      if (setSessionError) {
        console.error("Error setting Supabase session:", setSessionError);
        throw new Error(`Failed to set session: ${setSessionError.message}`);
      }
      
      // The AuthContext's onAuthStateChange listener will now handle updating the global user/loading state
      // and trigger the redirect via the useEffect below.
      toast.success("Login successful! Welcome.", {
        id: toastId
      });

    } catch (error: any) {
      console.error("Login process failed:", error);
      toast.error(`Login failed: ${error.message || "An unexpected error occurred."}`, {
        id: toastId
      });
    } finally {
      setLoadingLocal(false);
    }
  };

  // If user is already logged in and authLoading is false, redirect to dashboard
  useEffect(() => {
    if (user && !authLoading) {
      console.log("User authenticated and auth loading complete, redirecting to dashboard.");
      navigate("/");
    } else if (!user && !authLoading) {
      // If authLoading is false but no user, ensure we are on the login page
      // This handles cases where initial session check fails or user signs out
      if (window.location.pathname !== "/login") {
        navigate("/login");
      }
    }
  }, [user, authLoading, navigate]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="mx-auto max-w-sm text-center">
        <CardHeader>
          <CardTitle className="text-2xl">Welcome to Your Dashboard</CardTitle>
          <CardDescription>
            Please enter the parent PIN to access your dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="pin">Parent PIN</Label>
              <Input
                id="pin"
                type="password"
                placeholder="Enter 123456"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                required
                disabled={loadingLocal}
              />
            </div>
            <Button onClick={handleLogin} className="w-full" disabled={loadingLocal}>
              {loadingLocal ? "Logging in..." : "Login"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;