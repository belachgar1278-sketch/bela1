"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

const CommunicationOverview = () => {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Communication Overview</h1>
      <Card>
        <CardHeader>
          <CardTitle>App Usage & Contacts</CardTitle>
          <CardDescription>
            This section will show contacted apps, communication frequency, and most contacted numbers (metadata only).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            (Requires Android Companion App integration for full functionality. No access to message content.)
          </p>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-md">
              <h3 className="font-semibold">Contacted Apps</h3>
              <ul className="list-disc list-inside text-muted-foreground">
                <li>WhatsApp (placeholder)</li>
                <li>SMS (placeholder)</li>
                <li>Telegram (placeholder)</li>
              </ul>
            </div>
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-md">
              <h3 className="font-semibold">Most Contacted Numbers</h3>
              <ul className="list-disc list-inside text-muted-foreground">
                <li>+1234567890 (placeholder)</li>
                <li>+1987654321 (placeholder)</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CommunicationOverview;