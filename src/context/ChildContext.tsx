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

  console.log("ChildProvider: Render - loadingUser =", loadingUser, "user ID =", user?.id);
  console.log("ChildProvider: Render - loadingChildren = ", loadingChildren);

  const fetchChildren = useCallback(async () => {
    console.log("ChildProvider: fetchChildren called. Current user ID:", user?.id);
    if (!user) {
      console.log("ChildProvider: fetchChildren - No user, setting children to empty and loadingChildren to false.");
      setChildren([]);
      setSelectedChildId(undefined);
      setLoadingChildren(false);
      return;
    }

    setLoadingChildren(true);
    console.log("ChildProvider: fetchChildren - Starting Supabase query for user ID:", user.id);

    // Add a timeout for the Supabase query
    const timeoutPromise = new Promise<any>((_, reject) =>
      setTimeout(() => reject(new Error("Supabase query timed out after 5 seconds.")), 5000)
    );

    try {
      console.log("ChildProvider: Executing Supabase query..."); // New log
      const { data, error } = await Promise.race([
        supabase
          .from('children')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: true }),
        timeoutPromise
      ]);
      console.log("ChildProvider: Supabase query resolved. Data:", data, "Error:", error);

      if (error) {
        console.error("ChildProvider: Error fetching children:", error);
        toast.error("Failed to load children: " + error.message);
        setChildren([]);
        setSelectedChildId(undefined);
      } else {
        console.log("ChildProvider: Successfully fetched children:", data);
        setChildren(data as Child[]);
        if (data.length > 0) {
          if (!selectedChildId || !data.some(child => child.id === selectedChildId)) {
            console.log("ChildProvider: Setting selectedChildId to first child:", data[0].id);
            setSelectedChildId(data[0].id);
          } else {
            console.log("ChildProvider: Retaining existing selectedChildId:", selectedChildId);
          }
        } else {
          console.log("ChildProvider: No children found, setting selectedChildId to undefined.");
          setSelectedChildId(undefined);
        }
      }
    } catch (err: any) {
      console.error("ChildProvider: Unexpected error during fetchChildren:", err);
      toast.error("An unexpected error occurred while loading children: " + err.message);
      setChildren([]);
      setSelectedChildId(undefined);
    } finally {
      console.log("ChildProvider: fetchChildren - Entering finally block.");
      setLoadingChildren(false);
      console.log("ChildProvider: fetchChildren - Finished, loadingChildren set to false.");
    }
  }, [user, selectedChildId]);

  useEffect(() => {
    console.log("ChildProvider: useEffect triggered. loadingUser:", loadingUser);
    if (!loadingUser) {
      console.log("ChildProvider: loadingUser is false, calling fetchChildren.");
      fetchChildren();
    }
  }, [loadingUser, fetchChildren]);

  useEffect(() => {
    if (selectedChildId) {
      localStorage.setItem("selectedChildId", selectedChildId);
      console.log("ChildProvider: localStorage: selectedChildId set to", selectedChildId);
    } else {
      localStorage.removeItem("selectedChildId");
      console.log("ChildProvider: localStorage: selectedChildId removed.");
    }
  }, [selectedChildId]);

  const addChild = async (name: string, age: number) => {
    console.log("ChildProvider: addChild called with name:", name, "age:", age);
    console.log("ChildProvider: Current user in addChild:", user);

    if (!user) {
      toast.error("You must be logged in to add a child.");
      console.error("ChildProvider: addChild failed - No user found.");
      return;
    }
    const newPin = generatePin();
    console.log("ChildProvider: Generated PIN:", newPin);

    // Add a timeout for the Supabase insert operation
    const timeoutPromise = new Promise<any>((_, reject) =>
      setTimeout(() => reject(new Error("Supabase insert timed out after 5 seconds.")), 5000)
    );

    try {
      const { data, error } = await Promise.race([
        supabase
          .from('children')
          .insert({ user_id: user.id, name: name.trim(), age: age, pin_code: newPin })
          .select()
          .single(),
        timeoutPromise
      ]);

      console.log("ChildProvider: Supabase insert response - Data:", data, "Error:", error);

      if (error) {
        console.error("ChildProvider: Error adding child:", error);
        toast.error("Failed to add child: " + error.message);
      } else {
        setChildren((prevChildren) => [...prevChildren, data as Child]);
        toast.success(`Child ${name} added successfully! PIN: ${newPin}`);
        if (!selectedChildId) {
          setSelectedChildId(data.id);
        }
      }
    } catch (err: any) {
      console.error("ChildProvider: Unexpected error during addChild:", err);
      toast.error("An unexpected error occurred while adding child: " + err.message);
    }
  };

  const deleteChild = async (id: string) => {
    const childToDelete = children.find(child => child.id === id);
    const { error } = await supabase
      .from('children')
      .delete()
      .eq('id', id);

    if (error) {
      console.error("ChildProvider: Error deleting child:", error);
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
      console.error("ChildProvider: Error updating child:", error);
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
      console.error("ChildProvider: Error regenerating PIN:", error);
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