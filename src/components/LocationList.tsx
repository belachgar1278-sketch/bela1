"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { MapPin } from "lucide-react";

interface Location {
  id: string;
  location_name: string | null;
  latitude: number;
  longitude: number;
  timestamp: string;
}

interface LocationListProps {
  locations: Location[];
  childName: string;
}

const LocationList: React.FC<LocationListProps> = ({ locations, childName }) => {
  if (locations.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Location History</CardTitle>
          <CardDescription>No recent location data available for {childName}.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Add a new location or ensure the companion app is reporting data.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center"><MapPin className="mr-2 h-5 w-5" /> Recent Locations</CardTitle>
        <CardDescription>
          Review {childName}'s recent movements.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {locations.map((location) => (
            <div key={location.id} className="flex items-center justify-between p-3 border rounded-md">
              <div>
                <p className="font-medium">{location.location_name || "Unknown Location"}</p>
                <p className="text-sm text-muted-foreground">
                  Lat: {location.latitude.toFixed(4)}, Lon: {location.longitude.toFixed(4)}
                </p>
              </div>
              <span className="text-sm text-muted-foreground">
                {new Date(location.timestamp).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default LocationList;