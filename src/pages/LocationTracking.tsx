"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

const LocationTracking = () => {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Child Location Tracking</h1>
      <Card>
        <CardHeader>
          <CardTitle>Real-time Location & History</CardTitle>
          <CardDescription>
            This section will display your child's real-time GPS location and location history.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            (Requires Android Companion App integration for full functionality)
          </p>
          <div className="mt-4 h-64 bg-gray-100 dark:bg-gray-800 rounded-md flex items-center justify-center text-muted-foreground">
            Map Interface Placeholder
          </div>
          <div className="mt-4">
            <h3 className="text-lg font-semibold">Safe Zones</h3>
            <p className="text-muted-foreground">Define home, school, and other safe zones here.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LocationTracking;