"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const Setup = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSetup = async () => {
    setLoading(true);
    const toastId = toast.loading("Initializing your dashboard...", {
      id: "setup-toast"
    });
    
    // Simulate setup process
    setTimeout(() => {
      toast.success("Dashboard setup complete! Welcome.", {
        id: toastId
      });
      navigate("/");
    }, 1500);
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