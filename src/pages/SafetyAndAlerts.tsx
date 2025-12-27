"use client";

import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, PlusCircle } from "lucide-react";
import { useChild } from "@/context/ChildContext";
import NoChildSelected from "@/components/NoChildSelected";
import AlertList from "@/components/AlertList";
import DeleteConfirmationDialog from "@/components/DeleteConfirmationDialog";
import { toast } from "sonner";

interface Alert {
  id: string;
  child_id: string;
  type: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

const SafetyAndAlerts = () => {
  const { children, selectedChildId } = useChild();
  const selectedChild = children.find(child => child.id === selectedChildId);
  const [alerts, setAlerts] = useState<Alert[]>([
    {
      id: "1",
      child_id: "mock-child-1",
      type: "geofence_breach",
      message: "Child left safe zone",
      is_read: false,
      created_at: new Date().toISOString()
    },
    {
      id: "2",
      child_id: "mock-child-1",
      type: "excessive_screen_time",
      message: "Excessive screen time today",
      is_read: false,
      created_at: new Date(Date.now() - 3600000).toISOString()
    }
  ]);
  const [isClearAllAlertsDialogOpen, setIsClearAllAlertsDialogOpen] = useState(false);

  const handleClearAllAlertsClick = () => {
    setIsClearAllAlertsDialogOpen(true);
  };

  const handleConfirmClearAllAlerts = async () => {
    setAlerts([]);
    toast.info("All alerts cleared.");
    setIsClearAllAlertsDialogOpen(false);
  };

  const handleMarkAlertAsRead = async (alertId: string) => {
    setAlerts((prev) => 
      prev.map(alert => 
        alert.id === alertId ? { ...alert, is_read: true } : alert
      )
    );
    toast.success("Alert marked as read.");
  };

  if (!selectedChild) {
    return <NoChildSelected />;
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

      <div className="mb-6">
        <AlertList 
          alerts={alerts} 
          childName={selectedChild.name} 
          onClearAlerts={handleClearAllAlertsClick} 
          onMarkAsRead={handleMarkAlertAsRead} 
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Alert Settings</CardTitle>
          <CardDescription>
            Configure what types of alerts you receive for {selectedChild.name}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            (Alert settings and custom rules coming soon.)
          </p>
          <Button variant="outline" className="w-full mt-4">
            <PlusCircle className="mr-2 h-4 w-4" /> Manage Alert Rules
          </Button>
        </CardContent>
      </Card>

      {selectedChild && (
        <DeleteConfirmationDialog 
          isOpen={isClearAllAlertsDialogOpen} 
          onClose={() => setIsClearAllAlertsDialogOpen(false)} 
          onConfirm={handleConfirmClearAllAlerts} 
          childName={`${selectedChild.name}'s alerts`} 
          message="This action cannot be undone. This will permanently delete all alerts for" 
        />
      )}
    </div>
  );
};

export default SafetyAndAlerts;