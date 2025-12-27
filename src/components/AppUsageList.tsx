"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ListChecks, Clock } from "lucide-react";

interface AppUsage {
  app_name: string;
  usage_duration_seconds: number;
}

interface AppUsageListProps {
  appUsages: AppUsage[];
  childName: string;
  date: Date;
}

const formatDuration = (seconds: number) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  let parts = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (remainingSeconds > 0 || parts.length === 0) parts.push(`${remainingSeconds}s`); // Show seconds if no hours/minutes or if 0

  return parts.join(' ');
};

const AppUsageList: React.FC<AppUsageListProps> = ({ appUsages, childName, date }) => {
  const totalScreenTime = appUsages.reduce((sum, usage) => sum + usage.usage_duration_seconds, 0);

  if (appUsages.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Daily App Usage</CardTitle>
          <CardDescription>No app usage data available for {childName} on {date.toLocaleDateString()}.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Ensure the companion app is reporting screen time data.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center"><ListChecks className="mr-2 h-5 w-5" /> Daily App Usage ({date.toLocaleDateString()})</CardTitle>
        <CardDescription>
          Overview of {childName}'s app usage today.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-md flex items-center justify-between">
            <h3 className="font-semibold flex items-center"><Clock className="mr-2 h-4 w-4" /> Total Screen Time</h3>
            <span className="text-2xl font-bold">{formatDuration(totalScreenTime)}</span>
          </div>
        </div>
        <div className="space-y-3">
          {appUsages.map((usage, index) => (
            <div key={index} className="flex items-center justify-between p-3 border rounded-md">
              <p className="font-medium">{usage.app_name}</p>
              <span className="text-sm text-muted-foreground">
                {formatDuration(usage.usage_duration_seconds)}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default AppUsageList;