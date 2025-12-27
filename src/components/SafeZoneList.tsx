"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { MapPin, Trash2, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SafeZone {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radius: number;
}

interface SafeZoneListProps {
  safeZones: SafeZone[];
  childName: string;
  onDeleteSafeZone: (id: string) => void;
  onEditSafeZone: (safeZone: SafeZone) => void;
}

const SafeZoneList: React.FC<SafeZoneListProps> = ({ safeZones, childName, onDeleteSafeZone, onEditSafeZone }) => {
  if (safeZones.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Safe Zones</CardTitle>
          <CardDescription>No safe zones defined for {childName} yet.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Add a new safe zone to get alerts when your child enters or leaves it.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center"><MapPin className="mr-2 h-5 w-5" /> Defined Safe Zones</CardTitle>
        <CardDescription>
          Manage geofenced areas for {childName}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {safeZones.map((zone) => (
            <div key={zone.id} className="flex items-center justify-between p-3 border rounded-md">
              <div>
                <p className="font-medium">{zone.name}</p>
                <p className="text-sm text-muted-foreground">
                  Lat: {zone.latitude.toFixed(4)}, Lon: {zone.longitude.toFixed(4)} (Radius: {zone.radius}m)
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="icon" onClick={() => onEditSafeZone(zone)} title="Edit Safe Zone">
                  <Edit className="h-4 w-4" />
                </Button>
                <Button variant="destructive" size="icon" onClick={() => onDeleteSafeZone(zone.id)} title="Delete Safe Zone">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default SafeZoneList;