"use client";

import React, { createContext, useState, useContext, useEffect, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

interface Profile {
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signOut: () => Promise<void>;
  updateProfile: (firstName: string, lastName: string) => Promise<void>;
  updateAvatar: (file: File) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchProfile = async (userId: string) => {
    console.log("AuthContext: Attempting to fetch profile for user:", userId);
    const { data, error } = await supabase
      .from("profiles")
      .select("first_name, last_name, avatar_url")
      .eq("id", userId)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error("AuthContext: Error fetching profile:", error);
      toast.error("Failed to load user profile.");
      setProfile(null);
    } else if (data) {
      console.log("AuthContext: Profile fetched successfully:", data);
      setProfile(data);
    } else {
      console.log("AuthContext: No profile found for user (PGRST116 or null data).");
      setProfile(null);
    }
  };

  useEffect(() => {
    console.log("AuthContext: useEffect for auth state change listener initialized.");
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log("AuthContext: Auth state change event:", event, "Session:", session);
        setUser(session?.user || null);
        setLoading(false);
        console.log("AuthContext: authLoading set to false after onAuthStateChange. User:", session?.user?.id); // Added log

        if (session?.user) {
          console.log("AuthContext: User SIGNED_IN or INITIAL_SESSION with user. Fetching profile...");
          await fetchProfile(session.user.id);
          // If user is signed in and on the setup page, redirect to home
          if (window.location.pathname === "/setup") {
            console.log("AuthContext: User signed in, redirecting from /setup to /");
            navigate("/");
          }
        } else if (event === "SIGNED_OUT") {
          console.log("AuthContext: User SIGNED_OUT. Clearing profile and redirecting to setup.");
          setProfile(null);
          localStorage.removeItem("dyad_parent_user_id"); // Clear local storage on sign out
          navigate("/setup"); // Redirect to setup if signed out
        }
      }
    );

    console.log("AuthContext: Checking initial session...");
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      console.log("AuthContext: Initial session check result:", session);
      setUser(session?.user || null);
      setLoading(false);
      console.log("AuthContext: authLoading set to false after getSession. User:", session?.user?.id); // Added log
      if (session?.user) {
        console.log("AuthContext: Initial session found. Fetching profile...");
        await fetchProfile(session.user.id);
        // If initial session found and on the setup page, redirect to home
        if (window.location.pathname === "/setup") {
          console.log("AuthContext: Initial session found, redirecting from /setup to /");
          navigate("/");
        }
      } else {
        console.log("AuthContext: No initial session found. Redirecting to setup if not already there.");
        if (window.location.pathname !== "/setup") {
          navigate("/setup");
        }
      }
    });

    return () => {
      console.log("AuthContext: Auth state change listener unsubscribed.");
      authListener.subscription.unsubscribe();
    };
  }, [navigate]);

  const signOut = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signOut();
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.info("Parent account reset. Please set up again.");
      // Redirection to /setup is handled by onAuthStateChange
    }
  };

  const updateProfile = async (firstName: string, lastName: string) => {
    if (!user) {
      toast.error("You must be logged in to update your profile.");
      return;
    }
    setLoading(true);
    const { error } = await supabase
      .from("profiles")
      .update({ first_name: firstName, last_name: lastName, updated_at: new Date().toISOString() })
      .eq("id", user.id);
    setLoading(false);
    if (error) {
      toast.error("Failed to update profile: " + error.message);
    } else {
      await fetchProfile(user.id);
      toast.success("Profile updated successfully!");
    }
  };

  const updateAvatar = async (file: File) => {
    if (!user) {
      toast.error("You must be logged in to update your avatar.");
      return false;
    }
    setLoading(true);
    const fileExt = file.name.split(".").pop();
    const fileName = `${user.id}-${Math.random()}.${fileExt}`;
    const filePath = `${user.id}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      toast.error("Failed to upload avatar: " + uploadError.message);
      setLoading(false);
      return false;
    }

    const { data: publicUrlData } = supabase.storage
      .from("avatars")
      .getPublicUrl(filePath);

    if (!publicUrlData || !publicUrlData.publicUrl) {
      toast.error("Failed to get public URL for avatar.");
      setLoading(false);
      return false;
    }

    const { error: updateProfileError } = await supabase
      .from("profiles")
      .update({ avatar_url: publicUrlData.publicUrl, updated_at: new Date().toISOString() })
      .eq("id", user.id);

    setLoading(false);
    if (updateProfileError) {
      toast.error("Failed to update profile with new avatar URL: " + updateProfileError.message);
      return false;
    } else {
      await fetchProfile(user.id);
      toast.success("Avatar updated successfully!");
      return true;
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signOut, updateProfile, updateAvatar }}>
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