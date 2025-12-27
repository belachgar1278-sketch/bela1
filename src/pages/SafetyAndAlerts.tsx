"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

const SafetyAndAlerts = () => {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Safety & Alerts</h1>
      <Card>
        <CardHeader>
          <CardTitle>Notifications and Emergency</CardTitle>
          <CardDescription>
            This section will display alerts for new app installations, location changes, excessive screen time, and an emergency SOS button.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            (Requires Android Companion App integration for full functionality)
          </p>
          <div className="mt-4 space-y-2">
            <div className="bg-yellow-100 dark:bg-yellow-900 p-3 rounded-md text-yellow-800 dark:text-yellow-200">
              Alert: New app "Game X" installed (placeholder)
            </div>
            <div className="bg-red-100 dark:bg-red-900 p-3 rounded-md text-red-800 dark:text-red-200">
              Alert: Child left "School" safe zone (placeholder)
            </div>
            <div className="bg-blue-100 dark:bg-blue-900 p-3 rounded-md text-blue-800 dark:text-blue-200">
              Emergency SOS button (placeholder)
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SafetyAndAlerts;