"use client";

import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";

interface NoChildSelectedProps {
  message?: string;
  showAddChildButton?: boolean;
}

const NoChildSelected: React.FC<NoChildSelectedProps> = ({
  message = "Please select a child from the dropdown above or add a new child to view this section.",
  showAddChildButton = true,
}) => {
  return (
    <div className="container mx-auto p-4 text-center text-muted-foreground text-xl mt-10">
      <p className="mb-4">{message}</p>
      {showAddChildButton && (
        <Link to="/children">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Child
          </Button>
        </Link>
      )}
    </div>
  );
};

export default NoChildSelected;