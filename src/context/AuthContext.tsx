"use client";

import React, { createContext, useState, useContext, ReactNode } from "react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

interface Profile {
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
}

interface AuthContextType {
  user: any | null;
  profile: Profile | null;
  loading: boolean;
  signOut: () => Promise<void>;
  updateProfile: (firstName: string, lastName: string) => Promise<void>;
  updateAvatar: (file: File) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user] = useState<any | null>({ id: "mock-user" });
  const [profile] = useState<Profile | null>({
    first_name: "Demo",
    last_name: "Parent",
    avatar_url: null
  });
  const [loading] = useState(false);
  const navigate = useNavigate();

  const signOut = async () => {
    toast.info("Demo mode - account reset simulation complete.");
    navigate("/setup");
  };

  const updateProfile = async (firstName: string, lastName: string) => {
    toast.success("Profile updated successfully!");
  };

  const updateAvatar = async (file: File) => {
    toast.success("Avatar updated successfully!");
    return true;
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading: false, signOut, updateProfile, updateAvatar }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};