"use client";

import React, { useState } from "react";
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
  const [appUsages] = useState<AppUsage[]>([
    { app_name: "YouTube", usage_duration_seconds: 1800 },
    { app_name: "WhatsApp", usage_duration_seconds: 1200 },
    { app_name: "Instagram", usage_duration_seconds: 900 }
  ]);
  const [appLimits, setAppLimits] = useState<AppLimit[]>([
    {
      id: "1",
      child_id: "mock-child-1",
      app_name: "TikTok",
      daily_limit_minutes: null,
      is_blocked: true
    },
    {
      id: "2",
      child_id: "mock-child-1",
      app_name: "YouTube",
      daily_limit_minutes: 60,
      is_blocked: false
    }
  ]);
  const [isAppLimitDialogOpen, setIsAppLimitDialogOpen] = useState(false);
  const [editingAppLimit, setEditingAppLimit] = useState<AppLimit | undefined>(undefined);
  const [isDeleteAppLimitDialogOpen, setIsDeleteAppLimitDialogOpen] = useState(false);
  const [appLimitToDelete, setAppLimitToDelete] = useState<{ id: string; appName: string } | null>(null);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const handleSaveAppLimit = async (limit: Omit<AppLimit, 'child_id'>) => {
    if (!selectedChildId) {
      toast.error("No child selected to add/edit app limit.");
      return;
    }

    const limitData = {
      ...limit,
      child_id: selectedChildId
    };

    if (limit.id) {
      setAppLimits((prev) => prev.map(l => l.id === limit.id ? { ...l, ...limitData } : l));
      toast.success(`App limit for "${limit.app_name}" updated successfully!`);
    } else {
      const newLimit = {
        ...limitData,
        id: `limit-${Date.now()}`
      };
      setAppLimits((prev) => [...prev, newLimit as AppLimit]);
      toast.success(`App limit for "${limit.app_name}" added successfully!`);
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

    setAppLimits((prev) => prev.filter(limit => limit.id !== appLimitToDelete.id));
    toast.info(`App limit for "${appLimitToDelete.appName}" deleted.`);
    setAppLimitToDelete(null);
    setIsDeleteAppLimitDialogOpen(false);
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