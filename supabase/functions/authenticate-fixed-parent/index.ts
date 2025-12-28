import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const pin_code = body?.pin_code;

    // ====== CONFIG ======
    const FIXED_PARENT_PIN = "123456";
    const FIXED_PARENT_EMAIL = "parent@dyad.sh";
    // ====================

    if (!pin_code || pin_code !== FIXED_PARENT_PIN) {
      console.log("authenticate-fixed-parent: Invalid PIN provided.");
      return new Response(
        JSON.stringify({ error: "Invalid PIN" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // 🔑 Admin client
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } }
    );

    let parentUserId: string;
    let existingUserFound = false;

    // 1️⃣ Check if user exists using listUsers
    console.log("authenticate-fixed-parent: Checking for existing user using listUsers for email:", FIXED_PARENT_EMAIL);
    const { data: { users }, error: listUsersError } =
      await supabaseAdmin.auth.admin.listUsers();

    if (listUsersError) {
      console.error("authenticate-fixed-parent: Error listing users:", listUsersError);
      throw new Error(`Error listing users: ${listUsersError.message}`);
    }

    const foundUser = users.find(user => user.email === FIXED_PARENT_EMAIL);

    if (foundUser) {
      parentUserId = foundUser.id;
      existingUserFound = true;
      console.log("authenticate-fixed-parent: Existing user found with ID:", parentUserId);
    } else {
      // 2️⃣ Create user if not exists
      console.log("authenticate-fixed-parent: User not found, creating new user.");
      const { data: createdUser, error: createUserError } =
        await supabaseAdmin.auth.admin.createUser({
          email: FIXED_PARENT_EMAIL,
          password: FIXED_PARENT_PIN,
          email_confirm: true,
        });

      if (createUserError || !createdUser.user) {
        console.error("authenticate-fixed-parent: Error creating user:", createUserError);
        throw new Error(`Error creating user: ${createUserError?.message || "Unknown error"}`);
      }

      parentUserId = createdUser.user.id;
      console.log("authenticate-fixed-parent: New user created with ID:", parentUserId);
    }

    // 3️⃣ Force password update (to resolve potential invalid_credentials issues)
    console.log("authenticate-fixed-parent: Updating user password for ID:", parentUserId);
    const { error: updatePasswordError } = await supabaseAdmin.auth.admin.updateUserById(
      parentUserId,
      { password: FIXED_PARENT_PIN }
    );
    if (updatePasswordError) {
      console.error("authenticate-fixed-parent: Error updating user password:", updatePasswordError);
      throw new Error(`Error updating user password: ${updatePasswordError.message}`);
    }
    console.log("authenticate-fixed-parent: User password updated.");

    // 4️⃣ Upsert profile
    console.log("authenticate-fixed-parent: Upserting profile for user ID:", parentUserId);
    const { error: upsertProfileError } = await supabaseAdmin.from("profiles").upsert({
      id: parentUserId,
      parent_pin: FIXED_PARENT_PIN,
      first_name: "Parent",
      last_name: "User",
    }, { onConflict: 'id' });

    if (upsertProfileError) {
      console.error("authenticate-fixed-parent: Error upserting profile:", upsertProfileError);
      throw new Error(`Error upserting profile: ${upsertProfileError.message}`);
    }
    console.log("authenticate-fixed-parent: Profile upserted successfully.");

    // 🔐 Client auth for actual sign-in
    const supabaseAuth = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { auth: { persistSession: false } }
    );

    // 5️⃣ Actual sign-in
    console.log("authenticate-fixed-parent: Attempting signInWithPassword for user:", FIXED_PARENT_EMAIL);
    const { data: loginData, error: loginError } =
      await supabaseAuth.auth.signInWithPassword({
        email: FIXED_PARENT_EMAIL,
        password: FIXED_PARENT_PIN,
      });

    if (loginError || !loginData.session) {
      console.error("authenticate-fixed-parent: Error during signInWithPassword:", loginError);
      throw new Error(`Error during sign-in: ${loginError?.message || "No session returned"}`);
    }
    console.log("authenticate-fixed-parent: signInWithPassword successful.");

    // ✅ Success
    return new Response(
      JSON.stringify({
        access_token: loginData.session.access_token,
        refresh_token: loginData.session.refresh_token,
        user_id: loginData.user?.id,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("authenticate-fixed-parent: Caught error:", error.message);
    return new Response(
      JSON.stringify({
        error: error?.message || "Internal Server Error",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});