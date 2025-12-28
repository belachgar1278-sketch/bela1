"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client"; // Import supabase client

const Setup = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSetup = async () => {
    setLoading(true);
    const toastId = toast.loading("Initializing your dashboard...", {
      id: "setup-toast"
    });
    
    try {
      // Call the edge function to create a new parent account
      const { data, error } = await supabase.functions.invoke('create-parent-account');

      if (error) {
        throw new Error(error.message);
      }

      const { access_token, refresh_token } = data;

      // Set the session for the newly created user
      const { error: setSessionError } = await supabase.auth.setSession({
        access_token: access_token,
        refresh_token: refresh_token,
      });

      if (setSessionError) {
        throw new Error(setSessionError.message);
      }

      toast.success("Dashboard setup complete! Welcome.", {
        id: toastId
      });
      navigate("/");
    } catch (error: any) {
      console.error("Setup error:", error);
      toast.error(`Setup failed: ${error.message || "An unexpected error occurred."}`, {
        id: toastId
      });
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