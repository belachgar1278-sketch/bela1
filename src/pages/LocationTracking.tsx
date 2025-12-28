"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, PlusCircle } from "lucide-react";
import { useChild } from "@/context/ChildContext";
import NoChildSelected from "@/components/NoChildSelected";
import AddLocationDialog from "@/components/AddLocationDialog";
import LocationList from "@/components/LocationList";
import SafeZoneList from "@/components/SafeZoneList";
import EditLocationDialog from "@/components/EditLocationDialog";
import DeleteConfirmationDialog from "@/components/DeleteConfirmationDialog";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface Location {
  id: string;
  child_id: string;
  latitude: number;
  longitude: number;
  location_name: string | null;
  timestamp: string;
}

interface SafeZone {
  id: string;
  child_id: string;
  name: string;
  latitude: number;
  longitude: number;
  radius: number;
  created_at: string;
}

const LocationTracking = () => {
  const { children, selectedChildId } = useChild();
  const selectedChild = children.find(child => child.id === selectedChildId);
  const [locations, setLocations] = useState<Location[]>([]); 
  const [safeZones, setSafeZones] = useState<SafeZone[]>([]);
  const [isAddLocationDialogOpen, setIsAddLocationDialogOpen] = useState(false);
  const [isEditLocationDialogOpen, setIsEditLocationDialogOpen] = useState(false);
  const [editingSafeZone, setEditingSafeZone] = useState<SafeZone | null>(null);
  const [isDeleteSafeZoneDialogOpen, setIsDeleteSafeZoneDialogOpen] = useState(false);
  const [safeZoneToDelete, setSafeZoneToDelete] = useState<SafeZone | null>(null);
  const [loadingLocations, setLoadingLocations] = useState(true);
  const [loadingSafeZones, setLoadingSafeZones] = useState(true);

  const fetchLocations = useCallback(async () => {
    if (!selectedChildId) {
      setLocations([]);
      setLoadingLocations(false);
      return;
    }
    setLoadingLocations(true);
    const { data, error } = await supabase
      .from('locations')
      .select('*')
      .eq('child_id', selectedChildId)
      .order('timestamp', { ascending: false });

    if (error) {
      console.error("Error fetching locations:", error);
      toast.error("Failed to load locations.");
      setLocations([]);
    } else {
      setLocations(data as Location[]);
    }
    setLoadingLocations(false);
  }, [selectedChildId]);

  const fetchSafeZones = useCallback(async () => {
    if (!selectedChildId) {
      setSafeZones([]);
      setLoadingSafeZones(false);
      return;
    }
    setLoadingSafeZones(true);
    const { data, error } = await supabase
      .from('safe_zones')
      .select('*')
      .eq('child_id', selectedChildId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error("Error fetching safe zones:", error);
      toast.error("Failed to load safe zones.");
      setSafeZones([]);
    } else {
      setSafeZones(data as SafeZone[]);
    }
    setLoadingSafeZones(false);
  }, [selectedChildId]);

  useEffect(() => {
    fetchLocations();
    fetchSafeZones();
  }, [fetchLocations, fetchSafeZones]);

  const handleAddLocation = async (locationName: string, latitude: number, longitude: number, isSafeZone: boolean, radius?: number) => {
    if (!selectedChildId) {
      toast.error("No child selected to add location.");
      return;
    }

    if (isSafeZone) {
      const { data, error } = await supabase
        .from('safe_zones')
        .insert({ child_id: selectedChildId, name: locationName, latitude, longitude, radius: radius || 100 })
        .select()
        .single();

      if (error) {
        console.error("Error adding safe zone:", error);
        toast.error("Failed to add safe zone: " + error.message);
      } else {
        setSafeZones((prev) => [...prev, data as SafeZone]);
        toast.success(`Safe zone "${locationName}" added successfully!`);
      }
    } else {
      const { data, error } = await supabase
        .from('locations')
        .insert({ child_id: selectedChildId, location_name: locationName, latitude, longitude })
        .select()
        .single();

      if (error) {
        console.error("Error adding location:", error);
        toast.error("Failed to add location: " + error.message);
      } else {
        setLocations((prev) => [data as Location, ...prev]);
        toast.success(`Location "${locationName}" added successfully!`);
      }
    }
  };

  const handleEditSafeZone = (zone: SafeZone) => {
    setEditingSafeZone(zone);
    setIsEditLocationDialogOpen(true);
  };

  const handleSaveEditedSafeZone = async (id: string, name: string, latitude: number, longitude: number, radius?: number) => {
    if (!selectedChildId) {
      toast.error("No child selected.");
      return;
    }

    if (!radius) {
      toast.error("Radius is required for a safe zone.");
      return;
    }

    const { error } = await supabase
      .from('safe_zones')
      .update({ name, latitude, longitude, radius, created_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      console.error("Error updating safe zone:", error);
      toast.error("Failed to update safe zone: " + error.message);
    } else {
      setSafeZones((prev) => 
        prev.map(zone => 
          zone.id === id ? { ...zone, name, latitude, longitude, radius } : zone
        )
      );
      toast.success(`Safe zone "${name}" updated successfully!`);
    }
  };

  const handleDeleteSafeZoneClick = (zone: SafeZone) => {
    setSafeZoneToDelete(zone);
    setIsDeleteSafeZoneDialogOpen(true);
  };

  const handleConfirmDeleteSafeZone = async () => {
    if (!safeZoneToDelete || !selectedChildId) {
      toast.error("No safe zone selected for deletion.");
      return;
    }

    const { error } = await supabase
      .from('safe_zones')
      .delete()
      .eq('id', safeZoneToDelete.id);

    if (error) {
      console.error("Error deleting safe zone:", error);
      toast.error("Failed to delete safe zone: " + error.message);
    } else {
      setSafeZones((prev) => prev.filter(zone => zone.id !== safeZoneToDelete.id));
      toast.info(`Safe zone "${safeZoneToDelete.name}" deleted.`);
      setSafeZoneToDelete(null);
      setIsDeleteSafeZoneDialogOpen(false);
    }
  };

  const latestLocation = locations[0];

  if (!selectedChild) {
    return <NoChildSelected />;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">{selectedChild.name}'s Location Tracking</h1>
      
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Real-time Location</CardTitle>
          <CardDescription>View {selectedChild.name}'s current GPS location on the map.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            (Requires Android Companion App integration for full functionality)
          </p>
          <div className="mt-4 h-64 bg-gray-100 dark:bg-gray-800 rounded-md flex items-center justify-center text-muted-foreground text-center p-4">
            <MapPin className="h-8 w-8 mr-2" />
            {loadingLocations ? (
              <span>Loading latest location...</span>
            ) : latestLocation ? (
              <span>
                {selectedChild.name} is currently at {latestLocation.location_name || "an unknown location"} (Lat: {latestLocation.latitude.toFixed(4)}, Lon: {latestLocation.longitude.toFixed(4)}). Last updated: {new Date(latestLocation.timestamp).toLocaleString()}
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

      <div className="mb-6">
        <SafeZoneList 
          safeZones={safeZones} 
          childName={selectedChild.name} 
          onDeleteSafeZone={handleDeleteSafeZoneClick} 
          onEditSafeZone={handleEditSafeZone} 
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Manage Safe Zones</CardTitle>
          <CardDescription>
            Define and manage safe zones like home and school for {selectedChild.name}. 
            Get alerts when {selectedChild.name} enters or leaves these areas.
          </CardDescription>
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
      
      {editingSafeZone && (
        <EditLocationDialog 
          isOpen={isEditLocationDialogOpen} 
          onClose={() => setIsEditLocationDialogOpen(false)} 
          location={editingSafeZone} 
          onSave={handleSaveEditedSafeZone} 
        />
      )}
      
      {safeZoneToDelete && (
        <DeleteConfirmationDialog 
          isOpen={isDeleteSafeZoneDialogOpen} 
          onClose={() => setIsDeleteSafeZoneDialogOpen(false)} 
          onConfirm={handleConfirmDeleteSafeZone} 
          childName={safeZoneToDelete.name} 
        />
      )}
    </div>
  );
};

export default LocationTracking;