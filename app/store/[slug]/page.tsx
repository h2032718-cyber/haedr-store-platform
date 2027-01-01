import ThemeToggle from "@/components/ThemeToggle";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Eye, Store, Send, Megaphone, Circle, AlertCircle } from "lucide-react";
import FacebookIcon from "@/components/FacebookIcon";
import { supabaseServer as supabase } from "@/lib/supabase-server";
import { DAY_KEYS, DAY_LABELS, isStoreOpenNow, formatTime12 } from "@/lib/hours";
import ChatWidget from "@/components/ChatWidget";
import ReviewsSection from "@/components/ReviewsSection";
import ProductList from "@/components/ProductList";
import VisitorTracker from "@/components/VisitorTracker";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { data: store } = await supabase
    .from("stores")
    .select("name, description")
    .eq("slug", slug)
    .maybeSingle();
  if (!store) return { title: "متجر غير موجود | HAEDR Store Platform" };
  return {
    title: `${store.name} | HAEDR Store Platform`,
    description: store.description || `تسوق من ${store.name} عبر منصة HAEDR`,
  icons: { icon: "/icon.svg" },
};
}

export default async function StorePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string; category?: string; q?: string }>;
}) {
  const { slug } = await params;
  const { page: pageStr, category: categoryId, q: searchQuery } = await searchParams;
  const q = (searchQuery || "").trim();
  const safeQ = q.replace(/[,()%_]/g, " ").replace(/\s+/g, " ").trim();

  const PAGE_SIZE = 10;
  const currentPage = Math.max(1, parseInt(pageStr || "1") || 1);

  const { data: store } = await supabase
    .from("stores")
    .select(
      "id, slug, name, description, logo_url, owner_whatsapp, primary_color, secondary_color, background_color, facebook_url, telegram_url, whatsapp_channel_url, total_visitors, subscription_status, subscription_end, working_hours, working_hours_enabled"
    )
    .eq("slug", slug)
    .maybeSingle();

  if (!store) notFound();
  if (store.subscription_status === "suspended") {
    return (
      <div data-store-root dir="rtl" className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col items-center justify-center p-6 text-center font-sans">
        <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-8 space-y-4">
          {store.logo_url ? (
            <img src={store.logo_url} alt={store.name} className="w-20 h-20 rounded-full mx-auto object-cover" />
          ) : (
            <div className="w-20 h-20 rounded-full bg-zinc-800 mx-auto flex items-center justify-center text-2xl font-bold">{store.name?.charAt(0) || "S"}</div>
          )}
          <h1 className="text-2xl font-bold">{store.name}</h1>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-500/15 border border-rose-500/40 text-rose-400 text-xs font-semibold">
            <AlertCircle className="w-4 h-4" />
            المتجر مغلق مؤقتاً
          </div>
          <p className="text-zinc-400 text-sm leading-relaxed">
            نعتذر عن الإزعاج — هذا المتجر متوقف مؤقتاً حالياً. يرجى المحاولة لاحقاً.
          </p>
        </div>
      </div>
    );
  }


  let productsQuery = supabase
    .from("products")
    .select("*", { count: "exact" })
    .eq("store_id", store.id)
    .order("created_at", { ascending: false });

  if (categoryId) {

    productsQuery = productsQuery.eq("category_id", categoryId);

  }


  if (safeQ) {

    productsQuery = productsQuery.or(`name.ilike.%${safeQ}%,description.ilike.%${safeQ}%`);

  }

  const { data: products, count } = await productsQuery.range(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE - 1
  );

  const totalCount = count || 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  if (currentPage > totalPages) {
    const qs = new URLSearchParams();
    if (categoryId) qs.set("category", categoryId);
    if (q) qs.set("q", q);
    qs.set("page", String(totalPages));
    redirect(`/store/${slug}?${qs.toString()}`);
  }

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .eq("store_id", store.id);

  const { data: reviewsData } = await supabase
    .from("reviews")
    .select("*")
    .eq("store_id", store.id)
    .order("created_at", { ascending: false });
  const reviews = (reviewsData || []) as any[];

  const primaryColor = store.primary_color || "#38bdf8";
  const secondaryColor = store.secondary_color || "#34d399";
  const backgroundColor = store.background_color || "#09090b";
  const visitorCount = (store.total_visitors || 0) + 1;

  return (
    <div data-store-root
      className="min-h-screen text-zinc-50 font-sans pb-20"
      dir="rtl"
      style={{ backgroundColor, "--store-primary-raw": primaryColor, "--store-secondary-raw": secondaryColor } as any}
    >
      <VisitorTracker slug={slug} />

      <header className="relative overflow-hidden">
        <div className="absolute top-4 left-4 z-10"><ThemeToggle /></div>
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at top, var(--store-primary-raw), transparent 60%)`,
          }}
        />
        <div className="relative px-6 pt-12 pb-10 text-center border-b border-zinc-800/60">
          {store.logo_url && (
            <img
              src={store.logo_url}
              alt={store.name}
              className="w-20 h-20 md:w-24 md:h-24 mx-auto rounded-full mb-5 object-cover shadow-lg bg-white store-primary-border"
              style={{ borderWidth: "3px", borderStyle: "solid" }}
            />
          )}
          <h1
            className="text-3xl md:text-4xl font-bold mb-3 tracking-tight leading-tight store-primary-text"
          >
            {store.name}
          </h1>
          {store.description && (
            <p className="text-zinc-400 max-w-2xl mx-auto mb-4 text-sm md:text-base leading-relaxed">
              {store.description}
            </p>
          )}
              {store.working_hours_enabled && store.working_hours && (
                <details className="max-w-xs mx-auto mb-4 text-sm text-zinc-400">
                  <summary className="cursor-pointer hover:text-zinc-200">ساعات العمل</summary>
                  <div className="mt-2 space-y-1 text-xs">
                    {DAY_KEYS.map((dk) => {
                      const d = store.working_hours[dk];
                      return (
                        <div key={dk} className="flex justify-between gap-4">
                          <span>{DAY_LABELS[dk]}</span>
                          <span dir="ltr">{d && d.open ? `${formatTime12(d.from)} – ${formatTime12(d.to)}` : "مغلق"}</span>
                        </div>
                      );
                    })}
                  </div>
                </details>
              )}


          <div className="flex justify-center items-center gap-2 flex-wrap mb-4">
            <div className="flex items-center gap-1.5 bg-zinc-900/80 px-3 py-1.5 rounded-full border border-zinc-800 text-xs">
              <Circle className="w-2.5 h-2.5 fill-emerald-400 text-emerald-400" />
              <span className="text-emerald-400">مفتوح الآن</span>
            </div>
            <div className="flex items-center gap-1.5 bg-zinc-900/80 px-3 py-1.5 rounded-full border border-zinc-800 text-xs">
              <Eye className="w-3.5 h-3.5 store-primary-text" />
              <span className="font-mono store-primary-text">
                {visitorCount.toLocaleString()}
              </span>
              <span className="text-zinc-400">زائر</span>
            </div>
          </div>

          {(store.facebook_url ||
            store.telegram_url ||
            store.whatsapp_channel_url) && (
            <div className="flex justify-center flex-wrap gap-2 mt-2">
              {store.facebook_url && (
                <a
                  href={store.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 bg-zinc-900/80 hover:bg-zinc-800 text-zinc-200 px-4 py-2 rounded-lg text-sm transition-colors border border-zinc-800"
                >
                  <FacebookIcon className="w-4 h-4" />
                  فيسبوك
                </a>
              )}
              {store.telegram_url && (
                <a
                  href={store.telegram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 bg-zinc-900/80 hover:bg-zinc-800 text-zinc-200 px-4 py-2 rounded-lg text-sm transition-colors border border-zinc-800"
                >
                  <Send className="w-4 h-4" />
                  تيليغرام
                </a>
              )}
              {store.whatsapp_channel_url && (
                <a
                  href={store.whatsapp_channel_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 bg-zinc-900/80 hover:bg-zinc-800 text-zinc-200 px-4 py-2 rounded-lg text-sm transition-colors border border-zinc-800"
                >
                  <Megaphone className="w-4 h-4" />
                  قناة واتساب
                </a>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 mt-10">
        <h2
          className="text-2xl font-bold mb-6 border-r-4 pr-3 store-secondary-border"
        >
          أحدث المنتجات
        </h2>

        {!products || products.length === 0 ? (
          <div className="text-center py-16 bg-zinc-900/40 border border-zinc-800 rounded-2xl">
            <Store className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
            <p className="text-zinc-400 text-sm">
              {q
              ? `لا توجد نتائج مطابقة لبحثك عن "${q}".`
              : categoryId
                ? "لا توجد منتجات في هذا القسم."
                : "لا توجد منتجات معروضة حالياً."}
            </p>
          </div>
        ) : (
          <ProductList
            products={products}
            categories={categories || []}
            whatsapp={store.owner_whatsapp}
            primaryColor={primaryColor}
            secondaryColor={secondaryColor}
            storeSlug={store.slug}
            storeId={store.id}
            searchQuery={q}
          activeCategory={categoryId || "all"}
            currentPage={currentPage}
            totalPages={totalPages}
          />
        )}
      </main>

      <ReviewsSection storeId={store.id} initialReviews={reviews} />

      <ChatWidget
        whatsapp={store.owner_whatsapp}
        storeId={store.id}
        primaryColor={primaryColor}
      />
    </div>
  );
}
