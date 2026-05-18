import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://lysnghgatpfefjfwgkuu.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx5c25naGdhdHBmZWZqZndna3V1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQzNTAzNTAsImV4cCI6MjA4OTkyNjM1MH0.jT_nzxNnGTwwr-43ZJuLVz9UCrEHTID-7Z2pz2Yr25Y";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
