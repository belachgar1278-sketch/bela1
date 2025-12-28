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
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const handleLogin = async () => {
    if (pin !== "123456") { // Fixed PIN for parent login
      toast.error("Invalid PIN. Please try again.");
      return;
    }

    setLoading(true);
    const toastId = toast.loading("Logging in...", {
      id: "login-toast"
    });
    
    try {
      console.log("Attempting to invoke authenticate-fixed-parent edge function...");
      const { data, error } = await supabase.functions.invoke('authenticate-fixed-parent', {
        body: { pin_code: pin }, // Pass the PIN to the edge function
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
      
      // Give AuthContext a moment to update its state
      await new Promise(resolve => setTimeout(resolve, 100)); 

      // Verify if user is now authenticated
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (currentUser) {
        console.log("User successfully authenticated and session set.");
        toast.success("Login successful! Welcome.", {
          id: toastId
        });
        navigate("/");
      } else {
        console.error("Session set, but user is still null after check.");
        throw new Error("Authentication failed after session set. Please try again.");
      }

    } catch (error: any) {
      console.error("Login process failed:", error);
      toast.error(`Login failed: ${error.message || "An unexpected error occurred."}`, {
        id: toastId
      });
    } finally {
      setLoading(false);
    }
  };

  // If user is already logged in, redirect to dashboard
  useEffect(() => {
    if (user && !authLoading) {
      console.log("User already authenticated, redirecting to dashboard.");
      navigate("/");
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
                disabled={loading}
              />
            </div>
            <Button onClick={handleLogin} className="w-full" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;