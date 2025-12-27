"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

interface AppLimit {
  id?: string; // Optional for new limits
  app_name: string;
  daily_limit_minutes: number | null;
  is_blocked: boolean;
}

interface AppLimitDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (limit: AppLimit) => Promise<void>;
  initialLimit?: AppLimit; // For editing existing limits
}

const AppLimitDialog: React.FC<AppLimitDialogProps> = ({
  isOpen,
  onClose,
  onSave,
  initialLimit,
}) => {
  const [appName, setAppName] = useState(initialLimit?.app_name || "");
  const [dailyLimitMinutes, setDailyLimitMinutes] = useState<string>(
    initialLimit?.daily_limit_minutes?.toString() || ""
  );
  const [isBlocked, setIsBlocked] = useState(initialLimit?.is_blocked || false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialLimit) {
      setAppName(initialLimit.app_name);
      setDailyLimitMinutes(initialLimit.daily_limit_minutes?.toString() || "");
      setIsBlocked(initialLimit.is_blocked);
    } else {
      setAppName("");
      setDailyLimitMinutes("");
      setIsBlocked(false);
    }
  }, [initialLimit]);

  const handleSave = async () => {
    if (!appName.trim()) {
      toast.error("App name cannot be empty.");
      return;
    }

    let limitMinutes: number | null = null;
    if (!isBlocked && dailyLimitMinutes.trim() !== "") {
      limitMinutes = parseInt(dailyLimitMinutes);
      if (isNaN(limitMinutes) || limitMinutes < 0) {
        toast.error("Daily limit must be a non-negative number.");
        return;
      }
    }

    setLoading(true);
    try {
      await onSave({
        id: initialLimit?.id,
        app_name: appName.trim(),
        daily_limit_minutes: isBlocked ? 0 : limitMinutes, // If blocked, limit is 0
        is_blocked: isBlocked,
      });
      onClose();
    } catch (error) {
      console.error("Failed to save app limit:", error);
      toast.error("Failed to save app limit.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{initialLimit ? "Edit App Limit" : "Add New App Limit"}</DialogTitle>
          <DialogDescription>
            {initialLimit ? `Edit limits for ${initialLimit.app_name}.` : "Set daily time limits or block an app."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="app-name" className="text-right">
              App Name
            </Label>
            <Input
              id="app-name"
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              className="col-span-3"
              disabled={loading || !!initialLimit} // Disable app name edit for existing limits
            />
          </div>
          <div className="flex items-center justify-between col-span-4">
            <Label htmlFor="is-blocked">Block App Entirely</Label>
            <Switch
              id="is-blocked"
              checked={isBlocked}
              onCheckedChange={setIsBlocked}
              disabled={loading}
            />
          </div>
          {!isBlocked && (
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="daily-limit" className="text-right">
                Daily Limit (min)
              </Label>
              <Input
                id="daily-limit"
                type="number"
                value={dailyLimitMinutes}
                onChange={(e) => setDailyLimitMinutes(e.target.value)}
                className="col-span-3"
                disabled={loading}
                min="0"
              />
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button type="submit" onClick={handleSave} disabled={loading}>
            {loading ? "Saving..." : "Save Limit"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AppLimitDialog;