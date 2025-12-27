"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageSquare, Phone, AppWindow, PlusCircle } from "lucide-react";
import { useChild } from "@/context/ChildContext"; // Import useChild hook
import { Link } from "react-router-dom";

const CommunicationOverview = () => {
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
        <p className="mb-4">Please select a child from the dropdown above or add a new child to view communication overview.</p>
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
              <h3 className="font-semibold flex items-center mb-2"><AppWindow className="mr-2 h-4 w-4" /> Contacted Apps (Last 24h)</h3>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>WhatsApp (15 interactions)</li>
                <li>SMS (8 interactions)</li>
                <li>Telegram (3 interactions)</li>
                <li>Discord (2 interactions)</li>
              </ul>
            </div>
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-md">
              <h3 className="font-semibold flex items-center mb-2"><Phone className="mr-2 h-4 w-4" /> Most Contacted Numbers (Metadata)</h3>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>+1234567890 (Mom) - 12 times</li>
                <li>+1987654321 (Friend A) - 7 times</li>
                <li>+1122334455 (Dad) - 5 times</li>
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