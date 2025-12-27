"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, MessageSquare, Image, Smartphone, ShieldAlert, BellRing, PlusCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { useChild } from "@/context/ChildContext";
import { useAuth } from "@/context/AuthContext";
import NoChildSelected from "@/components/NoChildSelected";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Alert {
  id: string;
  type: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

interface AppUsage {
  app_name: string;
  usage_duration_seconds: number;
}

const Index = () => {
  const { children, selectedChildId, loadingChildren } = useChild();
  const { profile, loading: authLoading } = useAuth();
  const [recentAlerts, setRecentAlerts] = useState<Alert[]>([]);
  const [totalScreenTimeToday, setTotalScreenTimeToday] = useState(0);
  const [loadingDashboardData, setLoadingDashboardData] = useState(true);
  
  const selectedChild = children.find(child => child.id === selectedChildId);
  const parentName = profile?.first_name || "Parent";

  const today = new Date();
  today.setHours(0, 0, 0, 0); // Normalize to start of day for fetching logs

  const fetchDashboardData = useCallback(async () => {
    if (!selectedChildId) {
      setRecentAlerts([]);
      setTotalScreenTimeToday(0);
      setLoadingDashboardData(false);
      return;
    }

    setLoadingDashboardData(true);
    try {
      // Fetch recent alerts
      const { data: alertsData, error: alertsError } = await supabase
        .from("alerts")
        .select("*")
        .eq("child_id", selectedChildId)
        .order("created_at", { ascending: false })
        .limit(3);

      if (alertsError) {
        console.error("Error fetching alerts for dashboard:", alertsError);
        toast.error("Failed to load dashboard alerts.");
      } else {
        setRecentAlerts(alertsData as Alert[]);
      }

      // Fetch screen time for today
      const { data: screenTimeData, error: screenTimeError } = await supabase
        .from("screen_time_logs")
        .select("usage_duration_seconds")
        .eq("child_id", selectedChildId)
        .eq("date", today.toISOString().split('T')[0]);

      if (screenTimeError) {
        console.error("Error fetching screen time for dashboard:", screenTimeError);
        toast.error("Failed to load dashboard screen time.");
      } else {
        const totalSeconds = screenTimeData.reduce((sum, log) => sum + log.usage_duration_seconds, 0);
        setTotalScreenTimeToday(totalSeconds);
      }

    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      toast.error("Failed to load dashboard data.");
    } finally {
      setLoadingDashboardData(false);
    }
  }, [selectedChildId, today]);

  useEffect(() => {
    if (selectedChildId) {
      fetchDashboardData();
    }
  }, [selectedChildId, fetchDashboardData]);

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  if (authLoading || loadingChildren || loadingDashboardData) {
    return (
      <div className="container mx-auto p-4 text-center text-muted-foreground text-xl mt-10">
        Loading dashboard...
      </div>
    );
  }

  if (children.length === 0) {
    return (
      <NoChildSelected
        message="No children added yet. Please add a child to view their dashboard."
      />
    );
  }

  if (!selectedChild) {
    return (
      <NoChildSelected
        message="Please select a child from the dropdown in the sidebar or header to view their dashboard."
        showAddChildButton={false}
      />
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-4">
        Welcome, {parentName}!
      </h1>
      <p className="text-lg text-muted-foreground mb-8">
        Here's a quick overview of {selectedChild.name}'s activity and important alerts.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Location Tracking</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{selectedChild.name} is at Home</div>
            <p className="text-xs text-muted-foreground">Last updated: Just now (Mock)</p>
            <Link to="/location">
              <Button variant="link" className="p-0 h-auto mt-2">View Details</Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Communication</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">WhatsApp (5 messages)</div>
            <p className="text-xs text-muted-foreground">Most active app today for {selectedChild.name} (Mock)</p>
            <Link to="/communication">
              <Button variant="link" className="p-0 h-auto mt-2">View Details</Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">App & Screen Time</CardTitle>
            <Smartphone className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatDuration(totalScreenTimeToday)}</div>
            <p className="text-xs text-muted-foreground">Total screen time today for {selectedChild.name}</p>
            <Link to="/screen-time">
              <Button variant="link" className="p-0 h-auto mt-2">View Details</Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Photos & Files</CardTitle>
            <Image className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2 new photos</div>
            <p className="text-xs text-muted-foreground">Added in the last 24 hours by {selectedChild.name} (Mock)</p>
            <Link to="/files">
              <Button variant="link" className="p-0 h-auto mt-2">View Details</Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Safety & Alerts</CardTitle>
            <ShieldAlert className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{recentAlerts.length} new alert{recentAlerts.length !== 1 ? 's' : ''}</div>
            <p className="text-xs text-muted-foreground">Most recent: {recentAlerts[0]?.message || 'None'}</p>
            <Link to="/safety">
              <Button variant="link" className="p-0 h-auto mt-2">View Details</Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-8">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-lg font-semibold">Recent Alerts</CardTitle>
          <BellRing className="h-5 w-5 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {recentAlerts.length === 0 ? (
              <p className="text-muted-foreground text-center">No recent alerts.</p>
            ) : (
              recentAlerts.map(alert => (
                <div key={alert.id} className="flex items-center justify-between text-sm">
                  <span>{alert.message}</span>
                  <span className="text-muted-foreground text-xs">{new Date(alert.created_at).toLocaleString()}</span>
                </div>
              ))
            )}
          </div>
          <Link to="/safety">
            <Button variant="outline" className="w-full mt-4">View All Alerts</Button>
          </Link>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Manage Children</CardTitle>
          <CardDescription>Add or manage profiles for your children.</CardDescription>
        </CardHeader>
        <CardContent>
          <Link to="/children">
            <Button className="w-full">
              <PlusCircle className="mr-2 h-4 w-4" /> Add New Child
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
};

export default Index;