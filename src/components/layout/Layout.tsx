"use client";

import React from "react";
import { Outlet, Link } from "react-router-dom"; // Import Link
import Sidebar from "./Sidebar";
import { MadeWithDyad } from "@/components/made-with-dyad";
import ChildSelector from "@/components/ChildSelector";
import { useChild } from "@/context/ChildContext";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button"; // Import Button
import { PlusCircle } from "lucide-react"; // Import PlusCircle icon

const Layout = () => {
  const { children, selectedChildId, selectChild, loadingChildren } = useChild();

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <div className="flex flex-col flex-1">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6 lg:h-[60px]">
          <div className="flex-1 text-lg font-semibold">
            {loadingChildren ? (
              <span className="text-muted-foreground">Loading children...</span>
            ) : children.length === 0 ? (
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">No children added yet.</span>
                <Link to="/children">
                  <Button variant="outline" size="sm">
                    <PlusCircle className="mr-1 h-4 w-4" /> Add Child
                  </Button>
                </Link>
              </div>
            ) : selectedChildId ? (
              <ChildSelector
                children={children}
                selectedChildId={selectedChildId}
                onSelectChild={selectChild}
              />
            ) : (
              <span className="text-muted-foreground">No child selected</span>
            )}
          </div>
          <ThemeToggle />
        </header>
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <Outlet />
        </main>
        <MadeWithDyad />
      </div>
    </div>
  );
};

export default Layout;