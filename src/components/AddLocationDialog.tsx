"use client";

import React, { useState } from "react";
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
import { Checkbox } from "@/components/ui/checkbox"; // Import Checkbox
import { toast } from "sonner";

interface AddLocationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (locationName: string, latitude: number, longitude: number, isSafeZone: boolean, radius?: number) => Promise<void>;
}

const AddLocationDialog: React.FC<AddLocationDialogProps> = ({
  isOpen,
  onClose,
  onSave,
}) => {
  const [locationName, setLocationName] = useState("");
  const [latitude, setLatitude] = useState<string>("");
  const [longitude, setLongitude] = useState<string>("");
  const [isSafeZone, setIsSafeZone] = useState(false);
  const [radius, setRadius] = useState<string>("100"); // Default radius for safe zones
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!locationName.trim() || !latitude.trim() || !longitude.trim()) {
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
      await onSave(locationName.trim(), latNum, lonNum, isSafeZone, radiusNum);
      setLocationName("");
      setLatitude("");
      setLongitude("");
      setIsSafeZone(false);
      setRadius("100");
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
          <DialogTitle>Add New Location / Safe Zone</DialogTitle>
          <DialogDescription>
            Define a new location or safe zone for the selected child.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="location-name" className="text-right">
              Name
            </Label>
            <Input
              id="location-name"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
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
            {loading ? "Saving..." : "Save Location"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddLocationDialog;