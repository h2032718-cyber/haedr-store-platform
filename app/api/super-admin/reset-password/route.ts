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
    const { store_id, new_password } = body || {};

    if (!store_id || !new_password) {
      return NextResponse.json({ error: "معرّف المتجر وكلمة المرور الجديدة مطلوبان" }, { status: 400 });
    }
    if (String(new_password).length < 8) {
      return NextResponse.json({ error: "كلمة المرور يجب أن تكون 8 أحرف على الأقل" }, { status: 400 });
    }

    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ error: "SUPABASE_SERVICE_ROLE_KEY غير مضبوط" }, { status: 500 });
    }

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const { data: storeRow, error: fetchError } = await supabaseAdmin
      .from("stores")
      .select("id, slug, name, owner_email, owner_user_id, owner_whatsapp")
      .eq("id", store_id)
      .maybeSingle();

    if (fetchError || !storeRow) {
      return NextResponse.json({ error: "المتجر غير موجود" }, { status: 404 });
    }

    if (!storeRow.owner_user_id) {
      return NextResponse.json({ error: "لا يوجد حساب مرتبط بهذا المتجر — أنشئ المتجر من لوحة Super Admin أولاً" }, { status: 400 });
    }

    const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
      storeRow.owner_user_id,
      { password: String(new_password) }
    );

    if (updateError) {
      return NextResponse.json({ error: "فشل تعيين كلمة المرور: " + updateError.message }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      slug: storeRow.slug,
      name: storeRow.name,
      owner_email: storeRow.owner_email,
      owner_whatsapp: storeRow.owner_whatsapp || "",
      password: String(new_password),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "خطأ غير متوقع" }, { status: 500 });
  }
}
