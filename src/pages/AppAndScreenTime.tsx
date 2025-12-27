"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Clock, Ban, ListChecks, PlusCircle } from "lucide-react";
import { useChild } from "@/context/ChildContext"; // Import useChild hook
import { Link } from "react-router-dom";

const AppAndScreenTime = () => {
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
        <p className="mb-4">Please select a child from the dropdown above or add a new child to view app and screen time.</p>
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
      <h1 className="text-3xl font-bold mb-6">{selectedChild.name}'s App & Screen Time Control</h1>
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Daily Screen Time Summary</CardTitle>
          <CardDescription>
            Overview of {selectedChild.name}'s total screen time and device usage.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            (Requires Android Companion App integration for full functionality)
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-md flex items-center justify-between">
              <h3 className="font-semibold flex items-center"><Clock className="mr-2 h-4 w-4" /> Total Screen Time Today</h3>
              <span className="text-2xl font-bold">3h 45m</span>
            </div>
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-md flex items-center justify-between">
              <h3 className="font-semibold flex items-center"><Clock className="mr-2 h-4 w-4" /> Device Sleep Schedule</h3>
              <span className="text-lg">10 PM - 7 AM</span>
            </div>
          </div>
          <Button variant="outline" className="w-full mt-4">
            <Clock className="mr-2 h-4 w-4" /> Set Device Sleep Schedule
          </Button>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Installed Apps & Limits</CardTitle>
          <CardDescription>
            Manage installed applications and set daily time limits or block access for {selectedChild.name}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="app-game-a" className="flex items-center">
                <ListChecks className="mr-2 h-4 w-4" /> Game A (Usage: 1h 30m)
              </Label>
              <Switch id="app-game-a" checked={false} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="app-social-b" className="flex items-center">
                <ListChecks className="mr-2 h-4 w-4" /> Social App B (Usage: 1h 00m)
              </Label>
              <Switch id="app-social-b" checked={true} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="app-browser-c" className="flex items-center">
                <ListChecks className="mr-2 h-4 w-4" /> Browser C (Usage: 0h 45m)
              </Label>
              <Switch id="app-browser-c" checked={false} />
            </div>
          </div>
          <Button className="w-full mt-4">
            <Ban className="mr-2 h-4 w-4" /> Manage App Limits
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default AppAndScreenTime;