"use client";

import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle, User, Trash2, Edit } from "lucide-react";
import { useChild } from "@/context/ChildContext";
import EditChildDialog from "@/components/EditChildDialog";
import DeleteConfirmationDialog from "@/components/DeleteConfirmationDialog"; // Import DeleteConfirmationDialog

interface Child {
  id: string;
  name: string;
  age: number;
}

const ChildManagement = () => {
  const { children, addChild, deleteChild, editChild, loadingChildren } = useChild();
  const [newChildName, setNewChildName] = useState("");
  const [newChildAge, setNewChildAge] = useState<number | string>("");
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingChild, setEditingChild] = useState<Child | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [childToDelete, setChildToDelete] = useState<Child | null>(null);

  const handleAddChild = (e: React.FormEvent) => {
    e.preventDefault();
    if (newChildName.trim() && newChildAge && Number(newChildAge) > 0) {
      addChild(newChildName.trim(), Number(newChildAge));
      setNewChildName("");
      setNewChildAge("");
    } else {
      // For now, the context handles the success toast.
      // We could add a local error toast here for invalid input if needed.
    }
  };

  const handleConfirmDelete = () => {
    if (childToDelete) {
      deleteChild(childToDelete.id);
      setChildToDelete(null);
      setIsDeleteDialogOpen(false);
    }
  };

  const handleDeleteClick = (child: Child) => {
    setChildToDelete(child);
    setIsDeleteDialogOpen(true);
  };

  const handleEditClick = (child: Child) => {
    setEditingChild(child);
    setIsEditDialogOpen(true);
  };

  const handleSaveEditedChild = (id: string, name: string, age: number) => {
    editChild(id, name, age);
  };

  if (loadingChildren) {
    return (
      <div className="container mx-auto p-4 text-center text-muted-foreground text-xl mt-10">
        Loading child profiles...
      </div>
    );
  }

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
                  <div className="flex gap-2">
                    <Button variant="outline" size="icon" onClick={() => handleEditClick(child)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="destructive" size="icon" onClick={() => handleDeleteClick(child)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {editingChild && (
        <EditChildDialog
          isOpen={isEditDialogOpen}
          onClose={() => setIsEditDialogOpen(false)}
          child={editingChild}
          onSave={handleSaveEditedChild}
        />
      )}

      {childToDelete && (
        <DeleteConfirmationDialog
          isOpen={isDeleteDialogOpen}
          onClose={() => setIsDeleteDialogOpen(false)}
          onConfirm={handleConfirmDelete}
          childName={childToDelete.name}
        />
      )}
    </div>
  );
};

export default ChildManagement;