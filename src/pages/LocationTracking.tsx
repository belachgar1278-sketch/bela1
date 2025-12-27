"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, History, PlusCircle } from "lucide-react";
import { useChild } from "@/context/ChildContext"; // Import useChild hook
import { Link } from "react-router-dom";

const LocationTracking = () => {
  const { children, selectedChildId, loadingChildren } = useChild();
  const selectedChild = children.find(child => child.id === selectedChildId);

  if (loadingChildren) {
    return (
      <div className="container mx-auto p-4 text-center text-muted-foreground text-xl mt-10">
        Loading child data...
      </div>
    );
  }

  if (!selectedChild) {
    return (
      <div className="container mx-auto p-4 text-center text-muted-foreground text-xl mt-10">
        <p className="mb-4">Please select a child from the dropdown above or add a new child to view location tracking.</p>
        <Link to="/children">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Child
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">{selectedChild.name}'s Location Tracking</h1>
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Real-time Location</CardTitle>
          <CardDescription>
            View {selectedChild.name}'s current GPS location on the map.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            (Requires Android Companion App integration for full functionality)
          </p>
          <div className="mt-4 h-64 bg-gray-100 dark:bg-gray-800 rounded-md flex items-center justify-center text-muted-foreground text-center p-4">
            <MapPin className="h-8 w-8 mr-2" /> Map Interface Placeholder: {selectedChild.name} is currently at Home.
          </div>
          <Button className="w-full mt-4">
            <MapPin className="mr-2 h-4 w-4" /> View Live Location
          </Button>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Location History</CardTitle>
          <CardDescription>
            Review {selectedChild.name}'s movements over the last 24 hours or 7 days.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-muted-foreground">
            <div className="flex justify-between">
              <span>10:30 AM - Arrived at School</span>
              <span>Today</span>
            </div>
            <div className="flex justify-between">
              <span>08:00 AM - Left Home</span>
              <span>Today</span>
            </div>
            <div className="flex justify-between">
              <span>05:00 PM - Arrived at Park</span>
              <span>Yesterday</span>
            </div>
          </div>
          <Button variant="outline" className="w-full mt-4">
            <History className="mr-2 h-4 w-4" /> View Full History
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Safe Zones</CardTitle>
          <CardDescription>Define and manage safe zones like home and school for {selectedChild.name}. Get alerts when {selectedChild.name} enters or leaves these areas.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="list-disc list-inside text-muted-foreground mb-4">
            <li>Home (123 Main St) - Active</li>
            <li>School (456 Oak Ave) - Active</li>
          </ul>
          <Button variant="secondary" className="w-full">
            <PlusCircle className="mr-2 h-4 w-4" /> Manage Safe Zones
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default LocationTracking;