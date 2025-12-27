"use client";

import React, { createContext, useState, useContext, ReactNode, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface Child {
  id: string;
  user_id: string;
  name: string;
  age: number;
  pin_code: string;
}

interface ChildContextType {
  children: Child[];
  selectedChildId: string | undefined;
  addChild: (name: string, age: number) => Promise<void>;
  deleteChild: (id: string) => Promise<void>;
  editChild: (id: string, name: string, age: number) => Promise<void>;
  regenerateChildPin: (id: string) => Promise<void>;
  selectChild: (id: string) => void;
  loadingChildren: boolean;
}

const ChildContext = createContext<ChildContextType | undefined>(undefined);

// Helper function to generate a unique 4-digit PIN
const generatePin = (): string => {
  return Math.floor(1000 + Math.random() * 9000).toString();
};

export const ChildProvider: React.FC<{ children: ReactNode }> = ({ children: propChildren }) => {
  const [children, setChildren] = useState<Child[]>([]);
  const [selectedChildId, setSelectedChildId] = useState<string | undefined>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem("selectedChildId") || undefined;
    }
    return undefined;
  });
  const [loadingChildren, setLoadingChildren] = useState(true);

  const fetchChildren = useCallback(async () => {
    console.log("ChildContext: fetchChildren called");
    setLoadingChildren(true);
    
    // For demo purposes, we'll create a mock child if none exist
    const mockChild: Child = {
      id: "mock-child-1",
      user_id: "mock-user",
      name: "Demo Child",
      age: 10,
      pin_code: "1234"
    };
    
    setChildren([mockChild]);
    setSelectedChildId(mockChild.id);
    setLoadingChildren(false);
    console.log("ChildContext: loadingChildren set to false with mock data");
  }, []);

  useEffect(() => {
    console.log("ChildContext: useEffect triggered");
    fetchChildren();
  }, [fetchChildren]);

  useEffect(() => {
    if (selectedChildId) {
      localStorage.setItem("selectedChildId", selectedChildId);
    } else {
      localStorage.removeItem("selectedChildId");
    }
  }, [selectedChildId]);

  const addChild = async (name: string, age: number) => {
    const newPin = generatePin();
    const newChildData = {
      id: `child-${Date.now()}`,
      user_id: "mock-user",
      name: name.trim(),
      age: age,
      pin_code: newPin,
    };

    setChildren((prevChildren) => [...prevChildren, newChildData]);
    toast.success(`Child ${name} added successfully! PIN: ${newPin}`);
    
    if (!selectedChildId) {
      setSelectedChildId(newChildData.id);
    }
  };

  const deleteChild = async (id: string) => {
    const childToDelete = children.find(child => child.id === id);
    setChildren((prevChildren) => prevChildren.filter((child) => child.id !== id));
    toast.info(`Child ${childToDelete?.name || "Unknown"} removed.`);
    
    if (selectedChildId === id) {
      const remainingChildren = children.filter(child => child.id !== id);
      setSelectedChildId(remainingChildren[0]?.id);
    }
  };

  const editChild = async (id: string, name: string, age: number) => {
    setChildren((prevChildren) => 
      prevChildren.map((child) => 
        child.id === id ? { ...child, name: name.trim(), age: age } : child
      )
    );
    toast.success(`Child updated successfully!`);
  };

  const regenerateChildPin = async (id: string) => {
    const newPin = generatePin();
    setChildren((prevChildren) => 
      prevChildren.map((child) => 
        child.id === id ? { ...child, pin_code: newPin } : child
      )
    );
    toast.success(`New PIN generated: ${newPin}`);
  };

  const selectChild = (id: string) => {
    setSelectedChildId(id);
  };

  return (
    <ChildContext.Provider value={{ 
      children, 
      selectedChildId, 
      addChild, 
      deleteChild, 
      editChild, 
      regenerateChildPin, 
      selectChild, 
      loadingChildren 
    }}>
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