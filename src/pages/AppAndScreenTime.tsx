"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Ban, PlusCircle } from "lucide-react";
import { useChild } from "@/context/ChildContext";
import NoChildSelected from "@/components/NoChildSelected";
import AppUsageList from "@/components/AppUsageList";
import AppLimitsList from "@/components/AppLimitsList";
import AppLimitDialog from "@/components/AppLimitDialog";
import DeleteConfirmationDialog from "@/components/DeleteConfirmationDialog";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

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
  const { children, selectedChildId } = useChild();
  const selectedChild = children.find(child => child.id === selectedChildId);
  const [appUsages, setAppUsages] = useState<AppUsage[]>([]);
  const [appLimits, setAppLimits] = useState<AppLimit[]>([]);
  const [isAppLimitDialogOpen, setIsAppLimitDialogOpen] = useState(false);
  const [editingAppLimit, setEditingAppLimit] = useState<AppLimit | undefined>(undefined);
  const [isDeleteAppLimitDialogOpen, setIsDeleteAppLimitDialogOpen] = useState(false);
  const [appLimitToDelete, setAppLimitToDelete] = useState<{ id: string; appName: string } | null>(null);
  const [loadingAppUsages, setLoadingAppUsages] = useState(true);
  const [loadingAppLimits, setLoadingAppLimits] = useState(true);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const fetchAppUsages = useCallback(async () => {
    if (!selectedChildId) {
      setAppUsages([]);
      setLoadingAppUsages(false);
      return;
    }
    setLoadingAppUsages(true);
    const { data, error } = await supabase
      .from('screen_time_logs')
      .select('app_name, usage_duration_seconds')
      .eq('child_id', selectedChildId)
      .gte('created_at', today.toISOString())
      .lt('created_at', tomorrow.toISOString())
      .order('created_at', { ascending: false });

    if (error) {
      console.error("Error fetching app usages:", error);
      toast.error("Failed to load app usages.");
      setAppUsages([]);
    } else {
      // Aggregate usage by app_name
      const aggregatedUsages: { [key: string]: number } = {};
      data.forEach((log: any) => {
        aggregatedUsages[log.app_name] = (aggregatedUsages[log.app_name] || 0) + log.usage_duration_seconds;
      });
      const formattedUsages = Object.entries(aggregatedUsages).map(([app_name, usage_duration_seconds]) => ({
        app_name,
        usage_duration_seconds,
      }));
      setAppUsages(formattedUsages);
    }
    setLoadingAppUsages(false);
  }, [selectedChildId]);

  const fetchAppLimits = useCallback(async () => {
    if (!selectedChildId) {
      setAppLimits([]);
      setLoadingAppLimits(false);
      return;
    }
    setLoadingAppLimits(true);
    const { data, error } = await supabase
      .from('app_usage_limits')
      .select('*')
      .eq('child_id', selectedChildId)
      .order('created_at', { ascending: false });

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
    fetchAppUsages();
    fetchAppLimits();
  }, [fetchAppUsages, fetchAppLimits]);

  const handleSaveAppLimit = async (limit: Omit<AppLimit, 'child_id'>) => {
    if (!selectedChildId) {
      toast.error("No child selected to add/edit app limit.");
      return;
    }

    if (limit.id) {
      // Update existing limit
      const { error } = await supabase
        .from('app_usage_limits')
        .update({ 
          app_name: limit.app_name, 
          daily_limit_minutes: limit.daily_limit_minutes, 
          is_blocked: limit.is_blocked,
          created_at: new Date().toISOString() // Update timestamp
        })
        .eq('id', limit.id);

      if (error) {
        console.error("Error updating app limit:", error);
        toast.error("Failed to update app limit: " + error.message);
      } else {
        fetchAppLimits(); // Re-fetch to get updated data
        toast.success(`App limit for "${limit.app_name}" updated successfully!`);
      }
    } else {
      // Add new limit
      const { data, error } = await supabase
        .from('app_usage_limits')
        .insert({ 
          child_id: selectedChildId, 
          app_name: limit.app_name, 
          daily_limit_minutes: limit.daily_limit_minutes, 
          is_blocked: limit.is_blocked 
        })
        .select()
        .single();

      if (error) {
        console.error("Error adding app limit:", error);
        toast.error("Failed to add app limit: " + error.message);
      } else {
        setAppLimits((prev) => [...prev, data as AppLimit]);
        toast.success(`App limit for "${limit.app_name}" added successfully!`);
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
      .from('app_usage_limits')
      .delete()
      .eq('id', appLimitToDelete.id);

    if (error) {
      console.error("Error deleting app limit:", error);
      toast.error("Failed to delete app limit: " + error.message);
    } else {
      setAppLimits((prev) => prev.filter(limit => limit.id !== appLimitToDelete.id));
      toast.info(`App limit for "${appLimitToDelete.appName}" deleted.`);
      setAppLimitToDelete(null);
      setIsDeleteAppLimitDialogOpen(false);
    }
  };

  if (!selectedChild) {
    return <NoChildSelected />;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">{selectedChild.name}'s App & Screen Time Control</h1>
      
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Daily Screen Time Summary</CardTitle>
          <CardDescription>Overview of {selectedChild.name}'s total screen time and device usage.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            (Requires Android Companion App integration for full functionality)
          </p>
          {loadingAppUsages ? (
            <p className="text-muted-foreground text-center">Loading app usage data...</p>
          ) : (
            <AppUsageList appUsages={appUsages} childName={selectedChild.name} date={today} />
          )}
          <Button variant="outline" className="w-full mt-4">
            <Clock className="mr-2 h-4 w-4" /> Set Device Sleep Schedule
          </Button>
        </CardContent>
      </Card>

      <div className="mb-6">
        {loadingAppLimits ? (
          <p className="text-muted-foreground text-center">Loading app limits...</p>
        ) : (
          <AppLimitsList 
            appLimits={appLimits} 
            childName={selectedChild.name} 
            onEditAppLimit={handleEditAppLimit} 
            onDeleteAppLimit={handleDeleteAppLimitClick} 
          />
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Manage App Limits</CardTitle>
          <CardDescription>
            Set daily time limits or block access for specific apps for {selectedChild.name}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            className="w-full" 
            onClick={() => {
              setEditingAppLimit(undefined);
              setIsAppLimitDialogOpen(true);
            }}
          >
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