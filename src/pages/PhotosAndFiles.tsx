"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Image, Video, FileText, Search, PlusCircle } from "lucide-react";
import { useChild } from "@/context/ChildContext";
import NoChildSelected from "@/components/NoChildSelected";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface FileReviewRequest {
  id: string;
  request_type: string;
  details: string | null;
  status: string;
  requested_at: string;
  responded_at: string | null;
}

const PhotosAndFiles = () => {
  const { children, selectedChildId, loadingChildren } = useChild();
  const selectedChild = children.find(child => child.id === selectedChildId);
  const [fileReviewRequests, setFileReviewRequests] = useState<FileReviewRequest[]>([]);
  const [loadingFileReviewRequests, setLoadingFileReviewRequests] = useState(true);

  const fetchFileReviewRequests = useCallback(async () => {
    if (!selectedChildId) {
      setFileReviewRequests([]);
      setLoadingFileReviewRequests(false);
      return;
    }

    setLoadingFileReviewRequests(true);
    const { data, error } = await supabase
      .from("file_review_requests")
      .select("*")
      .eq("child_id", selectedChildId)
      .order("requested_at", { ascending: false });

    if (error) {
      console.error("Error fetching file review requests:", error);
      toast.error("Failed to load file review requests.");
      setFileReviewRequests([]);
    } else {
      setFileReviewRequests(data as FileReviewRequest[]);
    }
    setLoadingFileReviewRequests(false);
  }, [selectedChildId]);

  useEffect(() => {
    if (selectedChildId) {
      fetchFileReviewRequests();
    }
  }, [selectedChildId, fetchFileReviewRequests]);

  const handleRequestContentReview = async () => {
    if (!selectedChildId) {
      toast.error("No child selected to request content review.");
      return;
    }

    // Example: Request review for "photos"
    const { data, error } = await supabase
      .from("file_review_requests")
      .insert({
        child_id: selectedChildId,
        request_type: "photos",
        details: "Please review recent photos for inappropriate content.",
        status: "pending",
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating file review request:", error);
      toast.error("Failed to create review request: " + error.message);
    } else if (data) {
      setFileReviewRequests((prev) => [data as FileReviewRequest, ...prev]);
      toast.success("Content review request sent successfully!");
    }
  };

  if (loadingChildren || loadingFileReviewRequests) {
    return (
      <div className="container mx-auto p-4 text-center text-muted-foreground text-xl mt-10">
        Loading child data and file information...
      </div>
    );
  }

  if (!selectedChild) {
    return <NoChildSelected />;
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
              <span className="text-sm">Photo 1.jpg (Mock)</span>
            </div>
            <div className="h-32 bg-gray-100 dark:bg-gray-800 rounded-md flex flex-col items-center justify-center text-muted-foreground p-2 text-center">
              <Video className="h-8 w-8 mb-1" />
              <span className="text-sm">Video 1.mp4 (Mock)</span>
            </div>
            <div className="h-32 bg-gray-100 dark:bg-gray-800 rounded-md flex flex-col items-center justify-center text-muted-foreground p-2 text-center">
              <FileText className="h-8 w-8 mb-1" />
              <span className="text-sm">Document.pdf (Mock)</span>
            </div>
            <div className="h-32 bg-gray-100 dark:bg-gray-800 rounded-md flex flex-col items-center justify-center text-muted-foreground p-2 text-center">
              <Image className="h-8 w-8 mb-1" />
              <span className="text-sm">Photo 2.png (Mock)</span>
            </div>
          </div>
          <Button className="w-full mt-4">
            <Search className="mr-2 h-4 w-4" /> Browse All Files
          </Button>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Content Review Requests</CardTitle>
          <CardDescription>
            View the status of content review requests sent to {selectedChild.name}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {fileReviewRequests.length === 0 ? (
            <p className="text-muted-foreground text-center">No content review requests sent yet.</p>
          ) : (
            <div className="space-y-3">
              {fileReviewRequests.map(request => (
                <div key={request.id} className="flex items-center justify-between p-3 border rounded-md">
                  <div>
                    <p className="font-medium">Request for: {request.request_type}</p>
                    <p className="text-sm text-muted-foreground">{request.details}</p>
                  </div>
                  <span className={`text-sm font-semibold ${request.status === 'pending' ? 'text-yellow-600' : request.status === 'reviewed' ? 'text-green-600' : 'text-red-600'}`}>
                    {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Request Content Review</CardTitle>
          <CardDescription>
            Request a review of specific content on {selectedChild.name}'s device.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            You can request {selectedChild.name} to share specific photos or files for review.
          </p>
          <Button variant="outline" className="w-full" onClick={handleRequestContentReview}>
            Request Content Review
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default PhotosAndFiles;