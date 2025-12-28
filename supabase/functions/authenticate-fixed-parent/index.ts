import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*', // Corrected header name
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight request
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { pin_code } = await req.json();

    // Define the fixed parent PIN
    const FIXED_PARENT_PIN = '123456';
    const FIXED_PARENT_EMAIL = 'parent@dyad.sh'; // A fixed email for the parent account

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
      // 2. If no profile found, create a new user and set their parent_pin
      console.log("authenticate-fixed-parent: No existing fixed parent profile found. Creating a new one...");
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

      // Insert the parent_pin into the newly created profile
      console.log("authenticate-fixed-parent: Attempting to update profile with parent_pin for user ID:", parentUserId);
      const { error: updatePinError } = await supabaseAdmin
        .from('profiles')
        .update({ parent_pin: FIXED_PARENT_PIN, first_name: "Parent", last_name: "User" }) // Update existing profile created by trigger
        .eq('id', parentUserId);

      if (updatePinError) {
        console.error("authenticate-fixed-parent: Error updating parent_pin into profile:", updatePinError);
        // Attempt to delete the user if profile update failed to prevent orphaned users
        await supabaseAdmin.auth.admin.deleteUser(parentUserId);
        return new Response(JSON.stringify({ error: 'Failed to set parent PIN for new user: ' + updatePinError.message }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        });
      }
      console.log("authenticate-fixed-parent: New fixed parent user created and PIN set with ID:", parentUserId);
    }

    // 3. Generate a session for the identified/created parent user
    if (!parentUserId) {
      console.error("authenticate-fixed-parent: Parent user ID is null before session generation.");
      return new Response(JSON.stringify({ error: 'Could not determine parent user ID for session generation.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    console.log("authenticate-fixed-parent: Attempting to generate sign-in link for user ID:", parentUserId);
    const { data: tokenData, error: tokenError } = await supabaseAdmin.auth.admin.generateLink({
      type: 'token',
      uid: parentUserId,
      email: FIXED_PARENT_EMAIL, // This line is crucial and was the source of the error
    });

    if (tokenError) {
      console.error("authenticate-fixed-parent: Error generating sign-in token:", tokenError);
      return new Response(JSON.stringify({ error: 'Failed to generate sign-in token: ' + tokenError.message }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    if (!tokenData?.properties?.token) {
      console.error("authenticate-fixed-parent: Generated token is missing.");
      return new Response(JSON.stringify({ error: 'Generated token is missing.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    console.log("authenticate-fixed-parent: Attempting to sign in with generated token.");
    const { data: sessionData, error: sessionError } = await supabaseAdmin.auth.signInWithIdToken({
      provider: 'token',
      token: tokenData.properties.token,
    });

    if (sessionError) {
      console.error("authenticate-fixed-parent: Error signing in with generated token:", sessionError);
      return new Response(JSON.stringify({ error: 'Failed to sign in with generated token: ' + sessionError.message }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    if (!sessionData.session) {
      console.error("authenticate-fixed-parent: Failed to get session after token sign-in.");
      return new Response(JSON.stringify({ error: 'Failed to get session after token sign-in.' }), {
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