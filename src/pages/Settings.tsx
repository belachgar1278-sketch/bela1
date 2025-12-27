"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { User, Bell, Lock, Languages, PlusCircle } from "lucide-react";
import { Link } from "react-router-dom"; // Import Link
import { useChild } from "@/context/ChildContext"; // Import useChild hook

const Settings = () => {
  const { children } = useChild(); // Use context to get children

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Settings</h1>
      
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center"><User className="mr-2 h-5 w-5" /> Account Settings</CardTitle>
          <CardDescription>
            Manage your profile information and security.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="parent-name">Parent Name</Label>
            <span id="parent-name" className="text-muted-foreground">John Doe</span>
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="parent-email">Email Address</Label>
            <span id="parent-email" className="text-muted-foreground">john.doe@example.com</span>
          </div>
          <Button variant="outline" className="w-full">
            <Lock className="mr-2 h-4 w-4" /> Change Password
          </Button>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center"><Bell className="mr-2 h-5 w-5" /> Notification Preferences</CardTitle>
          <CardDescription>
            Control what alerts you receive and how.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="email-notifications">Email Notifications</Label>
            <Switch id="email-notifications" checked />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="push-notifications">Push Notifications (Mobile App)</Label>
            <Switch id="push-notifications" checked />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="critical-alerts-only">Only Critical Alerts</Label>
            <Switch id="critical-alerts-only" />
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center"><Lock className="mr-2 h-5 w-5" /> Security & Privacy</CardTitle>
          <CardDescription>
            Manage data security, privacy preferences, and consent.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="e2e-encryption">End-to-end Encryption</Label>
            <Switch id="e2e-encryption" checked disabled />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="activity-logs">Activity Logs Visible to Child</Label>
            <Switch id="activity-logs" checked disabled />
          </div>
          <p className="text-muted-foreground text-sm">
            (Data stored only for the family account. GDPR and child privacy compliant.)
          </p>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center"><User className="mr-2 h-5 w-5" /> Child Profiles</CardTitle>
          <CardDescription>
            Manage profiles for each child connected to your account.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {children.length === 0 ? (
            <p className="text-muted-foreground text-center">No child profiles added yet.</p>
          ) : (
            children.map((child) => (
              <div key={child.id} className="flex items-center justify-between">
                <Label>{child.name} ({child.age} years old)</Label>
                <Link to="/children"> {/* Wrap button with Link */}
                  <Button variant="outline" size="sm">Manage</Button>
                </Link>
              </div>
            ))
          )}
          <Link to="/children">
            <Button className="w-full">
              <PlusCircle className="mr-2 h-4 w-4" /> Add New Child Profile
            </Button>
          </Link>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center"><Languages className="mr-2 h-5 w-5" /> Language</CardTitle>
          <CardDescription>
            Select your preferred language for the platform.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Arabic-first with English support (localization coming soon).</p>
          <Button variant="outline" className="w-full mt-4">Change Language</Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings;