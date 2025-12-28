"use client";

import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { User, Bell, Lock, Languages, PlusCircle, Edit, Upload } from "lucide-react";
import { Link } from "react-router-dom";
import { useChild } from "@/context/ChildContext";
import { useAuth } from "@/context/AuthContext";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client"; // Import supabase

const Settings = () => {
  const { children } = useChild();
  const { user, profile, updateProfile, updateAvatar, signOut } = useAuth(); // Destructure user
  const [firstName, setFirstName] = useState(profile?.first_name || "");
  const [lastName, setLastName] = useState(profile?.last_name || "");
  const [isEditingName, setIsEditingName] = useState(false);
  const [selectedAvatarFile, setSelectedAvatarFile] = useState<File | null>(null);

  // Update local state when profile changes
  React.useEffect(() => {
    if (profile) {
      setFirstName(profile.first_name || "");
      setLastName(profile.last_name || "");
    }
  }, [profile]);

  const handleSaveName = async () => {
    if (firstName.trim() && lastName.trim()) {
      await updateProfile(firstName.trim(), lastName.trim());
      setIsEditingName(false);
    } else {
      toast.error("First name and last name cannot be empty.");
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedAvatarFile(e.target.files[0]);
    } else {
      setSelectedAvatarFile(null);
    }
  };

  const handleUploadAvatar = async () => {
    if (selectedAvatarFile) {
      await updateAvatar(selectedAvatarFile);
      setSelectedAvatarFile(null);
    } else {
      toast.error("Please select an image to upload.");
    }
  };

  const handleResetAccount = async () => {
    if (user?.id) {
      const toastId = toast.loading("Resetting parent account...", { id: "reset-account" });
      try {
        const { error } = await supabase.functions.invoke('reset-parent-account', {
          body: { user_id: user.id },
        });

        if (error) {
          throw new Error(error.message);
        }

        await signOut(); // This will navigate to /setup
        toast.success("Parent account reset successfully!", { id: toastId });
      } catch (error: any) {
        console.error("Error resetting account:", error);
        toast.error(`Failed to reset account: ${error.message || "An unexpected error occurred."}`, { id: toastId });
      }
    } else {
      await signOut(); // Fallback if user.id is not available
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Settings</h1>
      
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center">
            <User className="mr-2 h-5 w-5" /> Account Settings
          </CardTitle>
          <CardDescription>Manage your profile information.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="parent-name">Parent Name</Label>
            {isEditingName ? (
              <div className="flex gap-2">
                <Input
                  id="first-name-edit"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-32"
                />
                <Input
                  id="last-name-edit"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-32"
                />
                <Button size="sm" onClick={handleSaveName}>
                  Save
                </Button>
                <Button size="sm" variant="outline" onClick={() => setIsEditingName(false)}>
                  Cancel
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span id="parent-name" className="text-muted-foreground">
                  {profile?.first_name || "N/A"} {profile?.last_name || ""}
                </span>
                <Button variant="ghost" size="icon" onClick={() => setIsEditingName(true)}>
                  <Edit className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
          <Button variant="destructive" className="w-full" onClick={handleResetAccount}>
            Reset Parent Account
          </Button>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center">
            <User className="mr-2 h-5 w-5" /> Profile Picture
          </CardTitle>
          <CardDescription>Upload or change your profile picture.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20">
              <AvatarImage src={profile?.avatar_url || undefined} alt="User Avatar" />
              <AvatarFallback className="text-xl">
                {profile?.first_name ? profile.first_name[0] : "P"}
              </AvatarFallback>
            </Avatar>
            <div className="grid gap-2 flex-1">
              <Label htmlFor="avatar-upload">Upload new avatar</Label>
              <Input
                id="avatar-upload"
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
              />
            </div>
          </div>
          {selectedAvatarFile && (
            <Button onClick={handleUploadAvatar} className="w-full">
              <Upload className="mr-2 h-4 w-4" /> Upload Avatar
            </Button>
          )}
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Bell className="mr-2 h-5 w-5" /> Notification Preferences
          </CardTitle>
          <CardDescription>Control what alerts you receive and how.</CardDescription>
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
          <CardTitle className="flex items-center">
            <Lock className="mr-2 h-5 w-5" /> Security & Privacy
          </CardTitle>
          <CardDescription>Manage data security, privacy preferences, and consent.</CardDescription>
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
          <CardTitle className="flex items-center">
            <User className="mr-2 h-5 w-5" /> Child Profiles
          </CardTitle>
          <CardDescription>Manage profiles for each child connected to your account.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {children.length === 0 ? (
            <p className="text-muted-foreground text-center">No child profiles added yet.</p>
          ) : (
            children.map((child) => (
              <div key={child.id} className="flex items-center justify-between">
                <Label>{child.name} ({child.age} years old)</Label>
                <Link to="/children">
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
          <CardTitle className="flex items-center">
            <Languages className="mr-2 h-5 w-5" /> Language
          </CardTitle>
          <CardDescription>Select your preferred language for the platform.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Arabic-first with English support (localization coming soon).
          </p>
          <Button variant="outline" className="w-full mt-4">
            Change Language
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings;