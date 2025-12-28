"use client";

import React from "react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Home, MapPin, MessageSquare, Image, Smartphone, ShieldAlert, Settings, Users, LogOut } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import ChildSelector from "@/components/ChildSelector";
import { useChild } from "@/context/ChildContext";
import { useAuth } from "@/context/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner"; // Import toast
import { supabase } from "@/integrations/supabase/client"; // Import supabase

const navItems = [
  { name: "Dashboard", icon: Home, path: "/" },
  { name: "Location Tracking", icon: MapPin, path: "/location" },
  { name: "Communication", icon: MessageSquare, path: "/communication" },
  { name: "Photos & Files", icon: Image, path: "/files" },
  { name: "App & Screen Time", icon: Smartphone, path: "/screen-time" },
  { name: "Safety & Alerts", icon: ShieldAlert, path: "/safety" },
  { name: "Child Management", icon: Users, path: "/children" },
  { name: "Settings", icon: Settings, path: "/settings" },
];

const Sidebar = () => {
  const isMobile = useIsMobile();
  const { children, selectedChildId, selectChild } = useChild();
  const { signOut, user, profile } = useAuth();

  const handleLogout = async () => {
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
      await signOut(); // Fallback if user.id is not available (shouldn't happen if authenticated)
    }
  };

  const renderNavLinks = () => (
    <nav className="flex flex-col space-y-2 p-4">
      {navItems.map((item) => (
        <NavLink
          key={item.name}
          to={item.path}
          className={({ isActive }) =>
            cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sidebar-foreground transition-all hover:text-sidebar-primary",
              isActive && "bg-sidebar-accent text-sidebar-primary",
            )
          }
        >
          <item.icon className="h-5 w-5" />
          {item.name}
        </NavLink>
      ))}
      <Button
        variant="ghost"
        className="flex items-center gap-3 rounded-lg px-3 py-2 text-sidebar-foreground transition-all hover:text-sidebar-primary justify-start"
        onClick={handleLogout}
      >
        <LogOut className="h-5 w-5" />
        Reset Parent Account
      </Button>
    </nav>
  );

  const userAvatar = (
    <div className="flex items-center gap-2">
      <Avatar className="h-8 w-8">
        <AvatarImage src={profile?.avatar_url || undefined} alt="User Avatar" />
        <AvatarFallback>{profile?.first_name ? profile.first_name[0] : "P"}</AvatarFallback>
      </Avatar>
      <span className="font-medium text-sm">{profile?.first_name || "Parent"}</span>
    </div>
  );

  if (isMobile) {
    return (
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="md:hidden absolute top-4 left-4 z-50">
            <Home className="h-5 w-5" />
            <span className="sr-only">Toggle navigation</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="flex flex-col bg-sidebar-background text-sidebar-foreground">
          <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
            <h2 className="text-xl font-semibold">Parental Control</h2>
            <ThemeToggle />
          </div>
          <div className="p-4 border-b border-sidebar-border flex items-center justify-between">
            {userAvatar}
          </div>
          <div className="p-4 border-b border-sidebar-border">
            <ChildSelector
              children={children}
              selectedChildId={selectedChildId}
              onSelectChild={selectChild}
            />
          </div>
          {renderNavLinks()}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <div className="hidden md:flex flex-col h-full border-r bg-sidebar-background text-sidebar-foreground min-w-[240px]">
      <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6 justify-between">
        <h2 className="text-xl font-semibold">Parental Control</h2>
        <ThemeToggle />
      </div>
      <div className="p-4 border-b border-sidebar-border flex items-center justify-between">
        {userAvatar}
      </div>
      <div className="p-4 border-b border-sidebar-border">
        <ChildSelector
          children={children}
          selectedChildId={selectedChildId}
          onSelectChild={selectChild}
        />
      </div>
      <div className="flex-1 overflow-auto py-2">
        {renderNavLinks()}
      </div>
    </div>
  );
};

export default Sidebar;