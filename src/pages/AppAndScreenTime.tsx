"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Ban, PlusCircle } from "lucide-react";
import { useChild } from "@/context/ChildContext";
import NoChildSelected from "@/components/NoChildSelected";
import AppUsageList from "@/components/AppUsageList"; // Import AppUsageList
import AppLimitsList from "@/components/AppLimitsList"; // Import AppLimitsList
import AppLimitDialog from "@/components/AppLimitDialog"; // Import AppLimitDialog
import DeleteConfirmationDialog from "@/components/DeleteConfirmationDialog"; // Re-use for app limits
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface AppUsage {
  app_name: string;
  usage_duration_seconds: number;
}

interface AppLimit {
  id: string;
  child_id: string;
  app_name: string;
  daily_limit_minutes: number | null;
  is_blocked: boolean;
}

const AppAndScreenTime = () => {
  const { children, selectedChildId, loadingChildren } = useChild();
  const selectedChild = children.find(child => child.id === selectedChildId);
  const [appUsages, setAppUsages] = useState<AppUsage[]>([]);
  const [appLimits, setAppLimits] = useState<AppLimit[]>([]);
  const [loadingAppUsages, setLoadingAppUsages] = useState(true);
  const [loadingAppLimits, setLoadingAppLimits] = useState(true);
  const [isAppLimitDialogOpen, setIsAppLimitDialogOpen] = useState(false);
  const [editingAppLimit, setEditingAppLimit] = useState<AppLimit | undefined>(undefined);
  const [isDeleteAppLimitDialogOpen, setIsDeleteAppLimitDialogOpen] = useState(false);
  const [appLimitToDelete, setAppLimitToDelete] = useState<{ id: string; appName: string } | null>(null);

  const today = new Date();
  today.setHours(0, 0, 0, 0); // Normalize to start of day for fetching logs

  const fetchAppUsages = useCallback(async () => {
    if (!selectedChildId) {
      setAppUsages([]);
      setLoadingAppUsages(false);
      return;
    }

    setLoadingAppUsages(true);
    const { data, error } = await supabase
      .from("screen_time_logs")
      .select("app_name, usage_duration_seconds")
      .eq("child_id", selectedChildId)
      .eq("date", today.toISOString().split('T')[0]) // Fetch for today
      .order("usage_duration_seconds", { ascending: false });

    if (error) {
      console.error("Error fetching app usages:", error);
      toast.error("Failed to load app usages.");
      setAppUsages([]);
    } else {
      setAppUsages(data as AppUsage[]);
    }
    setLoadingAppUsages(false);
  }, [selectedChildId, today]);

  const fetchAppLimits = useCallback(async () => {
    if (!selectedChildId) {
      setAppLimits([]);
      setLoadingAppLimits(false);
      return;
    }

    setLoadingAppLimits(true);
    const { data, error } = await supabase
      .from("app_usage_limits")
      .select("*")
      .eq("child_id", selectedChildId)
      .order("app_name", { ascending: true });

    if (error) {
      console.error("Error fetching app limits:", error);
      toast.error("Failed to load app limits.");
      setAppLimits([]);
    } else {
      setAppLimits(data as AppLimit[]);
    }
    setLoadingAppLimits(false);
  }, [selectedChildId]);

  useEffect(() => {
    if (selectedChildId) {
      fetchAppUsages();
      fetchAppLimits();
    }
  }, [selectedChildId, fetchAppUsages, fetchAppLimits]);

  const handleSaveAppLimit = async (limit: Omit<AppLimit, 'child_id'>) => {
    if (!selectedChildId) {
      toast.error("No child selected to add/edit app limit.");
      return;
    }

    const limitData = { ...limit, child_id: selectedChildId };

    if (limit.id) { // Editing existing limit
      const { data, error } = await supabase
        .from("app_usage_limits")
        .update(limitData)
        .eq("id", limit.id)
        .eq("child_id", selectedChildId)
        .select()
        .single();

      if (error) {
        console.error("Error updating app limit:", error);
        toast.error("Failed to update app limit: " + error.message);
        throw error;
      } else if (data) {
        setAppLimits((prev) => prev.map(l => l.id === limit.id ? (data as AppLimit) : l));
        toast.success(`App limit for "${data.app_name}" updated successfully!`);
      }
    } else { // Adding new limit
      const { data, error } = await supabase
        .from("app_usage_limits")
        .insert(limitData)
        .select()
        .single();

      if (error) {
        console.error("Error adding app limit:", error);
        toast.error("Failed to add app limit: " + error.message);
        throw error;
      } else if (data) {
        setAppLimits((prev) => [...prev, data as AppLimit]);
        toast.success(`App limit for "${data.app_name}" added successfully!`);
      }
    }
  };

  const handleEditAppLimit = (limit: AppLimit) => {
    setEditingAppLimit(limit);
    setIsAppLimitDialogOpen(true);
  };

  const handleDeleteAppLimitClick = (id: string, appName: string) => {
    setAppLimitToDelete({ id, appName });
    setIsDeleteAppLimitDialogOpen(true);
  };

  const handleConfirmDeleteAppLimit = async () => {
    if (!appLimitToDelete || !selectedChildId) {
      toast.error("No app limit selected for deletion.");
      return;
    }

    const { error } = await supabase
      .from("app_usage_limits")
      .delete()
      .eq("id", appLimitToDelete.id)
      .eq("child_id", selectedChildId);

    if (error) {
      console.error("Error deleting app limit:", error);
      toast.error("Failed to delete app limit: " + error.message);
    } else {
      setAppLimits((prev) => prev.filter(limit => limit.id !== appLimitToDelete.id));
      toast.info(`App limit for "${appLimitToDelete.appName}" deleted.`);
    }
    setAppLimitToDelete(null);
    setIsDeleteAppLimitDialogOpen(false);
  };

  if (loadingChildren || loadingAppUsages || loadingAppLimits) {
    return (
      <div className="container mx-auto p-4 text-center text-muted-foreground text-xl mt-10">
        Loading child data and app information...
      </div>
    );
  }

  if (!selectedChild) {
    return <NoChildSelected />;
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
          <AppUsageList appUsages={appUsages} childName={selectedChild.name} date={today} />
          <Button variant="outline" className="w-full mt-4">
            <Clock className="mr-2 h-4 w-4" /> Set Device Sleep Schedule
          </Button>
        </CardContent>
      </Card>

      <div className="mb-6">
        <AppLimitsList
          appLimits={appLimits}
          childName={selectedChild.name}
          onEditAppLimit={handleEditAppLimit}
          onDeleteAppLimit={handleDeleteAppLimitClick}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Manage App Limits</CardTitle>
          <CardDescription>
            Set daily time limits or block access for specific apps for {selectedChild.name}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button className="w-full" onClick={() => { setEditingAppLimit(undefined); setIsAppLimitDialogOpen(true); }}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New App Limit
          </Button>
        </CardContent>
      </Card>

      <AppLimitDialog
        isOpen={isAppLimitDialogOpen}
        onClose={() => setIsAppLimitDialogOpen(false)}
        onSave={handleSaveAppLimit}
        initialLimit={editingAppLimit}
      />

      {appLimitToDelete && (
        <DeleteConfirmationDialog
          isOpen={isDeleteAppLimitDialogOpen}
          onClose={() => setIsDeleteAppLimitDialogOpen(false)}
          onConfirm={handleConfirmDeleteAppLimit}
          childName={appLimitToDelete.appName}
        />
      )}
    </div>
  );
};

export default AppAndScreenTime;