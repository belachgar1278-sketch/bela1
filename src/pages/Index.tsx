"use client";

import React, { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, MessageSquare, Image, Smartphone, ShieldAlert, BellRing, PlusCircle, Download } from "lucide-react";
import { Link } from "react-router-dom";
import { useChild } from "@/context/ChildContext";
import { useAuth } from "@/context/AuthContext";
import NoChildSelected from "@/components/NoChildSelected";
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
  const { profile } = useAuth();
  const [recentAlerts, setRecentAlerts] = useState<Alert[]>([
    {
      id: "1",
      type: "geofence_breach",
      message: "Child left safe zone",
      is_read: false,
      created_at: new Date().toISOString()
    },
    {
      id: "2",
      type: "excessive_screen_time",
      message: "Excessive screen time today",
      is_read: false,
      created_at: new Date().toISOString()
    }
  ]);
  const [totalScreenTimeToday] = useState(3600); // 1 hour in seconds
  const selectedChild = children.find(child => child.id === selectedChildId);
  const parentName = profile?.first_name || "Parent";

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const handleDownloadAPK = () => {
    // In a real implementation, this would point to the actual APK file
    toast.info("APK download would start now. In a real implementation, this would download the child companion app.");
    // Simulate download
    const link = document.createElement('a');
    link.href = '#'; // This would be the actual APK URL
    link.download = 'child-companion-app.apk';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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