export const SUPABASE_URL = "https://rubeafovywlrgxblfmlr.supabase.co";

export const SUPABASE_HEADERS = {
    apikey:
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ1YmVhZm92eXdscmd4YmxmbWxyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg2MjQ2ODMsImV4cCI6MjA3NDIwMDY4M30.AazzK3wmpprjV4zAylyX9wKG5tMASYBugPOGrehsCTQ",
    Authorization:
        "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ1YmVhZm92eXdscmd4YmxmbWxyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg2MjQ2ODMsImV4cCI6MjA3NDIwMDY4M30.AazzK3wmpprjV4zAylyX9wKG5tMASYBugPOGrehsCTQ",
    "Content-Type": "application/json",
};

import { createClient } from "@supabase/supabase-js";
export const supabase = createClient(
  "https://rubeafovywlrgxblfmlr.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ1YmVhZm92eXdscmd4YmxmbWxyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg2MjQ2ODMsImV4cCI6MjA3NDIwMDY4M30.AazzK3wmpprjV4zAylyX9wKG5tMASYBugPOGrehsCTQ"
);
