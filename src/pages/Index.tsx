"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, MessageSquare, Image, Smartphone, ShieldAlert, BellRing, PlusCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { useChild } from "@/context/ChildContext";
import { useAuth } from "@/context/AuthContext";

const Index = () => {
  const { children, selectedChildId, loadingChildren } = useChild();
  const { profile, loading: authLoading } = useAuth();
  
  const selectedChild = children.find(child => child.id === selectedChildId);
  const parentName = profile?.first_name || "Parent";

  if (authLoading || loadingChildren) {
    return (
      <div className="container mx-auto p-4 text-center text-muted-foreground text-xl mt-10">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-4">
        Welcome, {parentName}!
      </h1>
      <p className="text-lg text-muted-foreground mb-8">
        {selectedChild ? `Here's a quick overview of ${selectedChild.name}'s activity and important alerts.` : "Please select a child or add a new one to view their dashboard."}
      </p>

      {children.length === 0 ? (
        <div className="text-center text-muted-foreground text-xl mt-10">
          <p className="mb-4">No children added yet. Please add a child to view their dashboard.</p>
          <Link to="/children">
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Add New Child
            </Button>
          </Link>
        </div>
      ) : !selectedChild ? (
        <div className="text-center text-muted-foreground text-xl mt-10">
          <p className="mb-4">Please select a child from the dropdown in the sidebar or header to view their dashboard.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Location Tracking</CardTitle>
                <MapPin className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{selectedChild.name} is at Home</div>
                <p className="text-xs text-muted-foreground">Last updated: Just now</p>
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
                <div className="text-2xl font-bold">3h 15m</div>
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
                <p className="text-xs text-muted-foreground">Added in the last 24 hours by {selectedChild.name}</p>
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
                <div className="text-2xl font-bold">1 new alert</div>
                <p className="text-xs text-muted-foreground">New app installed on {selectedChild.name}'s device</p>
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
                <div className="flex items-center justify-between text-sm">
                  <span>New app "Game X" installed on child's device.</span>
                  <span className="text-muted-foreground text-xs">10 min ago</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span>Child left "School" safe zone.</span>
                  <span className="text-muted-foreground text-xs">2 hours ago</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span>Excessive screen time detected.</span>
                  <span className="text-muted-foreground text-xs">Yesterday</span>
                </div>
              </div>
              <Link to="/safety">
                <Button variant="outline" className="w-full mt-4">View All Alerts</Button>
              </Link>
            </CardContent>
          </Card>
        </>
      )}

      {/* This card is now redundant if no children are added, as the above block handles it.
          Keeping it for now, but it might be removed in a future iteration if the UX is fully consolidated. */}
      {children.length > 0 && (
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
      )}
    </div>
  );
};

export default Index;