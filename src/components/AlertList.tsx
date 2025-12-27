"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BellRing, MapPin, Smartphone, XCircle, Info } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Alert {
  id: string;
  type: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

interface AlertListProps {
  alerts: Alert[];
  childName: string;
  onClearAlerts: () => void;
  onMarkAsRead: (id: string) => void;
}

const getAlertIcon = (type: string) => {
  switch (type) {
    case 'geofence_breach':
      return <MapPin className="h-5 w-5 flex-shrink-0 mt-1" />;
    case 'new_app_installed':
    case 'excessive_screen_time':
      return <Smartphone className="h-5 w-5 flex-shrink-0 mt-1" />;
    default:
      return <Info className="h-5 w-5 flex-shrink-0 mt-1" />;
  }
};

const getAlertClasses = (type: string) => {
  switch (type) {
    case 'geofence_breach':
      return "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200";
    case 'new_app_installed':
      return "bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200";
    case 'excessive_screen_time':
      return "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200";
    default:
      return "bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200";
  }
};

const AlertList: React.FC<AlertListProps> = ({ alerts, childName, onClearAlerts, onMarkAsRead }) => {
  if (alerts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Alerts</CardTitle>
          <CardDescription>No recent alerts for {childName}.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">All clear! Your child's activity is within normal parameters.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg font-semibold">Recent Alerts</CardTitle>
        <BellRing className="h-5 w-5 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground mb-4">
          (Requires Android Companion App integration for full functionality)
        </p>
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div key={alert.id} className={`flex items-start space-x-3 p-3 rounded-md ${getAlertClasses(alert.type)} ${alert.is_read ? 'opacity-70' : ''}`}>
              {getAlertIcon(alert.type)}
              <div className="flex-1">
                <p className="font-medium">{alert.message}</p>
                <p className="text-sm text-muted-foreground">{new Date(alert.created_at).toLocaleString()}</p>
              </div>
              {!alert.is_read && (
                <Button variant="ghost" size="sm" onClick={() => onMarkAsRead(alert.id)} className="text-xs p-1 h-auto">
                  Mark as Read
                </Button>
              )}
            </div>
          ))}
        </div>
        <Button variant="outline" className="w-full mt-4" onClick={onClearAlerts}>
          <XCircle className="mr-2 h-4 w-4" /> Clear All Alerts
        </Button>
      </CardContent>
    </Card>
  );
};

export default AlertList;