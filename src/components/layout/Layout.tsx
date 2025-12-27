"use client";

import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import { MadeWithDyad } from "@/components/made-with-dyad";
import ChildSelector from "@/components/ChildSelector"; // Import ChildSelector
import { useChild } from "@/context/ChildContext"; // Import useChild hook
import { ThemeToggle } from "@/components/theme-toggle"; // Import ThemeToggle

const Layout = () => {
  const { children, selectedChildId, selectChild } = useChild();

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <div className="flex flex-col flex-1">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6 lg:h-[60px]">
          <div className="flex-1 text-lg font-semibold">
            {selectedChildId ? (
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