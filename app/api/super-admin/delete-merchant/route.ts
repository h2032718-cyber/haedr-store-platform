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
    const { store_id } = body || {};
    if (!store_id) {
      return NextResponse.json({ error: "معرّف المتجر مطلوب" }, { status: 400 });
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
      .select("id, slug, owner_user_id")
      .eq("id", store_id)
      .maybeSingle();

    if (fetchError || !storeRow) {
      return NextResponse.json({ error: "المتجر غير موجود" }, { status: 404 });
    }

    // حذف الجداول المرتبطة بالترتيب الآمن
    const dependentTables = [
      "orders",
      "store_order_counters",
      "wishlists",
      "visits",
      "products",
      "categories",
      "faqs",
      "subscription_history",
      "conversations",
    ];

    for (const table of dependentTables) {
      try {
        await supabaseAdmin.from(table).delete().eq("store_id", storeRow.id);
      } catch {}
    }

    // حذف سجل المتجر
    const { error: deleteStoreError } = await supabaseAdmin
      .from("stores")
      .delete()
      .eq("id", storeRow.id);

    if (deleteStoreError) {
      return NextResponse.json({ error: "فشل حذف المتجر: " + deleteStoreError.message }, { status: 400 });
    }

    // حذف دور التاجر وحساب Auth إن وُجد
    if (storeRow.owner_user_id) {
      try {
        await supabaseAdmin.from("user_roles").delete().eq("user_id", storeRow.owner_user_id);
      } catch {}
      try {
        await supabaseAdmin.auth.admin.deleteUser(storeRow.owner_user_id);
      } catch {}
    }

    return NextResponse.json({
      success: true,
      deleted_slug: storeRow.slug,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "خطأ غير متوقع" }, { status: 500 });
  }
}
