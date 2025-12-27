"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

const PhotosAndFiles = () => {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Photos & Files Supervision</h1>
      <Card>
        <CardHeader>
          <CardTitle>View Device Content</CardTitle>
          <CardDescription>
            This section will allow you to view existing photos, videos, and files stored on the child’s device.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            (Requires Android Companion App integration for full functionality. No forced deletion or background spying.)
          </p>
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="h-32 bg-gray-100 dark:bg-gray-800 rounded-md flex items-center justify-center text-muted-foreground">
              Photo 1
            </div>
            <div className="h-32 bg-gray-100 dark:bg-gray-800 rounded-md flex items-center justify-center text-muted-foreground">
              Video 1
            </div>
            <div className="h-32 bg-gray-100 dark:bg-gray-800 rounded-md flex items-center justify-center text-muted-foreground">
              File 1
            </div>
            <div className="h-32 bg-gray-100 dark:bg-gray-800 rounded-md flex items-center justify-center text-muted-foreground">
              Photo 2
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PhotosAndFiles;