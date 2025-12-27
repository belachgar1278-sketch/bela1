"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, PlusCircle } from "lucide-react";
import { useChild } from "@/context/ChildContext";
import NoChildSelected from "@/components/NoChildSelected";
import AddLocationDialog from "@/components/AddLocationDialog";
import LocationList from "@/components/LocationList";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Location {
  id: string;
  child_id: string;
  latitude: number;
  longitude: number;
  location_name: string | null;
  timestamp: string;
}

const LocationTracking = () => {
  const { children, selectedChildId, loadingChildren } = useChild();
  const selectedChild = children.find(child => child.id === selectedChildId);
  const [locations, setLocations] = useState<Location[]>([]);
  const [loadingLocations, setLoadingLocations] = useState(true);
  const [isAddLocationDialogOpen, setIsAddLocationDialogOpen] = useState(false);

  const fetchLocations = useCallback(async () => {
    if (!selectedChildId) {
      setLocations([]);
      setLoadingLocations(false);
      return;
    }

    setLoadingLocations(true);
    const { data, error } = await supabase
      .from("locations")
      .select("*")
      .eq("child_id", selectedChildId)
      .order("timestamp", { ascending: false });

    if (error) {
      console.error("Error fetching locations:", error);
      toast.error("Failed to load locations.");
      setLocations([]);
    } else {
      setLocations(data as Location[]);
    }
    setLoadingLocations(false);
  }, [selectedChildId]);

  useEffect(() => {
    if (selectedChildId) {
      fetchLocations();
    }
  }, [selectedChildId, fetchLocations]);

  const handleAddLocation = async (locationName: string, latitude: number, longitude: number) => {
    if (!selectedChildId) {
      toast.error("No child selected to add location.");
      return;
    }

    const { data, error } = await supabase
      .from("locations")
      .insert({
        child_id: selectedChildId,
        location_name: locationName,
        latitude,
        longitude,
      })
      .select()
      .single();

    if (error) {
      console.error("Error adding location:", error);
      toast.error("Failed to add location: " + error.message);
      throw error; // Re-throw to be caught by dialog
    } else if (data) {
      setLocations((prev) => [data as Location, ...prev]);
      toast.success(`Location "${data.location_name}" added successfully!`);
    }
  };

  const latestLocation = locations[0];

  if (loadingChildren || loadingLocations) {
    return (
      <div className="container mx-auto p-4 text-center text-muted-foreground text-xl mt-10">
        Loading child data and locations...
      </div>
    );
  }

  if (!selectedChild) {
    return <NoChildSelected />;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">{selectedChild.name}'s Location Tracking</h1>
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Real-time Location</CardTitle>
          <CardDescription>
            View {selectedChild.name}'s current GPS location on the map.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            (Requires Android Companion App integration for full functionality)
          </p>
          <div className="mt-4 h-64 bg-gray-100 dark:bg-gray-800 rounded-md flex items-center justify-center text-muted-foreground text-center p-4">
            <MapPin className="h-8 w-8 mr-2" />
            {latestLocation ? (
              <span>
                {selectedChild.name} is currently at {latestLocation.location_name || "an unknown location"} (Lat: {latestLocation.latitude.toFixed(4)}, Lon: {latestLocation.longitude.toFixed(4)}).
                Last updated: {new Date(latestLocation.timestamp).toLocaleString()}
              </span>
            ) : (
              <span>No live location data available.</span>
            )}
          </div>
          <Button className="w-full mt-4">
            <MapPin className="mr-2 h-4 w-4" /> View Live Location
          </Button>
        </CardContent>
      </Card>

      <div className="mb-6">
        <LocationList locations={locations} childName={selectedChild.name} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Safe Zones</CardTitle>
          <CardDescription>Define and manage safe zones like home and school for {selectedChild.name}. Get alerts when {selectedChild.name} enters or leaves these areas.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            You can add frequently visited places as safe zones.
          </p>
          <Button variant="secondary" className="w-full" onClick={() => setIsAddLocationDialogOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Safe Zone
          </Button>
        </CardContent>
      </Card>

      <AddLocationDialog
        isOpen={isAddLocationDialogOpen}
        onClose={() => setIsAddLocationDialogOpen(false)}
        onSave={handleAddLocation}
      />
    </div>
  );
};

export default LocationTracking;