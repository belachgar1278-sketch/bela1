"use client";

import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle, User, Trash2, Edit, RefreshCw, Copy, Download, QrCode } from "lucide-react";
import { useChild } from "@/context/ChildContext";
import EditChildDialog from "@/components/EditChildDialog";
import DeleteConfirmationDialog from "@/components/DeleteConfirmationDialog";
import { toast } from "sonner";

interface Child {
  id: string;
  name: string;
  age: number;
  pin_code: string;
}

const ChildManagement = () => {
  const { children, addChild, deleteChild, editChild, regenerateChildPin, loadingChildren } = useChild();
  const [newChildName, setNewChildName] = useState("");
  const [newChildAge, setNewChildAge] = useState<number | string>("");
  const [isAddingChild, setIsAddingChild] = useState(false); // New loading state for adding child
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingChild, setEditingChild] = useState<Child | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [childToDelete, setChildToDelete] = useState<Child | null>(null);

  const handleAddChild = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("ChildManagement: handleAddChild called.");
    console.log("ChildManagement: New Child Name:", newChildName, "New Child Age:", newChildAge);

    if (newChildName.trim() && newChildAge && Number(newChildAge) > 0) {
      setIsAddingChild(true); // Set loading state
      try {
        await addChild(newChildName.trim(), Number(newChildAge));
        setNewChildName("");
        setNewChildAge("");
      } catch (error) {
        console.error("ChildManagement: Error adding child:", error);
        toast.error("Failed to add child. Please check console for details.");
      } finally {
        setIsAddingChild(false); // Reset loading state
      }
    } else {
      toast.error("Please enter a valid name and age for the child.");
      console.log("ChildManagement: Validation failed for adding child.");
    }
  };

  const handleConfirmDelete = async () => {
    if (childToDelete) {
      await deleteChild(childToDelete.id);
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

  const handleSaveEditedChild = async (id: string, name: string, age: number) => {
    await editChild(id, name, age);
  };

  const handleRegeneratePin = async (childId: string) => {
    await regenerateChildPin(childId);
  };

  const handleCopyPin = (pin: string, childName: string) => {
    navigator.clipboard.writeText(pin);
    toast.success(`PIN for ${childName} copied to clipboard!`);
  };

  const handleDownloadAPK = () => {
    // In a real implementation, this would point to the actual APK file
    toast.info("In a real implementation, this would download the child companion app APK. For now, please contact support for the Android app.");
  };

  const handleShowQRCode = (pin: string, childName: string) => {
    toast.info(`QR code for ${childName} would be displayed here. PIN: ${pin}`);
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
          <CardTitle className="flex items-center">
            <PlusCircle className="mr-2 h-5 w-5" /> Add New Child
          </CardTitle>
          <CardDescription>
            Enter the details for a new child profile. A 4-digit PIN will be generated for their companion app.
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
                disabled={isAddingChild}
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
                disabled={isAddingChild}
              />
            </div>
            <Button type="submit" className="w-full" disabled={isAddingChild}>
              {isAddingChild ? "Adding..." : <><PlusCircle className="mr-2 h-4 w-4" /> Add Child</>}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center">
            <User className="mr-2 h-5 w-5" /> Existing Child Profiles
          </CardTitle>
          <CardDescription>
            View and manage the profiles of your children. Use the PIN to connect their companion app.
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
                    <p className="font-medium">{child.name} ({child.age} years old)</p>
                    <div className="flex items-center gap-2">
                      <p className="text-sm text-muted-foreground">
                        PIN: <span className="font-semibold text-primary">{child.pin_code}</span>
                      </p>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleCopyPin(child.pin_code, child.name)} 
                        title="Copy PIN"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleShowQRCode(child.pin_code, child.name)} 
                        title="Show QR Code"
                      >
                        <QrCode className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="icon" 
                      onClick={() => handleRegeneratePin(child.id)} 
                      title="Regenerate PIN"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="icon" 
                      onClick={() => handleEditClick(child)} 
                      title="Edit Child"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="destructive" 
                      size="icon" 
                      onClick={() => handleDeleteClick(child)} 
                      title="Delete Child"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Download className="mr-2 h-5 w-5" /> Download Child Companion App
          </CardTitle>
          <CardDescription>
            Install the companion app on your child's Android device to enable monitoring features.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-4">
            <p className="text-muted-foreground text-center">
              Download and install the companion app on your child's Android device. 
              After installation, open the app and enter the 4-digit PIN shown above for each child.
            </p>
            <Button onClick={handleDownloadAPK} className="w-full md:w-auto">
              <Download className="mr-2 h-4 w-4" /> Download APK for Android
            </Button>
            <div className="text-sm text-muted-foreground mt-2 text-center">
              <p className="mb-2">Note: APK currently unavailable for direct download</p>
              <p>• Requires Android 7.0 or higher</p>
              <p>• Contact support for the Android app</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Child Companion App Connection</CardTitle>
          <CardDescription>
            To connect your child's device, install the companion app and enter the 4-digit PIN displayed above for their profile.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            The companion app will use this PIN to securely link to your parent dashboard and begin monitoring. Each child has a unique PIN.
          </p>
          <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900 rounded-md">
            <h3 className="font-semibold mb-2">Android App Features:</h3>
            <ul className="list-disc list-inside text-sm space-y-1">
              <li>4-digit PIN authentication</li>
              <li>Location tracking with parent permission</li>
              <li>App usage statistics reporting</li>
              <li>SOS emergency button</li>
              <li>Photos/files access with child approval</li>
              <li>Secure connection to Supabase backend</li>
            </ul>
          </div>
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