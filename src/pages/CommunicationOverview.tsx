"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageSquare, Phone, AppWindow, PlusCircle } from "lucide-react";
import { useChild } from "@/context/ChildContext";
import NoChildSelected from "@/components/NoChildSelected";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface CommunicationLog {
  id: string;
  app_name: string;
  contact_info: string | null;
  type: string;
  duration_seconds: number | null;
  message_count: number | null;
  timestamp: string;
}

const CommunicationOverview = () => {
  const { children, selectedChildId, loadingChildren } = useChild();
  const selectedChild = children.find(child => child.id === selectedChildId);
  const [communicationLogs, setCommunicationLogs] = useState<CommunicationLog[]>([]);
  const [loadingCommunicationLogs, setLoadingCommunicationLogs] = useState(true);

  const fetchCommunicationLogs = useCallback(async () => {
    if (!selectedChildId) {
      setCommunicationLogs([]);
      setLoadingCommunicationLogs(false);
      return;
    }

    setLoadingCommunicationLogs(true);
    const { data, error } = await supabase
      .from("communication_logs")
      .select("*")
      .eq("child_id", selectedChildId)
      .order("timestamp", { ascending: false })
      .limit(10); // Show recent 10 logs

    if (error) {
      console.error("Error fetching communication logs:", error);
      toast.error("Failed to load communication logs.");
      setCommunicationLogs([]);
    } else {
      setCommunicationLogs(data as CommunicationLog[]);
    }
    setLoadingCommunicationLogs(false);
  }, [selectedChildId]);

  useEffect(() => {
    if (selectedChildId) {
      fetchCommunicationLogs();
    }
  }, [selectedChildId, fetchCommunicationLogs]);

  const formatDuration = (seconds: number | null) => {
    if (seconds === null) return "N/A";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  if (loadingChildren || loadingCommunicationLogs) {
    return (
      <div className="container mx-auto p-4 text-center text-muted-foreground text-xl mt-10">
        Loading child data and communication overview...
      </div>
    );
  }

  if (!selectedChild) {
    return <NoChildSelected />;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">{selectedChild.name}'s Communication Overview</h1>
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>App Usage & Contacts</CardTitle>
          <CardDescription>
            This section will show {selectedChild.name}'s contacted apps, communication frequency, and most contacted numbers (metadata only).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            (Requires Android Companion App integration for full functionality. No access to message content.)
          </p>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-md">
              <h3 className="font-semibold flex items-center mb-2"><AppWindow className="mr-2 h-4 w-4" /> Recent Communication Logs</h3>
              {communicationLogs.length === 0 ? (
                <p className="text-muted-foreground">No recent communication logs.</p>
              ) : (
                <ul className="list-disc list-inside text-muted-foreground space-y-1">
                  {communicationLogs.map(log => (
                    <li key={log.id}>
                      {log.app_name} - {log.type} {log.contact_info ? `with ${log.contact_info}` : ''}
                      {log.duration_seconds !== null && ` (${formatDuration(log.duration_seconds)})`}
                      {log.message_count !== null && ` (${log.message_count} messages)`}
                      <span className="text-xs ml-2">{new Date(log.timestamp).toLocaleTimeString()}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-md">
              <h3 className="font-semibold flex items-center mb-2"><Phone className="mr-2 h-4 w-4" /> Most Contacted Numbers (Metadata)</h3>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>+1234567890 (Mom) - 12 times (Mock Data)</li>
                <li>+1987654321 (Friend A) - 7 times (Mock Data)</li>
                <li>+1122334455 (Dad) - 5 times (Mock Data)</li>
              </ul>
            </div>
          </div>
          <Button className="w-full mt-4">
            <MessageSquare className="mr-2 h-4 w-4" /> View Communication Details
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Communication Frequency Chart</CardTitle>
          <CardDescription>
            A visual representation of {selectedChild.name}'s communication activity over time.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-48 bg-gray-100 dark:bg-gray-800 rounded-md flex items-center justify-center text-muted-foreground">
            Chart Placeholder (e.g., Recharts Bar Chart)
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CommunicationOverview;