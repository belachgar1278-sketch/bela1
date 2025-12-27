"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BellRing, AlertTriangle, MapPin, Smartphone, XCircle, PlusCircle } from "lucide-react";
import { useChild } from "@/context/ChildContext"; // Import useChild hook
import { Link } from "react-router-dom";

const SafetyAndAlerts = () => {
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
        <p className="mb-4">Please select a child from the dropdown above or add a new child to view safety and alerts.</p>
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
      <h1 className="text-3xl font-bold mb-6">{selectedChild.name}'s Safety & Alerts</h1>
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Emergency SOS</CardTitle>
          <CardDescription>
            In case of an emergency, {selectedChild.name} can trigger an SOS alert.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            (Requires Android Companion App integration for full functionality)
          </p>
          <Button variant="destructive" className="w-full h-16 text-lg font-bold">
            <AlertTriangle className="mr-3 h-6 w-6" /> Emergency SOS Button
          </Button>
          <p className="text-sm text-muted-foreground mt-2 text-center">
            (This button is for demonstration. Actual SOS will notify emergency contacts.)
          </p>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-lg font-semibold">Recent Alerts</CardTitle>
          <BellRing className="h-5 w-5 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            (Requires Android Companion App integration for full functionality)
          </p>
          <div className="space-y-3">
            <div className="flex items-start space-x-3 bg-yellow-100 dark:bg-yellow-900 p-3 rounded-md text-yellow-800 dark:text-yellow-200">
              <Smartphone className="h-5 w-5 flex-shrink-0 mt-1" />
              <div>
                <p className="font-medium">New app "Game X" installed on {selectedChild.name}'s device.</p>
                <p className="text-sm text-yellow-700 dark:text-yellow-300">10 minutes ago</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 bg-red-100 dark:bg-red-900 p-3 rounded-md text-red-800 dark:text-red-200">
              <MapPin className="h-5 w-5 flex-shrink-0 mt-1" />
              <div>
                <p className="font-medium">{selectedChild.name} left "School" safe zone.</p>
                <p className="text-sm text-red-700 dark:text-red-300">2 hours ago</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 bg-blue-100 dark:bg-blue-900 p-3 rounded-md text-blue-800 dark:text-blue-200">
              <Smartphone className="h-5 w-5 flex-shrink-0 mt-1" />
              <div>
                <p className="font-medium">Excessive screen time detected on {selectedChild.name}'s device.</p>
                <p className="text-sm text-blue-700 dark:text-blue-300">Yesterday</p>
              </div>
            </div>
          </div>
          <Button variant="outline" className="w-full mt-4">
            <XCircle className="mr-2 h-4 w-4" /> Clear All Alerts
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default SafetyAndAlerts;