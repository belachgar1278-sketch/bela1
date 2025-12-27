"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, PlusCircle } from "lucide-react";
import { useChild } from "@/context/ChildContext";
import NoChildSelected from "@/components/NoChildSelected";
import AlertList from "@/components/AlertList"; // Import AlertList
import DeleteConfirmationDialog from "@/components/DeleteConfirmationDialog"; // Re-use for clearing alerts
import { supabase } from "@/integrations/supabase/client";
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
  const { children, selectedChildId, loadingChildren } = useChild();
  const selectedChild = children.find(child => child.id === selectedChildId);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loadingAlerts, setLoadingAlerts] = useState(true);
  const [isClearAllAlertsDialogOpen, setIsClearAllAlertsDialogOpen] = useState(false);

  const fetchAlerts = useCallback(async () => {
    if (!selectedChildId) {
      setAlerts([]);
      setLoadingAlerts(false);
      return;
    }

    setLoadingAlerts(true);
    const { data, error } = await supabase
      .from("alerts")
      .select("*")
      .eq("child_id", selectedChildId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching alerts:", error);
      toast.error("Failed to load alerts.");
      setAlerts([]);
    } else {
      setAlerts(data as Alert[]);
    }
    setLoadingAlerts(false);
  }, [selectedChildId]);

  useEffect(() => {
    if (selectedChildId) {
      fetchAlerts();
    }
  }, [selectedChildId, fetchAlerts]);

  const handleClearAllAlertsClick = () => {
    setIsClearAllAlertsDialogOpen(true);
  };

  const handleConfirmClearAllAlerts = async () => {
    if (!selectedChildId) {
      toast.error("No child selected to clear alerts.");
      return;
    }

    const { error } = await supabase
      .from("alerts")
      .delete()
      .eq("child_id", selectedChildId);

    if (error) {
      console.error("Error clearing alerts:", error);
      toast.error("Failed to clear alerts: " + error.message);
    } else {
      setAlerts([]);
      toast.info("All alerts cleared.");
    }
    setIsClearAllAlertsDialogOpen(false);
  };

  const handleMarkAlertAsRead = async (alertId: string) => {
    if (!selectedChildId) {
      toast.error("No child selected.");
      return;
    }

    const { data, error } = await supabase
      .from("alerts")
      .update({ is_read: true })
      .eq("id", alertId)
      .eq("child_id", selectedChildId)
      .select()
      .single();

    if (error) {
      console.error("Error marking alert as read:", error);
      toast.error("Failed to mark alert as read: " + error.message);
    } else if (data) {
      setAlerts((prev) => prev.map(alert => alert.id === alertId ? (data as Alert) : alert));
      toast.success("Alert marked as read.");
    }
  };

  if (loadingChildren || loadingAlerts) {
    return (
      <div className="container mx-auto p-4 text-center text-muted-foreground text-xl mt-10">
        Loading child data and alerts...
      </div>
    );
  }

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