"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext"; // Import useAuth

const Setup = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth(); // Get user and authLoading from AuthContext

  // Redirect if user is already logged in and not in the middle of auth loading
  useEffect(() => {
    if (!authLoading && user) {
      console.log("Setup: User already logged in, redirecting to /");
      navigate("/");
    }
  }, [user, authLoading, navigate]);

  const handleSetup = async () => {
    setLoading(true);
    const toastId = toast.loading("Initializing your dashboard...", { id: "setup-toast" });

    // **NEW: Check if user already exists before proceeding with setup**
    if (user) {
      console.log("Setup: User already exists, redirecting to / instead of creating new account.");
      toast.info("You are already logged in.", { id: toastId });
      navigate("/");
      setLoading(false);
      return;
    }

    try {
      console.log("Setup: Invoking create-parent-account Edge Function...");
      const { data, error: invokeError } = await supabase.functions.invoke('create-parent-account', {
        method: 'POST',
        // No body needed for this function, it generates credentials internally
      });

      if (invokeError) {
        console.error("Setup: Edge Function invocation error:", invokeError);
        toast.error(`Failed to invoke setup function: ${invokeError.message}`, { id: toastId });
        throw new Error(`Failed to invoke setup function: ${invokeError.message}`);
      }

      console.log("Setup: Edge Function invocation successful. Response data:", data);

      if (!data || !data.access_token || !data.refresh_token || !data.user_id) {
        console.error("Setup: Invalid response from create-parent-account function. Missing tokens or user ID.", data);
        toast.error("Invalid response from setup function. Please try again.", { id: toastId });
        throw new Error("Invalid response from create-parent-account function. Missing tokens or user ID.");
      }

      console.log("Setup: Edge Function returned data. Attempting to set session...");
      const { error: setSessionError } = await supabase.auth.setSession({
        access_token: data.access_token,
        refresh_token: data.refresh_token,
      });

      if (setSessionError) {
        console.error("Setup: Supabase setSession error:", setSessionError);
        toast.error(`Failed to set user session: ${setSessionError.message}`, { id: toastId });
        throw setSessionError;
      }

      console.log("Setup: Session set successfully. Storing user ID and navigating.");
      localStorage.setItem("dyad_parent_user_id", data.user_id);
      toast.success("Dashboard setup complete! Welcome.", { id: toastId });
      navigate("/");

    } catch (error: any) {
      console.error("Setup: Overall setup error:", error);
      toast.error("Failed to set up dashboard: " + (error.message || "Unknown error."), { id: toastId });
    } finally {
      setLoading(false);
      // The toast is dismissed by success/error, but ensure it's gone if an unexpected error occurs
      toast.dismiss(toastId); 
    }
  };

  // Only render the setup card if not loading auth and no user is present
  if (authLoading || user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Loading authentication...</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="mx-auto max-w-sm text-center">
        <CardHeader>
          <CardTitle className="text-2xl">Welcome to Your Dashboard</CardTitle>
          <CardDescription>
            Get started by setting up your personal parent dashboard.
            No email or password needed for your access.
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