"use client";

import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Child {
  id: string;
  name: string;
  age: number;
}

interface ChildSelectorProps {
  children: Child[];
  selectedChildId: string | undefined;
  onSelectChild: (childId: string) => void;
}

const ChildSelector: React.FC<ChildSelectorProps> = ({
  children,
  selectedChildId,
  onSelectChild,
}) => {
  return (
    <div className="mb-6">
      <Select value={selectedChildId} onValueChange={onSelectChild}>
        <SelectTrigger className="w-[200px]">
          <SelectValue placeholder="Select Child" />
        </SelectTrigger>
        <SelectContent>
          {children.map((child) => (
            <SelectItem key={child.id} value={child.id}>
              {child.name} ({child.age} years old)
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default ChildSelector;