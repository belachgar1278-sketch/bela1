"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const Setup = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSetup = async () => {
    setLoading(true);
    try {
      // Call the new Edge Function to create the parent account
      const { data, error: invokeError } = await supabase.functions.invoke('create-parent-account', {
        method: 'POST',
        // No body needed for this function, it generates credentials internally
      });

      if (invokeError) {
        console.error("Edge Function invocation error:", invokeError);
        throw new Error(`Failed to invoke setup function: ${invokeError.message}`);
      }

      if (!data || !data.access_token || !data.refresh_token || !data.user_id) {
        console.error("Invalid response from create-parent-account function:", data);
        throw new Error("Invalid response from create-parent-account function. Missing tokens or user ID.");
      }

      // Set the session on the client side using the tokens from the Edge Function
      const { error: setSessionError } = await supabase.auth.setSession({
        access_token: data.access_token,
        refresh_token: data.refresh_token,
      });

      if (setSessionError) {
        console.error("Supabase setSession error:", setSessionError);
        throw setSessionError;
      }

      // Store the user ID locally for persistence
      localStorage.setItem("dyad_parent_user_id", data.user_id);
      toast.success("Dashboard setup complete! Welcome.");
      navigate("/");

    } catch (error: any) {
      console.error("Setup error:", error);
      toast.error("Failed to set up dashboard: " + error.message);
    } finally {
      setLoading(false);
    }
  };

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