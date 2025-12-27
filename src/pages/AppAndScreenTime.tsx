"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

const AppAndScreenTime = () => {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">App & Screen Time Control</h1>
      <Card>
        <CardHeader>
          <CardTitle>Manage Apps and Usage</CardTitle>
          <CardDescription>
            This section will list installed apps, show daily screen time, and allow you to set limits.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            (Requires Android Companion App integration for full functionality)
          </p>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-md">
              <h3 className="font-semibold">Installed Apps</h3>
              <ul className="list-disc list-inside text-muted-foreground">
                <li>Game A (placeholder)</li>
                <li>Social App B (placeholder)</li>
                <li>Browser C (placeholder)</li>
              </ul>
            </div>
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-md">
              <h3 className="font-semibold">Screen Time Summary</h3>
              <p className="text-muted-foreground">Total: 3h 45m (placeholder)</p>
              <p className="text-muted-foreground">Device Sleep Schedule: 10 PM - 7 AM (placeholder)</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AppAndScreenTime;