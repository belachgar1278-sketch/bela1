"use client";

import React, { createContext, useState, useContext, ReactNode, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Session, User } from "@supabase/supabase-js";

interface Profile {
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
  parent_pin?: string | null; // Add parent_pin to profile interface
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signOut: () => Promise<void>;
  updateProfile: (firstName: string, lastName: string) => Promise<void>;
  updateAvatar: (file: File) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchProfile = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('first_name, last_name, avatar_url, parent_pin') // Select parent_pin
      .eq('id', userId)
      .single();

    if (error) {
      console.error("AuthContext: Error fetching profile:", error);
      setProfile(null);
    } else if (data) {
      setProfile(data);
    }
  }, []);

  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, currentSession) => {
        console.log("AuthContext: Auth state change event:", event, "Session:", currentSession);
        setSession(currentSession);
        setUser(currentSession?.user || null);
        setLoading(false); // This should eventually set loading to false
        console.log("AuthContext: setLoading(false) from onAuthStateChange. User ID:", currentSession?.user?.id);

        if (currentSession?.user) {
          await fetchProfile(currentSession.user.id);
        } else {
          setProfile(null);
          if (event === 'SIGNED_OUT') {
            navigate("/login"); // Redirect to /login on sign out
          }
        }
      }
    );

    // Check initial session
    supabase.auth.getSession()
      .then(({ data: { session: initialSession } }) => {
        setSession(initialSession);
        setUser(initialSession?.user || null);
        setLoading(false); // This should also set loading to false
        console.log("AuthContext: setLoading(false) from initial getSession. User ID:", initialSession?.user?.id);
        if (initialSession?.user) {
          fetchProfile(initialSession.user.id);
        } else {
          navigate("/login"); // Redirect to /login if no initial session
        }
      })
      .catch((error) => {
        console.error("AuthContext: Error getting initial session:", error);
        toast.error("Failed to connect to authentication service. Please check your network connection.");
        setLoading(false); // Ensure loading state is cleared even on error
        navigate("/login"); // Redirect to login on connection error
      });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [fetchProfile, navigate]);

  const signOut = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signOut();
    setLoading(false);
    if (error) {
      toast.error("Failed to sign out: " + error.message);
    } else {
      toast.info("Signed out successfully.");
      navigate("/login"); // Redirect to /login on sign out
    }
  };

  const updateProfile = async (firstName: string, lastName: string) => {
    if (!user) {
      toast.error("You must be logged in to update your profile.");
      return;
    }
    setLoading(true);
    const { error } = await supabase
      .from('profiles')
      .update({ first_name: firstName, last_name: lastName, updated_at: new Date().toISOString() })
      .eq('id', user.id);
    setLoading(false);

    if (error) {
      toast.error("Failed to update profile: " + error.message);
    } else {
      setProfile(prev => ({ ...prev, first_name: firstName, last_name: lastName }));
      toast.success("Profile updated successfully!");
    }
  };

  const updateAvatar = async (file: File): Promise<boolean> => {
    if (!user) {
      toast.error("You must be logged in to update your avatar.");
      return false;
    }
    setLoading(true);
    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}-${Math.random()}.${fileExt}`;
    const filePath = `avatars/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true,
      });

    if (uploadError) {
      setLoading(false);
      toast.error("Failed to upload avatar: " + uploadError.message);
      return false;
    }

    const { data: publicUrlData } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);

    if (!publicUrlData?.publicUrl) {
      setLoading(false);
      toast.error("Failed to get public URL for avatar.");
      return false;
    }

    const { error: updateProfileError } = await supabase
      .from('profiles')
      .update({ avatar_url: publicUrlData.publicUrl, updated_at: new Date().toISOString() })
      .eq('id', user.id);
    setLoading(false);

    if (updateProfileError) {
      toast.error("Failed to update avatar URL in profile: " + updateProfileError.message);
      return false;
    }

    setProfile(prev => ({ ...prev, avatar_url: publicUrlData.publicUrl }));
    toast.success("Avatar updated successfully!");
    return true;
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