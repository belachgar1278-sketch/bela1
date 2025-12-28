"use client";

import React, { createContext, useState, useContext, ReactNode, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./AuthContext"; // Import useAuth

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
  const { user, loading: loadingUser } = useAuth(); // Get user from AuthContext
  const [children, setChildren] = useState<Child[]>([]);
  const [selectedChildId, setSelectedChildId] = useState<string | undefined>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem("selectedChildId") || undefined;
    }
    return undefined;
  });
  const [loadingChildren, setLoadingChildren] = useState(true);

  const fetchChildren = useCallback(async () => {
    if (!user) {
      setChildren([]);
      setSelectedChildId(undefined);
      setLoadingChildren(false);
      return;
    }

    setLoadingChildren(true);
    const { data, error } = await supabase
      .from('children')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true });

    if (error) {
      console.error("Error fetching children:", error);
      toast.error("Failed to load children.");
      setChildren([]);
    } else {
      setChildren(data as Child[]);
      if (data.length > 0) {
        // If no child is selected or the selected child no longer exists, select the first one
        if (!selectedChildId || !data.some(child => child.id === selectedChildId)) {
          setSelectedChildId(data[0].id);
        }
      } else {
        setSelectedChildId(undefined);
      }
    }
    setLoadingChildren(false);
  }, [user, selectedChildId]);

  useEffect(() => {
    if (!loadingUser) { // Only fetch children once user loading is complete
      fetchChildren();
    }
  }, [loadingUser, fetchChildren]);

  useEffect(() => {
    if (selectedChildId) {
      localStorage.setItem("selectedChildId", selectedChildId);
    } else {
      localStorage.removeItem("selectedChildId");
    }
  }, [selectedChildId]);

  const addChild = async (name: string, age: number) => {
    if (!user) {
      toast.error("You must be logged in to add a child.");
      return;
    }
    const newPin = generatePin();
    const { data, error } = await supabase
      .from('children')
      .insert({ user_id: user.id, name: name.trim(), age: age, pin_code: newPin })
      .select()
      .single();

    if (error) {
      console.error("Error adding child:", error);
      toast.error("Failed to add child: " + error.message);
    } else {
      setChildren((prevChildren) => [...prevChildren, data as Child]);
      toast.success(`Child ${name} added successfully! PIN: ${newPin}`);
      if (!selectedChildId) {
        setSelectedChildId(data.id);
      }
    }
  };

  const deleteChild = async (id: string) => {
    const childToDelete = children.find(child => child.id === id);
    const { error } = await supabase
      .from('children')
      .delete()
      .eq('id', id);

    if (error) {
      console.error("Error deleting child:", error);
      toast.error("Failed to delete child: " + error.message);
    } else {
      setChildren((prevChildren) => prevChildren.filter((child) => child.id !== id));
      toast.info(`Child ${childToDelete?.name || "Unknown"} removed.`);
      
      if (selectedChildId === id) {
        const remainingChildren = children.filter(child => child.id !== id);
        setSelectedChildId(remainingChildren[0]?.id);
      }
    }
  };

  const editChild = async (id: string, name: string, age: number) => {
    const { error } = await supabase
      .from('children')
      .update({ name: name.trim(), age: age, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      console.error("Error updating child:", error);
      toast.error("Failed to update child: " + error.message);
    } else {
      setChildren((prevChildren) => 
        prevChildren.map((child) => 
          child.id === id ? { ...child, name: name.trim(), age: age } : child
        )
      );
      toast.success(`Child updated successfully!`);
    }
  };

  const regenerateChildPin = async (id: string) => {
    const newPin = generatePin();
    const { error } = await supabase
      .from('children')
      .update({ pin_code: newPin, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      console.error("Error regenerating PIN:", error);
      toast.error("Failed to regenerate PIN: " + error.message);
    } else {
      setChildren((prevChildren) => 
        prevChildren.map((child) => 
          child.id === id ? { ...child, pin_code: newPin } : child
        )
      );
      toast.success(`New PIN generated: ${newPin}`);
    }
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