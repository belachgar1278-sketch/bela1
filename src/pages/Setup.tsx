"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client"; // Import supabase client
import { useAuth } from "@/context/AuthContext"; // Import useAuth to check user state

const Setup = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth(); // Get user and authLoading from AuthContext

  const handleSetup = async () => {
    setLoading(true);
    const toastId = toast.loading("Initializing your dashboard...", {
      id: "setup-toast"
    });
    
    try {
      console.log("Attempting to invoke create-parent-account edge function...");
      const { data, error } = await supabase.functions.invoke('create-parent-account');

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
        toast.success("Dashboard setup complete! Welcome.", {
          id: toastId
        });
        navigate("/");
      } else {
        console.error("Session set, but user is still null after check.");
        throw new Error("Authentication failed after session set. Please try again.");
      }

    } catch (error: any) {
      console.error("Setup process failed:", error);
      toast.error(`Setup failed: ${error.message || "An unexpected error occurred."}`, {
        id: toastId
      });
    } finally {
      setLoading(false);
    }
  };

  // If user is already logged in, redirect to dashboard
  useEffect(() => {
    if (user && !authLoading) { // Ensure authLoading is false to avoid premature redirect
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
            Get started by setting up your personal parent dashboard. No email or password needed for your access.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleSetup} className="w-full" disabled={loading}>
            {loading ? "Setting up..." : "Start My Dashboard"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default Setup;