"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { v4 as uuidv4 } from 'uuid';

const Setup = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSetup = async () => {
    setLoading(true);
    try {
      // Generate a random email and password for the implicit parent account
      const randomEmail = `parent_${uuidv4()}@dyad.sh`;
      const randomPassword = uuidv4(); // A strong random password

      // Sign up the new user, explicitly disabling email confirmation
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: randomEmail,
        password: randomPassword,
        options: {
          emailRedirectTo: null,
          disable_email_confirmation: true, // This is the crucial fix
        },
      });

      if (signUpError) {
        throw signUpError;
      }

      // Immediately sign in the newly created user
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: randomEmail,
        password: randomPassword,
      });

      if (signInError) {
        throw signInError;
      }

      // Store the user ID locally for persistence
      if (signInData.user) {
        localStorage.setItem("dyad_parent_user_id", signInData.user.id);
        toast.success("Dashboard setup complete! Welcome.");
        navigate("/");
      } else {
        throw new Error("User data not found after sign in.");
      }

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
          <p className="mt-4 text-sm text-muted-foreground">
            This will create a secure, personal account for you.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default Setup;