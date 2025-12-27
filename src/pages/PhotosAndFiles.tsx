"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Image, Video, FileText, Search, PlusCircle } from "lucide-react";
import { useChild } from "@/context/ChildContext"; // Import useChild hook
import { Link } from "react-router-dom";

const PhotosAndFiles = () => {
  const { children, selectedChildId, loadingChildren } = useChild();
  const selectedChild = children.find(child => child.id === selectedChildId);

  if (loadingChildren) {
    return (
      <div className="container mx-auto p-4 text-center text-muted-foreground text-xl mt-10">
        Loading child data...
      </div>
    );
  }

  if (!selectedChild) {
    return (
      <div className="container mx-auto p-4 text-center text-muted-foreground text-xl mt-10">
        <p className="mb-4">Please select a child from the dropdown above or add a new child to view photos and files.</p>
        <Link to="/children">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Child
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">{selectedChild.name}'s Photos & Files Supervision</h1>
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>View Device Content</CardTitle>
          <CardDescription>
            This section will allow you to view existing photos, videos, and files stored on {selectedChild.name}'s device.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            (Requires Android Companion App integration for full functionality. No forced deletion or background spying.)
          </p>
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="h-32 bg-gray-100 dark:bg-gray-800 rounded-md flex flex-col items-center justify-center text-muted-foreground p-2 text-center">
              <Image className="h-8 w-8 mb-1" />
              <span className="text-sm">Photo 1.jpg</span>
            </div>
            <div className="h-32 bg-gray-100 dark:bg-gray-800 rounded-md flex flex-col items-center justify-center text-muted-foreground p-2 text-center">
              <Video className="h-8 w-8 mb-1" />
              <span className="text-sm">Video 1.mp4</span>
            </div>
            <div className="h-32 bg-gray-100 dark:bg-gray-800 rounded-md flex flex-col items-center justify-center text-muted-foreground p-2 text-center">
              <FileText className="h-8 w-8 mb-1" />
              <span className="text-sm">Document.pdf</span>
            </div>
            <div className="h-32 bg-gray-100 dark:bg-gray-800 rounded-md flex flex-col items-center justify-center text-muted-foreground p-2 text-center">
              <Image className="h-8 w-8 mb-1" />
              <span className="text-sm">Photo 2.png</span>
            </div>
          </div>
          <Button className="w-full mt-4">
            <Search className="mr-2 h-4 w-4" /> Browse All Files
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Content Review Request</CardTitle>
          <CardDescription>
            Request a review of specific content on {selectedChild.name}'s device.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            You can request {selectedChild.name} to share specific photos or files for review.
          </p>
          <Button variant="outline" className="w-full">
            Request Content Review
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default PhotosAndFiles;