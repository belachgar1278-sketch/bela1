import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          persistSession: false,
        },
      }
    );

    // Generate random credentials using Deno's native crypto.randomUUID()
    const randomEmail = `parent_${crypto.randomUUID()}@dyad.sh`;
    const randomPassword = crypto.randomUUID();

    // Create user using admin client, bypassing email confirmation
    const { data: userCreationData, error: userCreationError } = await supabaseAdmin.auth.admin.createUser({
      email: randomEmail,
      password: randomPassword,
      email_confirm: true, // Mark email as confirmed
      user_metadata: {
        first_name: "Parent", // Default name, can be updated later
        last_name: "",
      }
    });

    if (userCreationError) {
      console.error("Error creating user with admin client:", userCreationError);
      return new Response(JSON.stringify({ error: userCreationError.message }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    // Now, sign in this user to get a session for the client
    const { data: signInData, error: signInError } = await supabaseAdmin.auth.signInWithPassword({
      email: randomEmail,
      password: randomPassword,
    });

    if (signInError) {
      console.error("Error signing in newly created user:", signInError);
      return new Response(JSON.stringify({ error: signInError.message }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    if (!signInData.session) {
      return new Response(JSON.stringify({ error: 'Failed to get session after user creation.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    return new Response(JSON.stringify({
      access_token: signInData.session.access_token,
      refresh_token: signInData.session.refresh_token,
      user_id: signInData.user?.id,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Request processing error in create-parent-account:', error);
    return new Response(JSON.stringify({ error: 'Internal server error.' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});