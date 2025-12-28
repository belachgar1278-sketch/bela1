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

    // 1️⃣ هل المستخدم موجود؟
    const { data: existingUser } =
      await supabaseAdmin.auth.admin.getUserByEmail(
        FIXED_PARENT_EMAIL
      );

    if (existingUser?.user) {
      parentUserId = existingUser.user.id;
    } else {
      // 2️⃣ إنشاء المستخدم إن لم يوجد
      const { data: createdUser, error } =
        await supabaseAdmin.auth.admin.createUser({
          email: FIXED_PARENT_EMAIL,
          password: FIXED_PARENT_PIN,
          email_confirm: true,
        });

      if (error || !createdUser.user) {
        throw error;
      }

      parentUserId = createdUser.user.id;
    }

    // 3️⃣ فرض كلمة المرور (حل invalid_credentials)
    await supabaseAdmin.auth.admin.updateUserById(
      parentUserId,
      { password: FIXED_PARENT_PIN }
    );

    // 4️⃣ تحديث / إنشاء profile
    await supabaseAdmin.from("profiles").upsert({
      id: parentUserId,
      parent_pin: FIXED_PARENT_PIN,
      first_name: "Parent", // Ensure first_name is set
      last_name: "User",   // Ensure last_name is set
      // role: "parent", // 'role' column does not exist in your schema, removed.
    }, { onConflict: 'id' });

    // 🔐 Client auth لتسجيل الدخول
    const supabaseAuth = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { auth: { persistSession: false } }
    );

    // 5️⃣ تسجيل الدخول الحقيقي
    const { data: loginData, error: loginError } =
      await supabaseAuth.auth.signInWithPassword({
        email: FIXED_PARENT_EMAIL,
        password: FIXED_PARENT_PIN,
      });

    if (loginError || !loginData.session) {
      throw loginError;
    }

    // ✅ نجاح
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
    console.error("authenticate-fixed-parent error:", error);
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