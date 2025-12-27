"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

const Settings = () => {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Settings</h1>
      <Card>
        <CardHeader>
          <CardTitle>Security & Privacy</CardTitle>
          <CardDescription>
            Manage account settings, privacy preferences, and consent.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="e2e-encryption">End-to-end Encryption</Label>
            <Switch id="e2e-encryption" checked disabled />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="activity-logs">Activity Logs Visible to Child</Label>
            <Switch id="activity-logs" checked disabled />
          </div>
          <p className="text-muted-foreground">
            (Data stored only for the family account. GDPR and child privacy compliant.)
          </p>
          <div className="mt-4">
            <h3 className="text-lg font-semibold">Language</h3>
            <p className="text-muted-foreground">Arabic-first with English support (localization coming soon).</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings;