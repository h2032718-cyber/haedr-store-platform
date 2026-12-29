import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Store, ShoppingBag, Search, X, ChevronRight, ChevronLeft } from "lucide-react";
import { supabaseServer as supabase } from "@/lib/supabase-server";
import ThemeToggle from "@/components/ThemeToggle";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "دليل المتاجر | HAEDR Store Platform",
  description: "استكشف جميع المتاجر الإلكترونية المتاحة على منصة HAEDR",
};

const PAGE_SIZE = 12;

export default async function StoresDirectory({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q || "").trim();
  const currentPage = Math.max(1, parseInt(sp.page || "1", 10) || 1);
  const safeQ = q.replace(/[,()]/g, " ").trim();

  let query = supabase
    .from("stores")
    .select(
      "id, slug, name, description, logo_url, owner_whatsapp, primary_color, secondary_color, background_color, facebook_url, telegram_url, whatsapp_channel_url, total_visitors, created_at",
      { count: "exact" }
    )
    .order("created_at", { ascending: false });

  if (safeQ) {
    query = query.or(`name.ilike.%${safeQ}%,description.ilike.%${safeQ}%`);
  }

  const from = (currentPage - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;
  const { data: stores, count } = await query.range(from, to);

  const totalCount = count || 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const pageHref = (p: number) => {
    const params = new URLSearchParams();
    if (safeQ) params.set("q", q);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return qs ? `/stores?${qs}` : "/stores";
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 p-6 md:p-8 font-sans" dir="rtl">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6 border-b border-zinc-800 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-sky-400/10 border border-sky-400/20 flex items-center justify-center text-sky-400">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight">دليل المتاجر</h1>
              <p className="text-zinc-400 text-sm mt-0.5">اكتشف جميع المتاجر المتاحة على منصة HAEDR</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-sky-400 transition-colors text-sm font-medium"
          >
            <ArrowRight className="w-4 h-4" />
            العودة للرئيسية
          </Link>
            <ThemeToggle />
          </div>
        </div>

        {/* Search */}
        <form method="get" action="/stores" className="mb-8">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="ابحث عن متجر بالاسم أو الوصف..."
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-3 pr-10 pl-24 text-sm text-zinc-50 placeholder:text-zinc-500 focus:outline-none focus:border-sky-400"
            />
            <button
              type="submit"
              className="absolute left-2 top-1/2 -translate-y-1/2 px-4 py-1.5 rounded-lg bg-sky-400 text-zinc-950 text-xs font-bold hover:bg-sky-300 transition"
            >
              بحث
            </button>
          </div>
          {q && (
            <div className="flex items-center gap-2 mt-2 text-xs text-zinc-400 flex-wrap">
              <span>
                نتائج البحث عن: <span className="text-sky-400 font-semibold">&quot;{q}&quot;</span> — {totalCount} متجر
              </span>
              <Link href="/stores" className="inline-flex items-center gap-1 text-zinc-400 hover:text-rose-400 transition">
                <X className="w-3 h-3" /> مسح البحث
              </Link>
            </div>
          )}
        </form>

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
              <p className="text-zinc-400">
                {q ? "لا توجد نتائج مطابقة لبحثك." : "لا توجد متاجر مسجلة بعد."}
              </p>
              {q && (
                <Link href="/stores" className="inline-block mt-3 text-sky-400 text-sm hover:underline">
                  عرض كل المتاجر
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-8">
            {currentPage > 1 && (
              <Link
                href={pageHref(currentPage - 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-zinc-300 hover:border-sky-400/60 hover:text-sky-400 transition"
              >
                <ChevronRight className="w-4 h-4" /> السابق
              </Link>
            )}
            <span className="text-sm text-zinc-400 font-mono">
              صفحة {currentPage} من {totalPages}
            </span>
            {currentPage < totalPages && (
              <Link
                href={pageHref(currentPage + 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-zinc-300 hover:border-sky-400/60 hover:text-sky-400 transition"
              >
                التالي <ChevronLeft className="w-4 h-4" />
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
