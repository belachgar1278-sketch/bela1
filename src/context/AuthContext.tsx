"use client";

import React, { createContext, useState, useContext, useEffect, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

interface Profile {
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null; // Added avatar_url to the profile interface
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, firstName?: string, lastName?: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (firstName: string, lastName: string) => Promise<void>;
  updateAvatar: (file: File) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<boolean>; // Added updatePassword function
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchProfile = async (userId: string) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("first_name, last_name, avatar_url") // Select avatar_url
      .eq("id", userId)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 means no rows found, which is fine for new users
      console.error("Error fetching profile:", error);
      toast.error("Failed to load user profile.");
      setProfile(null);
    } else if (data) {
      setProfile(data);
    } else {
      setProfile(null);
    }
  };

  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setUser(session?.user || null);
        setLoading(false);

        if (session?.user) {
          await fetchProfile(session.user.id);
          if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
            navigate("/");
          }
        } else if (event === "SIGNED_OUT") {
          setProfile(null);
          navigate("/login");
        }
      }
    );

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setUser(session?.user || null);
      setLoading(false);
      if (session?.user) {
        await fetchProfile(session.user.id);
      } else {
        navigate("/login");
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [navigate]);

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Logged in successfully!");
    }
  };

  const signUp = async (email: string, password: string, firstName?: string, lastName?: string) => {
    setLoading(true);
    console.log("Attempting sign up for:", email);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName,
          last_name: lastName,
        },
      },
    });
    setLoading(false);
    if (error) {
      console.error("Sign up error:", error);
      toast.error(error.message);
    } else {
      console.log("Sign up successful, data:", data);
      toast.success("Registration successful! Please check your email to confirm your account.");
      console.log("Navigating to /login after successful sign up.");
      navigate("/login");
    }
  };

  const signOut = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signOut();
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.info("Logged out.");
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
      await fetchProfile(user.id); // Re-fetch profile to update context
      toast.success("Profile updated successfully!");
    }
  };

  const updateAvatar = async (file: File) => {
    if (!user) {
      toast.error("You must be logged in to update your avatar.");
      return;
    }
    setLoading(true);
    const fileExt = file.name.split(".").pop();
    const fileName = `${user.id}-${Math.random()}.${fileExt}`;
    const filePath = `${user.id}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars") // Assuming a bucket named 'avatars' exists
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      toast.error("Failed to upload avatar: " + uploadError.message);
      setLoading(false);
      return false; // Indicate failure
    }

    const { data: publicUrlData } = supabase.storage
      .from("avatars")
      .getPublicUrl(filePath);

    if (!publicUrlData || !publicUrlData.publicUrl) {
      toast.error("Failed to get public URL for avatar.");
      setLoading(false);
      return false; // Indicate failure
    }

    const { error: updateProfileError } = await supabase
      .from("profiles")
      .update({ avatar_url: publicUrlData.publicUrl, updated_at: new Date().toISOString() })
      .eq("id", user.id);

    setLoading(false);
    if (updateProfileError) {
      toast.error("Failed to update profile with new avatar URL: " + updateProfileError.message);
      return false; // Indicate failure
    } else {
      await fetchProfile(user.id); // Re-fetch profile to update context
      toast.success("Avatar updated successfully!");
      return true; // Indicate success
    }
  };

  const updatePassword = async (newPassword: string): Promise<boolean> => {
    if (!user) {
      toast.error("You must be logged in to change your password.");
      return false;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setLoading(false);
    if (error) {
      toast.error("Failed to update password: " + error.message);
      return false;
    } else {
      // Supabase automatically signs out the user after password change for security.
      // We should handle this by redirecting to login.
      toast.info("Password updated. Please log in with your new password.");
      await signOut(); // Explicitly sign out to ensure clean state
      return true;
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signIn, signUp, signOut, updateProfile, updateAvatar, updatePassword }}>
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