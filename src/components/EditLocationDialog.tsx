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
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";

interface LocationData {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radius?: number;
}

interface EditLocationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  location: LocationData;
  onSave: (id: string, name: string, latitude: number, longitude: number, radius?: number) => Promise<void>;
}

const EditLocationDialog: React.FC<EditLocationDialogProps> = ({
  isOpen,
  onClose,
  location,
  onSave,
}) => {
  const [name, setName] = useState(location.name);
  const [latitude, setLatitude] = useState<string>(location.latitude.toString());
  const [longitude, setLongitude] = useState<string>(location.longitude.toString());
  const [radius, setRadius] = useState<string>(location.radius?.toString() || "100");
  const [isSafeZone, setIsSafeZone] = useState(!!location.radius);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (location) {
      setName(location.name);
      setLatitude(location.latitude.toString());
      setLongitude(location.longitude.toString());
      setRadius(location.radius?.toString() || "100");
      setIsSafeZone(!!location.radius);
    }
  }, [location]);

  const handleSave = async () => {
    if (!name.trim() || !latitude.trim() || !longitude.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }
    const latNum = parseFloat(latitude);
    const lonNum = parseFloat(longitude);

    if (isNaN(latNum) || isNaN(lonNum)) {
      toast.error("Latitude and Longitude must be valid numbers.");
      return;
    }

    let radiusNum: number | undefined = undefined;
    if (isSafeZone) {
      radiusNum = parseInt(radius);
      if (isNaN(radiusNum) || radiusNum <= 0) {
        toast.error("Radius must be a positive number for safe zones.");
        return;
      }
    }

    setLoading(true);
    try {
      await onSave(location.id, name.trim(), latNum, lonNum, radiusNum);
      onClose();
    } catch (error) {
      console.error("Failed to save location:", error);
      toast.error("Failed to save location.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Location / Safe Zone</DialogTitle>
          <DialogDescription>
            Make changes to {location.name}'s details.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Name
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="col-span-3"
              disabled={loading}
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="latitude" className="text-right">
              Latitude
            </Label>
            <Input
              id="latitude"
              type="number"
              step="any"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              className="col-span-3"
              disabled={loading}
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="longitude" className="text-right">
              Longitude
            </Label>
            <Input
              id="longitude"
              type="number"
              step="any"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              className="col-span-3"
              disabled={loading}
            />
          </div>
          <div className="flex items-center gap-2 col-span-4 justify-end">
            <Checkbox
              id="is-safe-zone"
              checked={isSafeZone}
              onCheckedChange={(checked) => setIsSafeZone(!!checked)}
              disabled={loading}
            />
            <Label htmlFor="is-safe-zone">Mark as Safe Zone</Label>
          </div>
          {isSafeZone && (
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="radius" className="text-right">
                Radius (meters)
              </Label>
              <Input
                id="radius"
                type="number"
                value={radius}
                onChange={(e) => setRadius(e.target.value)}
                className="col-span-3"
                disabled={loading}
                min="1"
              />
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button type="submit" onClick={handleSave} disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditLocationDialog;