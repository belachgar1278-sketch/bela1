"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, MessageSquare, Image, Smartphone, ShieldAlert, BellRing, PlusCircle, Download } from "lucide-react";
import { Link } from "react-router-dom";
import { useChild } from "@/context/ChildContext";
import { useAuth } from "@/context/AuthContext";
import NoChildSelected from "@/components/NoChildSelected";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { formatDistanceToNow } from "date-fns"; // استيراد مكتبة لتنسيق الوقت

interface Alert {
  id: string;
  type: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

interface AppUsageLog {
  app_name: string;
  usage_duration_seconds: number;
}

interface Location {
  id: string;
  location_name: string | null;
  latitude: number;
  longitude: number;
  timestamp: string;
}

const Index = () => {
  const { children, selectedChildId, loadingChildren } = useChild();
  const { profile } = useAuth();
  const [recentAlerts, setRecentAlerts] = useState<Alert[]>([]);
  const [totalScreenTimeToday, setTotalScreenTimeToday] = useState(0); 
  const [latestLocation, setLatestLocation] = useState<Location | null>(null);
  const [mostActiveApp, setMostActiveApp] = useState<{ app_name: string; count: number } | null>(null);
  const [newPhotosCount, setNewPhotosCount] = useState(0); // Placeholder for now
  const selectedChild = children.find(child => child.id === selectedChildId);
  const parentName = profile?.first_name || "Parent";

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const fetchDashboardData = useCallback(async () => {
    if (!selectedChildId) {
      setRecentAlerts([]);
      setTotalScreenTimeToday(0);
      setLatestLocation(null);
      setMostActiveApp(null);
      setNewPhotosCount(0);
      return;
    }

    // Fetch Recent Alerts
    const { data: alertsData, error: alertsError } = await supabase
      .from('alerts')
      .select('*')
      .eq('child_id', selectedChildId)
      .order('created_at', { ascending: false })
      .limit(3);
    if (alertsError) {
      console.error("Error fetching recent alerts:", alertsError);
      toast.error("Failed to fetch recent alerts.");
    } else {
      setRecentAlerts(alertsData || []);
    }

    // Fetch Total Screen Time Today
    const { data: screenTimeData, error: screenTimeError } = await supabase
      .from('screen_time_logs')
      .select('usage_duration_seconds, app_name')
      .eq('child_id', selectedChildId)
      .gte('created_at', today.toISOString())
      .lt('created_at', tomorrow.toISOString());
    if (screenTimeError) {
      console.error("Error fetching screen time:", screenTimeError);
      toast.error("Failed to fetch screen time.");
    } else {
      const totalDuration = screenTimeData?.reduce((sum, log) => sum + log.usage_duration_seconds, 0) || 0;
      setTotalScreenTimeToday(totalDuration);

      // Calculate most active app
      const appUsageCounts: { [key: string]: number } = {};
      screenTimeData?.forEach(log => {
        appUsageCounts[log.app_name] = (appUsageCounts[log.app_name] || 0) + 1;
      });
      let mostActive: { app_name: string; count: number } | null = null;
      for (const app_name in appUsageCounts) {
        if (!mostActive || appUsageCounts[app_name] > mostActive.count) {
          mostActive = { app_name, count: appUsageCounts[app_name] };
        }
      }
      setMostActiveApp(mostActive);
    }

    // Fetch Latest Location
    const { data: locationData, error: locationError } = await supabase
      .from('locations')
      .select('*')
      .eq('child_id', selectedChildId)
      .order('timestamp', { ascending: false })
      .limit(1);
    if (locationError) {
      console.error("Error fetching latest location:", locationError);
      toast.error("Failed to fetch latest location.");
    } else {
      setLatestLocation(locationData?.[0] || null);
    }

    // Placeholder for new photos count (requires companion app integration)
    setNewPhotosCount(0); // For now, always 0 until actual integration
  }, [selectedChildId, profile]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const handleDownloadAPK = () => {
    // In a real implementation, this would point to the actual APK file
    toast.info("In a real implementation, this would download the child companion app APK. For now, please contact support for the Android app.");
  };

  if (loadingChildren) {
    return (
      <div className="container mx-auto p-4 text-center text-muted-foreground text-xl mt-10">
        Loading dashboard...
      </div>
    );
  }

  if (children.length === 0) {
    return (
      <NoChildSelected message="No children added yet. Please add a child to view their dashboard." />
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
            <div className="text-2xl font-bold">
              {latestLocation?.location_name || "Unknown Location"}
            </div>
            <p className="text-xs text-muted-foreground">
              Last updated: {latestLocation ? formatDistanceToNow(new Date(latestLocation.timestamp), { addSuffix: true }) : 'N/A'}
            </p>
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
            <div className="text-2xl font-bold">
              {mostActiveApp ? `${mostActiveApp.app_name} (${mostActiveApp.count} uses)` : 'No recent activity'}
            </div>
            <p className="text-xs text-muted-foreground">Most active app today for {selectedChild.name}</p>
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
            <div className="text-2xl font-bold">{newPhotosCount} new photos</div>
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
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Download Child App</CardTitle>
            <Download className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">APK Available</div>
            <p className="text-xs text-muted-foreground">Install on {selectedChild.name}'s device</p>
            <Button 
              variant="default" 
              className="w-full mt-2" 
              onClick={handleDownloadAPK}
            >
              <Download className="mr-2 h-4 w-4" /> Download APK
            </Button>
            <p className="text-xs text-muted-foreground mt-2 text-center">
              Contact support for the Android app
            </p>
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
                  <span className="text-muted-foreground text-xs">
                    {new Date(alert.created_at).toLocaleString()}
                  </span>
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