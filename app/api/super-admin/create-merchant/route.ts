import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const supabaseAuth = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options)
              );
            } catch {}
          },
        },
      }
    );

    const { data: { user } } = await supabaseAuth.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "غير مصرّح" }, { status: 401 });
    }

    const { data: isAdmin } = await supabaseAuth.rpc("is_super_admin");
    if (!isAdmin) {
      return NextResponse.json({ error: "غير مصرّح — صلاحية Super Admin مطلوبة" }, { status: 403 });
    }

    const body = await request.json();
    const {
      name,
      slug,
      owner_email,
      password,
      owner_whatsapp,
      description,
      facebook_url,
      telegram_url,
      whatsapp_channel_url,
      logo_url,
      primary_color,
      secondary_color,
      background_color,
      subscription_days = 30,
    } = body || {};

    if (!name || !slug || !owner_email || !password) {
      return NextResponse.json({ error: "الحقول الأساسية مطلوبة (اسم، slug، بريد، كلمة مرور)" }, { status: 400 });
    }
    if (String(password).length < 8) {
      return NextResponse.json({ error: "كلمة المرور يجب أن تكون 8 أحرف على الأقل" }, { status: 400 });
    }

    const cleanSlug = String(slug).trim().toLowerCase().replace(/\s+/g, "-");
    if (!/^[a-z0-9-]+$/.test(cleanSlug)) {
      return NextResponse.json({ error: "الـ slug يجب أن يحتوي أحرفاً لاتينية صغيرة وأرقام وشرطات فقط" }, { status: 400 });
    }

    const emailClean = String(owner_email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailClean)) {
      return NextResponse.json({ error: "البريد الإلكتروني غير صالح" }, { status: 400 });
    }

    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ error: "SUPABASE_SERVICE_ROLE_KEY غير مضبوط في البيئة" }, { status: 500 });
    }

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const { data: existing } = await supabaseAdmin
      .from("stores")
      .select("id")
      .eq("slug", cleanSlug)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({ error: "هذا الـ slug مستخدم بالفعل — اختر اسماً آخر" }, { status: 400 });
    }

    const { data: userData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: emailClean,
      password,
      email_confirm: true,
    });

    if (authError || !userData?.user) {
      const msg = authError?.message || "فشل إنشاء الحساب";
      const friendly = /already|registered|exists/i.test(msg) ? "البريد الإلكتروني مسجل مسبقاً" : msg;
      return NextResponse.json({ error: friendly }, { status: 400 });
    }

    const newUserId = userData.user.id;

    const days = Math.max(1, parseInt(String(subscription_days), 10) || 30);
    const start = new Date();
    const end = new Date(start.getTime() + days * 86400000);

    const { data: storeRow, error: storeError } = await supabaseAdmin
      .from("stores")
      .insert({
        name,
        slug: cleanSlug,
        owner_email: emailClean,
        owner_user_id: newUserId,
        owner_whatsapp: owner_whatsapp || null,
        description: description || null,
        facebook_url: facebook_url || null,
        telegram_url: telegram_url || null,
        whatsapp_channel_url: whatsapp_channel_url || null,
        logo_url: logo_url || null,
        primary_color,
        secondary_color,
        background_color,
        subscription_status: "active",
        subscription_start: start.toISOString(),
        subscription_end: end.toISOString(),
      })
      .select()
      .single();

    if (storeError || !storeRow) {
      await supabaseAdmin.auth.admin.deleteUser(newUserId);
      return NextResponse.json({ error: "فشل إنشاء المتجر: " + (storeError?.message || "") }, { status: 400 });
    }

    const { error: roleError } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: newUserId, role: "merchant" });

    if (roleError && roleError.code !== "23505") {
      await supabaseAdmin.from("stores").delete().eq("id", storeRow.id);
      await supabaseAdmin.auth.admin.deleteUser(newUserId);
      return NextResponse.json({ error: "فشل تعيين الدور: " + roleError.message }, { status: 400 });
    }

    try {
      await supabaseAdmin.from("subscription_history").insert({
        store_id: storeRow.id,
        action: "activate",
        days_added: days,
        previous_end: null,
        new_end: end.toISOString(),
        note: "إنشاء متجر جديد وتسليمه للتاجر",
        performed_by: user.id,
      });
    } catch {}

    return NextResponse.json({
      success: true,
      store_id: storeRow.id,
      slug: cleanSlug,
      owner_email: emailClean,
      owner_whatsapp: owner_whatsapp || "",
      password,
      subscription_end: end.toISOString(),
      subscription_days: days,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "خطأ غير متوقع" }, { status: 500 });
  }
}
