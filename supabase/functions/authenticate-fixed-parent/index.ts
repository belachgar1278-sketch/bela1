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
    const { pin_code } = await req.json();

    // ===== CONFIG =====
    const FIXED_PARENT_PIN = "123456";
    const FIXED_PARENT_EMAIL = "parent@dyad.sh";
    // ==================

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

    let parentUserId: string | null = null;

    // 1️⃣ البحث عن المستخدم عبر listUsers
    const { data: usersData, error: usersError } =
      await supabaseAdmin.auth.admin.listUsers({
        perPage: 1000,
      });

    if (usersError) {
      throw usersError;
    }

    const existingUser = usersData.users.find(
      (u) => u.email === FIXED_PARENT_EMAIL
    );

    if (existingUser) {
      parentUserId = existingUser.id;
    } else {
      // 2️⃣ إنشاء المستخدم إن لم يوجد
      const { data: createdUser, error: createError } =
        await supabaseAdmin.auth.admin.createUser({
          email: FIXED_PARENT_EMAIL,
          password: FIXED_PARENT_PIN,
          email_confirm: true,
        });

      if (createError || !createdUser.user) {
        throw createError;
      }

      parentUserId = createdUser.user.id;
    }

    if (!parentUserId) {
      throw new Error("Failed to resolve parent user ID");
    }

    // 3️⃣ فرض كلمة المرور (حل invalid_credentials)
    await supabaseAdmin.auth.admin.updateUserById(parentUserId, {
      password: FIXED_PARENT_PIN,
    });

    // 4️⃣ upsert profile
    await supabaseAdmin.from("profiles").upsert({
      id: parentUserId,
      parent_pin: FIXED_PARENT_PIN,
      first_name: "Parent",
      last_name: "User",
      // تم إزالة 'role: "parent"' لأنه غير موجود في مخطط جدول 'profiles'
    }, { onConflict: 'id' });

    // 🔐 Client auth
    const supabaseAuth = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { auth: { persistSession: false } }
    );

    // 5️⃣ تسجيل الدخول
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
    console.error("authenticate-fixed-parent: Caught error:", error);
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