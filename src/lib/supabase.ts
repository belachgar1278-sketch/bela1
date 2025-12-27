"use client";

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://ctabjehiokddrlyqwmuz.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN0YWJqZWhpb2tkZHJlyqwmuzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY4NjA4ODIsImV4cCI6MjA4MjQzNjg4Mn0.pNoF3EnNKuDs3yH0naE9ywPaoz1-xPPpLa2C6bAmrvY";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);