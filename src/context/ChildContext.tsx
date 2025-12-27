"use client";

import React, { createContext, useState, useContext, ReactNode, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./AuthContext";

interface Child {
  id: string;
  user_id: string; // Add user_id to link child to parent
  name: string;
  age: number;
  pin_code: string; // Add pin_code for child app connection
}

interface ChildContextType {
  children: Child[];
  selectedChildId: string | undefined;
  addChild: (name: string, age: number) => Promise<void>;
  deleteChild: (id: string) => Promise<void>;
  editChild: (id: string, name: string, age: number) => Promise<void>;
  regenerateChildPin: (id: string) => Promise<void>; // New function for PIN regeneration
  selectChild: (id: string) => void;
  loadingChildren: boolean;
}

const ChildContext = createContext<ChildContextType | undefined>(undefined);

// Helper function to generate a unique 4-digit PIN
const generatePin = (): string => {
  return Math.floor(1000 + Math.random() * 9000).toString();
};

export const ChildProvider: React.FC<{ children: ReactNode }> = ({ children: propChildren }) => {
  const { user, loading: authLoading } = useAuth();
  const [children, setChildren] = useState<Child[]>([]);
  const [selectedChildId, setSelectedChildId] = useState<string | undefined>(() => {
    // Initialize selectedChildId from localStorage once
    if (typeof window !== 'undefined') {
      return localStorage.getItem("selectedChildId") || undefined;
    }
    return undefined;
  });
  const [loadingChildren, setLoadingChildren] = useState(true);

  const fetchChildren = useCallback(async () => {
    console.log("ChildContext: fetchChildren called. User:", user?.id, "Auth Loading:", authLoading);
    if (!user) {
      console.log("ChildContext: No user found, clearing children and setting loadingChildren to false.");
      setChildren([]);
      setSelectedChildId(undefined); // Clear selection if no user
      setLoadingChildren(false);
      return;
    }

    setLoadingChildren(true);
    const { data, error } = await supabase
      .from("children")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("ChildContext: Error fetching children:", error);
      toast.error("Failed to load children.");
      setChildren([]);
      setSelectedChildId(undefined);
    } else {
      console.log("ChildContext: Children fetched successfully:", data);
      setChildren(data as Child[]);

      // Determine the new selectedChildId
      let newSelectedId = selectedChildId;
      const currentSelectedChildExists = data.some(child => child.id === selectedChildId);

      if (!newSelectedId || !currentSelectedChildExists) {
        // If no child was selected, or the previously selected child doesn't exist/belong to user,
        // select the first available child.
        newSelectedId = data[0]?.id;
        console.log("ChildContext: Setting new selectedChildId:", newSelectedId);
      }
      setSelectedChildId(newSelectedId);
    }
    setLoadingChildren(false);
    console.log("ChildContext: loadingChildren set to false.");
  }, [user, selectedChildId, authLoading]); // Include authLoading in dependencies to react to its changes

  useEffect(() => {
    console.log("ChildContext: useEffect triggered. Auth Loading:", authLoading, "User:", user?.id);
    if (!authLoading) {
      fetchChildren();
    }
  }, [authLoading, fetchChildren, user]); // Added user to dependencies for clarity

  useEffect(() => {
    // Persist selectedChildId in localStorage whenever it changes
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

    let newPin = generatePin();
    let isPinUnique = false;
    // Ensure PIN is unique (simple retry logic, could be more robust for high concurrency)
    while (!isPinUnique) {
      const { data: existingChild, error } = await supabase
        .from("children")
        .select("id")
        .eq("pin_code", newPin)
        .single();

      if (error && error.code === 'PGRST116') { // No row found
        isPinUnique = true;
      } else if (error) {
        console.error("ChildContext: Error checking PIN uniqueness:", error);
        toast.error("Failed to generate unique PIN.");
        return;
      } else if (existingChild) {
        newPin = generatePin(); // Regenerate if PIN exists
      }
    }

    const newChildData = {
      user_id: user.id,
      name: name.trim(),
      age: age,
      pin_code: newPin, // Store the generated PIN
    };
    const { data, error } = await supabase
      .from("children")
      .insert(newChildData)
      .select()
      .single();

    if (error) {
      console.error("ChildContext: Error adding child:", error);
      toast.error("Failed to add child: " + error.message);
    } else if (data) {
      setChildren((prevChildren) => [...prevChildren, data as Child]);
      toast.success(`Child ${data.name} added successfully! PIN: ${data.pin_code}`);
      if (!selectedChildId) { // Automatically select if no child was selected before
        setSelectedChildId(data.id);
      }
    }
  };

  const deleteChild = async (id: string) => {
    if (!user) {
      toast.error("You must be logged in to delete a child.");
      return;
    }
    const childToDelete = children.find(child => child.id === id);
    const { error } = await supabase
      .from("children")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id); // Ensure only owner can delete

    if (error) {
      console.error("ChildContext: Error deleting child:", error);
      toast.error("Failed to delete child: " + error.message);
    } else {
      setChildren((prevChildren) => prevChildren.filter((child) => child.id !== id));
      toast.info(`Child ${childToDelete?.name || "Unknown"} removed.`);
      if (selectedChildId === id) {
        // If the deleted child was selected, reset selection to the first remaining child
        const remainingChildren = children.filter(child => child.id !== id);
        setSelectedChildId(remainingChildren[0]?.id);
      }
    }
  };

  const editChild = async (id: string, name: string, age: number) => {
    if (!user) {
      toast.error("You must be logged in to edit a child.");
      return;
    }
    const { data, error } = await supabase
      .from("children")
      .update({ name: name.trim(), age: age, updated_at: new Date().toISOString() }) // Add updated_at
      .eq("id", id)
      .eq("user_id", user.id) // Ensure only owner can edit
      .select()
      .single();

    if (error) {
      console.error("ChildContext: Error editing child:", error);
      toast.error("Failed to update child: " + error.message);
    } else if (data) {
      setChildren((prevChildren) =>
        prevChildren.map((child) =>
          child.id === id ? (data as Child) : child
        )
      );
      toast.success(`Child ${data.name} updated successfully!`);
    }
  };

  const regenerateChildPin = async (id: string) => {
    if (!user) {
      toast.error("You must be logged in to regenerate a PIN.");
      return;
    }

    let newPin = generatePin();
    let isPinUnique = false;
    while (!isPinUnique) {
      const { data: existingChild, error } = await supabase
        .from("children")
        .select("id")
        .eq("pin_code", newPin)
        .single();

      if (error && error.code === 'PGRST116') { // No row found
        isPinUnique = true;
      } else if (error) {
        console.error("ChildContext: Error checking PIN uniqueness for regeneration:", error);
        toast.error("Failed to generate unique PIN.");
        return;
      } else if (existingChild) {
        newPin = generatePin();
      }
    }

    const { data, error } = await supabase
      .from("children")
      .update({ pin_code: newPin, updated_at: new Date().toISOString() }) // Update PIN and updated_at
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) {
      console.error("ChildContext: Error regenerating PIN:", error);
      toast.error("Failed to regenerate PIN: " + error.message);
    } else if (data) {
      setChildren((prevChildren) =>
        prevChildren.map((child) =>
          child.id === id ? (data as Child) : child
        )
      );
      toast.success(`New PIN for ${data.name}: ${data.pin_code}`);
    }
  };

  const selectChild = (id: string) => {
    setSelectedChildId(id);
  };

  return (
    <ChildContext.Provider value={{ children, selectedChildId, addChild, deleteChild, editChild, regenerateChildPin, selectChild, loadingChildren }}>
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