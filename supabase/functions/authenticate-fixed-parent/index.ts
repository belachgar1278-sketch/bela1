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
    const { pin_code } = await req.json();

    // Define the fixed parent PIN
    const FIXED_PARENT_PIN = '123456';
    const FIXED_PARENT_EMAIL = 'parent@dyad.sh'; // A fixed email for the parent account

    if (pin_code !== FIXED_PARENT_PIN) {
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
    const { data: profileData, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('id')
      .eq('parent_pin', FIXED_PARENT_PIN)
      .single();

    if (profileError && profileError.code !== 'PGRST116') { // PGRST116 means no row found
      console.error("Error querying profiles for fixed parent:", profileError);
      return new Response(JSON.stringify({ error: 'Internal server error during profile lookup.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    if (profileData) {
      parentUserId = profileData.id;
      console.log("Found existing fixed parent user with ID:", parentUserId);
    } else {
      // 2. If no profile found, create a new user and set their parent_pin
      console.log("No existing fixed parent profile found. Creating a new one...");
      const randomPassword = crypto.randomUUID(); // Generate a random password for the new user

      const { data: userCreationData, error: userCreationError } = await supabaseAdmin.auth.admin.createUser({
        email: FIXED_PARENT_EMAIL,
        password: randomPassword,
        email_confirm: true,
        user_metadata: {
          first_name: "Parent",
          last_name: "User",
        }
      });

      if (userCreationError) {
        console.error("Error creating new fixed parent user:", userCreationError);
        return new Response(JSON.stringify({ error: userCreationError.message }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        });
      }
      parentUserId = userCreationData.user?.id;

      // Insert the parent_pin into the newly created profile
      const { error: insertPinError } = await supabaseAdmin
        .from('profiles')
        .update({ parent_pin: FIXED_PARENT_PIN, first_name: "Parent", last_name: "User" }) // Update existing profile created by trigger
        .eq('id', parentUserId);

      if (insertPinError) {
        console.error("Error inserting parent_pin into profile:", insertPinError);
        // Attempt to delete the user if profile update failed to prevent orphaned users
        await supabaseAdmin.auth.admin.deleteUser(parentUserId);
        return new Response(JSON.stringify({ error: 'Failed to set parent PIN for new user.' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        });
      }
      console.log("New fixed parent user created and PIN set with ID:", parentUserId);
    }

    // 3. Generate a session for the identified/created parent user
    if (!parentUserId) {
      return new Response(JSON.stringify({ error: 'Could not determine parent user ID.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    // Generate a temporary token for the client to sign in
    const { data: tokenData, error: tokenError } = await supabaseAdmin.auth.admin.generateLink({
      type: 'token',
      uid: parentUserId,
    });

    if (tokenError) {
      console.error("Error generating sign-in token:", tokenError);
      return new Response(JSON.stringify({ error: tokenError.message }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    // Use the generated token to get a session
    const { data: sessionData, error: sessionError } = await supabaseAdmin.auth.signInWithIdToken({
      provider: 'token',
      token: tokenData.properties.token,
    });

    if (sessionError) {
      console.error("Error signing in with generated token:", sessionError);
      return new Response(JSON.stringify({ error: sessionError.message }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    if (!sessionData.session) {
      return new Response(JSON.stringify({ error: 'Failed to get session after token sign-in.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    return new Response(JSON.stringify({
      access_token: sessionData.session.access_token,
      refresh_token: sessionData.session.refresh_token,
      user_id: sessionData.user?.id,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Request processing error in authenticate-fixed-parent:', error);
    return new Response(JSON.stringify({ error: 'Internal server error.' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});