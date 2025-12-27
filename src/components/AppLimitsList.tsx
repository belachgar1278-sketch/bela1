"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Ban, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AppLimit {
  id: string;
  app_name: string;
  daily_limit_minutes: number | null;
  is_blocked: boolean;
}

interface AppLimitsListProps {
  appLimits: AppLimit[];
  childName: string;
  onEditAppLimit: (limit: AppLimit) => void;
  onDeleteAppLimit: (id: string, appName: string) => void;
}

const AppLimitsList: React.FC<AppLimitsListProps> = ({ appLimits, childName, onEditAppLimit, onDeleteAppLimit }) => {
  if (appLimits.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>App Usage Limits</CardTitle>
          <CardDescription>No app limits defined for {childName} yet.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Add limits to control screen time for specific applications.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center"><Ban className="mr-2 h-5 w-5" /> App Usage Limits</CardTitle>
        <CardDescription>
          Manage daily time limits and blocked apps for {childName}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {appLimits.map((limit) => (
            <div key={limit.id} className="flex items-center justify-between p-3 border rounded-md">
              <div>
                <p className="font-medium">{limit.app_name}</p>
                <p className="text-sm text-muted-foreground">
                  {limit.is_blocked
                    ? "Blocked"
                    : limit.daily_limit_minutes !== null
                      ? `Daily Limit: ${limit.daily_limit_minutes} min`
                      : "No Limit"}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="icon" onClick={() => onEditAppLimit(limit)} title="Edit App Limit">
                  <Edit className="h-4 w-4" />
                </Button>
                <Button variant="destructive" size="icon" onClick={() => onDeleteAppLimit(limit.id, limit.app_name)} title="Delete App Limit">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default AppLimitsList;