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

    // Define the fixed parent PIN and email
    const FIXED_PARENT_PIN = '123456';
    const FIXED_PARENT_EMAIL = 'parent@dyad.sh';

    if (pin_code !== FIXED_PARENT_PIN) {
      console.error('authenticate-fixed-parent: Invalid PIN code provided.');
      return new Response(JSON.stringify({ error: 'Invalid PIN code.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 401,
      });
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          persistSession: false,
        },
      }
    );

    let parentUserId: string | undefined;

    // 1. Try to find an existing parent profile with the fixed PIN
    console.log('authenticate-fixed-parent: Attempting to find existing parent profile.');
    const { data: profileData, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('id')
      .eq('parent_pin', FIXED_PARENT_PIN)
      .single();

    if (profileError && profileError.code !== 'PGRST116') { // PGRST116 means no row found
      console.error("authenticate-fixed-parent: Error querying profiles for fixed parent:", profileError);
      return new Response(JSON.stringify({ error: 'Internal server error during profile lookup: ' + profileError.message }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    if (profileData) {
      parentUserId = profileData.id;
      console.log("authenticate-fixed-parent: Found existing fixed parent user with ID:", parentUserId);
    } else {
      // 2. If no profile found, create a new user
      console.log("authenticate-fixed-parent: No existing fixed parent profile found. Creating a new one...");
      const { data: userCreationData, error: userCreationError } = await supabaseAdmin.auth.admin.createUser({
        email: FIXED_PARENT_EMAIL,
        password: FIXED_PARENT_PIN, // Set the fixed PIN as password
        email_confirm: true,
        user_metadata: {
          first_name: "Parent",
          last_name: "User",
        }
      });

      if (userCreationError) {
        console.error("authenticate-fixed-parent: Error creating new fixed parent user:", userCreationError);
        return new Response(JSON.stringify({ error: 'Failed to create new parent user: ' + userCreationError.message }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        });
      }
      parentUserId = userCreationData.user?.id;
      console.log("authenticate-fixed-parent: New user created with ID:", parentUserId);

      if (!parentUserId) {
        console.error("authenticate-fixed-parent: User ID is null after creation.");
        return new Response(JSON.stringify({ error: 'Failed to retrieve user ID after creation.' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        });
      }

      // Update the profile with parent_pin (handle_new_user trigger should have created the profile)
      console.log("authenticate-fixed-parent: Attempting to update profile with parent_pin for user ID:", parentUserId);
      const { error: updatePinError } = await supabaseAdmin
        .from('profiles')
        .update({ parent_pin: FIXED_PARENT_PIN, first_name: "Parent", last_name: "User" })
        .eq('id', parentUserId);

      if (updatePinError) {
        console.error("authenticate-fixed-parent: Error updating parent_pin into profile:", updatePinError);
        await supabaseAdmin.auth.admin.deleteUser(parentUserId); // Clean up if profile update fails
        return new Response(JSON.stringify({ error: 'Failed to set parent PIN for new user: ' + updatePinError.message }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        });
      }
      console.log("authenticate-fixed-parent: New fixed parent user created and PIN set with ID:", parentUserId);
    }

    // 3. Create a new, non-admin Supabase client to perform the login
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '', // Use anon key for regular client
      {
        auth: {
          persistSession: false,
        },
      }
    );

    // 4. Use this new client to sign in with password
    console.log("authenticate-fixed-parent: Attempting to sign in with password for email:", FIXED_PARENT_EMAIL);
    const { data: sessionData, error: signInError } = await supabaseClient.auth.signInWithPassword({
      email: FIXED_PARENT_EMAIL,
      password: FIXED_PARENT_PIN,
    });

    if (signInError) {
      console.error("authenticate-fixed-parent: Error signing in with password:", signInError);
      return new Response(JSON.stringify({ error: 'Failed to sign in with password: ' + signInError.message }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    if (!sessionData.session) {
      console.error("authenticate-fixed-parent: Failed to get session after password sign-in.");
      return new Response(JSON.stringify({ error: 'Failed to get session after password sign-in.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    console.log("authenticate-fixed-parent: Successfully generated session for user ID:", sessionData.user?.id);
    return new Response(JSON.stringify({
      access_token: sessionData.session.access_token,
      refresh_token: sessionData.session.refresh_token,
      user_id: sessionData.user?.id,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error: any) {
    console.error('authenticate-fixed-parent: Request processing error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error: ' + error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});