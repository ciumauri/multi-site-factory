import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  import.meta.env.PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
const supabaseAnonKey =
  import.meta.env.PUBLIC_SUPABASE_ANON_KEY || "placeholder-key";

// Em desenvolvimento, não falhar se as variáveis não estiverem configuradas
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types para o nosso banco
export interface Lead {
  id?: string;
  email: string;
  source_post?: string;
  interest_area: string;
  site_id?: string;
  created_at?: string;
}

export interface AffiliateClick {
  id?: string;
  tool_name: string;
  click_count: number;
  last_click: string;
}
