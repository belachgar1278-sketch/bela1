"use client";

import React, { createContext, useState, useContext, ReactNode, useEffect } from "react";
import { toast } from "sonner";

interface Child {
  id: string;
  name: string;
  age: number;
}

interface ChildContextType {
  children: Child[];
  selectedChildId: string | undefined;
  addChild: (name: string, age: number) => void;
  deleteChild: (id: string) => void;
  editChild: (id: string, name: string, age: number) => void; // Added editChild
  selectChild: (id: string) => void;
}

const ChildContext = createContext<ChildContextType | undefined>(undefined);

export const ChildProvider: React.FC<{ children: ReactNode }> = ({ children: propChildren }) => {
  const [children, setChildren] = useState<Child[]>(() => {
    // Initialize from localStorage or with mock data if empty
    const savedChildren = localStorage.getItem("children");
    return savedChildren ? JSON.parse(savedChildren) : [
      { id: "1", name: "Sarah", age: 10 },
      { id: "2", name: "Ahmed", age: 8 },
      { id: "3", name: "Layla", age: 12 },
    ];
  });

  const [selectedChildId, setSelectedChildId] = useState<string | undefined>(() => {
    const savedSelectedChildId = localStorage.getItem("selectedChildId");
    return savedSelectedChildId || children[0]?.id;
  });

  useEffect(() => {
    localStorage.setItem("children", JSON.stringify(children));
    if (selectedChildId && !children.some(child => child.id === selectedChildId)) {
      // If selected child was deleted, reset selection
      setSelectedChildId(children[0]?.id);
    } else if (!selectedChildId && children.length > 0) {
      // If no child selected but children exist, select the first one
      setSelectedChildId(children[0]?.id);
    }
  }, [children, selectedChildId]);

  useEffect(() => {
    localStorage.setItem("selectedChildId", selectedChildId || "");
  }, [selectedChildId]);

  const addChild = (name: string, age: number) => {
    const newChild: Child = {
      id: String(Date.now()),
      name: name.trim(),
      age: age,
    };
    setChildren((prevChildren) => [...prevChildren, newChild]);
    toast.success(`Child ${newChild.name} added successfully!`);
  };

  const deleteChild = (id: string) => {
    const childToDelete = children.find(child => child.id === id);
    setChildren((prevChildren) => prevChildren.filter((child) => child.id !== id));
    toast.info(`Child ${childToDelete?.name || "Unknown"} removed.`);
  };

  const editChild = (id: string, name: string, age: number) => {
    setChildren((prevChildren) =>
      prevChildren.map((child) =>
        child.id === id ? { ...child, name: name.trim(), age: age } : child
      )
    );
    toast.success(`Child ${name} updated successfully!`);
  };

  const selectChild = (id: string) => {
    setSelectedChildId(id);
  };

  return (
    <ChildContext.Provider value={{ children, selectedChildId, addChild, deleteChild, editChild, selectChild }}>
      {propChildren}
    </ChildContext.Provider>
  );
};

export const useChild = () => {
  const context = useContext(ChildContext);
  if (context === undefined) {
    throw new Error("useChild must be used within a ChildProvider");
  }
  return context;
};