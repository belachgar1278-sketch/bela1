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

    // 1. Find or Create the Parent User
    console.log('authenticate-fixed-parent: Attempting to find or create parent user.');
    const { data: existingUser, error: getUserError } = await supabaseAdmin.auth.admin.getUserByEmail(FIXED_PARENT_EMAIL);

    if (getUserError && getUserError.message !== 'User not found') {
      console.error("authenticate-fixed-parent: Error getting user by email:", getUserError);
      return new Response(JSON.stringify({ error: 'Internal server error during user lookup: ' + getUserError.message }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    if (existingUser?.user) {
      parentUserId = existingUser.user.id;
      console.log("authenticate-fixed-parent: Found existing parent user with ID:", parentUserId);
      // Optionally, update user's password if it's not the fixed PIN (though createSession doesn't strictly need it)
      // For a fixed parent, we can ensure the password is set to the PIN for consistency if needed later.
      // const { error: updatePasswordError } = await supabaseAdmin.auth.admin.updateUserById(parentUserId, { password: FIXED_PARENT_PIN });
      // if (updatePasswordError) console.warn("authenticate-fixed-parent: Failed to update existing user's password:", updatePasswordError.message);
    } else {
      console.log("authenticate-fixed-parent: No existing parent user found. Creating a new one...");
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
    }

    if (!parentUserId) {
      console.error("authenticate-fixed-parent: Parent user ID is null after find/create.");
      return new Response(JSON.stringify({ error: 'Failed to determine parent user ID.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    // 2. Ensure the Profile has the correct parent_pin
    console.log("authenticate-fixed-parent: Ensuring profile has correct parent_pin for user ID:", parentUserId);
    const { data: currentProfile, error: fetchProfileError } = await supabaseAdmin
      .from('profiles')
      .select('parent_pin')
      .eq('id', parentUserId)
      .single();

    if (fetchProfileError && fetchProfileError.code !== 'PGRST116') { // PGRST116 means no row found
      console.error("authenticate-fixed-parent: Error fetching profile to check parent_pin:", fetchProfileError);
      return new Response(JSON.stringify({ error: 'Internal server error during profile check: ' + fetchProfileError.message }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    if (!currentProfile || currentProfile.parent_pin !== FIXED_PARENT_PIN) {
      console.log("authenticate-fixed-parent: Profile missing or parent_pin incorrect. Updating profile.");
      const { error: updatePinError } = await supabaseAdmin
        .from('profiles')
        .upsert(
          { id: parentUserId, parent_pin: FIXED_PARENT_PIN, first_name: "Parent", last_name: "User", updated_at: new Date().toISOString() },
          { onConflict: 'id' } // Use upsert to create if not exists, update if exists
        );

      if (updatePinError) {
        console.error("authenticate-fixed-parent: Error updating parent_pin into profile:", updatePinError);
        return new Response(JSON.stringify({ error: 'Failed to set parent PIN for user profile: ' + updatePinError.message }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        });
      }
      console.log("authenticate-fixed-parent: Profile updated with correct parent_pin.");
    } else {
      console.log("authenticate-fixed-parent: Profile already has correct parent_pin.");
    }

    // 3. Create a session for the identified/created parent user
    console.log("authenticate-fixed-parent: Attempting to create session for user ID:", parentUserId);
    const { data: sessionCreationData, error: sessionCreationError } = await supabaseAdmin.auth.admin.createSession({
      user_id: parentUserId,
    });

    if (sessionCreationError) {
      console.error("authenticate-fixed-parent: Error creating session:", sessionCreationError);
      return new Response(JSON.stringify({ error: 'Failed to create session: ' + sessionCreationError.message }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    if (!sessionCreationData?.session) {
      console.error("authenticate-fixed-parent: Session data is missing after creation.");
      return new Response(JSON.stringify({ error: 'Session data is missing after creation.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    console.log("authenticate-fixed-parent: Successfully created session for user ID:", sessionCreationData.user?.id);
    return new Response(JSON.stringify({
      access_token: sessionCreationData.session.access_token,
      refresh_token: sessionCreationData.session.refresh_token,
      user_id: sessionCreationData.user?.id,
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