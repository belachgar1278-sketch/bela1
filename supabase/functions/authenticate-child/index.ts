import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight request
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { pin_code } = await req.json();

    if (!pin_code || typeof pin_code !== 'string' || pin_code.length !== 4) {
      return new Response(JSON.stringify({ error: 'Invalid PIN code format.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        auth: {
          persistSession: false,
        },
      }
    );

    // Query the 'children' table for a matching PIN code
    const { data: child, error } = await supabaseClient
      .from('children')
      .select('id, user_id, name')
      .eq('pin_code', pin_code)
      .single();

    if (error && error.code === 'PGRST116') { // No row found
      return new Response(JSON.stringify({ error: 'Invalid PIN code.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 401,
      });
    } else if (error) {
      console.error('Error authenticating child:', error);
      return new Response(JSON.stringify({ error: 'Internal server error.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    // If a child is found, return their ID and the parent's user_id
    return new Response(JSON.stringify({
      child_id: child.id,
      parent_user_id: child.user_id,
      child_name: child.name,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Request processing error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error.' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});