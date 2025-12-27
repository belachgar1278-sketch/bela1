"use client";

import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle, User, Trash2 } from "lucide-react";
import { useChild } from "@/context/ChildContext"; // Import useChild hook

const ChildManagement = () => {
  const { children, addChild, deleteChild } = useChild(); // Use context
  const [newChildName, setNewChildName] = useState("");
  const [newChildAge, setNewChildAge] = useState<number | string>("");

  const handleAddChild = (e: React.FormEvent) => {
    e.preventDefault();
    if (newChildName.trim() && newChildAge && Number(newChildAge) > 0) {
      addChild(newChildName.trim(), Number(newChildAge)); // Use context's addChild
      setNewChildName("");
      setNewChildAge("");
    } else {
      // toast.error is handled by the context now, but we can still show a local error for invalid input
      // For now, the context handles the success toast.
    }
  };

  const handleDeleteChild = (id: string, name: string) => {
    deleteChild(id); // Use context's deleteChild
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Child Management</h1>
      <p className="text-lg text-muted-foreground mb-8">
        Add new child profiles or manage existing ones.
      </p>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center"><PlusCircle className="mr-2 h-5 w-5" /> Add New Child</CardTitle>
          <CardDescription>
            Enter the details for a new child profile.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddChild} className="space-y-4">
            <div>
              <Label htmlFor="child-name">Child's Name</Label>
              <Input
                id="child-name"
                placeholder="e.g., Sarah"
                value={newChildName}
                onChange={(e) => setNewChildName(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="child-age">Child's Age</Label>
              <Input
                id="child-age"
                type="number"
                placeholder="e.g., 10"
                value={newChildAge}
                onChange={(e) => setNewChildAge(e.target.value)}
                className="mt-1"
              />
            </div>
            <Button type="submit" className="w-full">
              <PlusCircle className="mr-2 h-4 w-4" /> Add Child
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center"><User className="mr-2 h-5 w-5" /> Existing Child Profiles</CardTitle>
          <CardDescription>
            View and manage the profiles of your children.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {children.length === 0 ? (
            <p className="text-muted-foreground text-center">No child profiles added yet.</p>
          ) : (
            <div className="space-y-2">
              {children.map((child) => (
                <div key={child.id} className="flex items-center justify-between p-3 border rounded-md">
                  <div>
                    <p className="font-medium">{child.name}</p>
                    <p className="text-sm text-muted-foreground">{child.age} years old</p>
                  </div>
                  <Button variant="destructive" size="icon" onClick={() => handleDeleteChild(child.id, child.name)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ChildManagement;