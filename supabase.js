import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://uovabzrimjcirqllyvqs.supabase.co";

// यहाँ अपना Supabase Publishable Key डालना है।
const SUPABASE_KEY = "sb_publishable_urHi9JhlTWOonkkoeX8s9A_L0B3uQWd";

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_KEY,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);
