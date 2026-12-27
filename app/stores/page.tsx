import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Store, ShoppingBag } from "lucide-react";
import { supabaseServer as supabase } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "دليل المتاجر | HAEDR Store Platform",
  description: "تصفح جميع المتاجر الإلكترونية المتاحة على منصة HAEDR",
};

export default async function StoresDirectory() {
  const { data: stores } = await supabase
    .from("stores")
    .select(
      "id, slug, name, description, logo_url, owner_whatsapp, primary_color, secondary_color, background_color, facebook_url, telegram_url, whatsapp_channel_url, total_visitors, created_at"
    )
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 p-6 md:p-8 font-sans" dir="rtl">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-10 border-b border-zinc-800 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-sky-400/10 border border-sky-400/20 flex items-center justify-center text-sky-400">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight">دليل المتاجر</h1>
              <p className="text-zinc-400 text-sm mt-0.5">تصفح جميع المتاجر المتاحة</p>
            </div>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-sky-400 transition-colors text-sm font-medium"
          >
            <ArrowRight className="w-4 h-4" />
            العودة للرئيسية
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {stores?.map((store) => (
            <Link
              href={`/store/${store.slug}`}
              key={store.id}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex items-center gap-4 hover:border-sky-400/60 hover:bg-zinc-900/80 transition-all group"
            >
              {store.logo_url ? (
                <img
                  src={store.logo_url}
                  alt={store.name}
                  className="w-16 h-16 rounded-full object-cover border-2 shrink-0"
                  style={{ borderColor: store.primary_color || "#38bdf8" }}
                />
              ) : (
                <div
                  className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center text-xl font-bold shrink-0"
                  style={{ color: store.primary_color || "#38bdf8" }}
                >
                  {store.name?.charAt(0) || <Store className="w-6 h-6" />}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-semibold group-hover:text-sky-400 transition-colors truncate">
                  {store.name}
                </h2>
                <p className="text-zinc-400 text-sm line-clamp-1 mt-0.5">
                  {store.description || "متجر إلكتروني على منصة HAEDR"}
                </p>
              </div>
            </Link>
          ))}

          {(!stores || stores.length === 0) && (
            <div className="col-span-full text-center py-16 bg-zinc-900/40 border border-zinc-800 rounded-2xl">
              <Store className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
              <p className="text-zinc-400">لا توجد متاجر مضافة حالياً.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
