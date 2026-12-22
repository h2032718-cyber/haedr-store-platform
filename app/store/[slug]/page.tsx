import { supabase } from "@/lib/supabase";
import ChatWidget from "@/components/ChatWidget";
import ProductList from "@/components/ProductList";
import VisitorTracker from "@/components/VisitorTracker";
import { notFound } from "next/navigation";

export const dynamic = 'force-dynamic';

export default async function StorePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; 

  const { data: store, error } = await supabase.from("stores").select("id, slug, name, description, logo_url, owner_whatsapp, primary_color, secondary_color, background_color, facebook_url, telegram_url, whatsapp_channel_url, total_visitors").eq("slug", slug).single();
  if (error || !store) notFound();

  const { data: products } = await supabase
    .from("products").select("*").eq("store_id", store.id).order("created_at", { ascending: false });

  const { data: categories } = await supabase
    .from("categories").select("*").eq("store_id", store.id);

  const primaryColor = store.primary_color || "#00d2ff";
  const secondaryColor = store.secondary_color || "#00ff88";
  const backgroundColor = store.background_color || "#000000";
  
  // إضافة 1 لكي يظهر الرقم الجديد فوراً للزائر الحالي
  const visitorCount = (store.total_visitors || 0) + 1;

  return (
    <div className="min-h-screen text-white font-sans pb-20" dir="rtl" style={{ backgroundColor }}>
      
      {/* تشغيل عداد الزوار في الخلفية */}
      <VisitorTracker slug={slug} />

      <header className="p-8 text-center bg-gradient-to-b from-zinc-900/80 to-transparent border-b border-zinc-800/50">
        {store.logo_url && (
          <img src={store.logo_url} alt={store.name} className="w-24 h-24 mx-auto rounded-full mb-4 object-cover border-4 shadow-lg bg-white" style={{ borderColor: primaryColor }} />
        )}
        <h1 className="text-4xl font-bold mb-2" style={{ color: primaryColor }}>{store.name}</h1>
        <p className="text-gray-400 mb-4">{store.description}</p>
        
        {/* شارة الزوار وشارة مفتوح الآن */}
        <div className="flex justify-center items-center gap-3 flex-wrap mb-4">
          <div className="flex items-center gap-1 bg-zinc-800/80 px-3 py-1 rounded-full border border-zinc-700 text-sm">
            <span className="text-[#00ff88]">🟢</span> مفتوح الآن
          </div>
          <div className="flex items-center gap-1 bg-zinc-800/80 px-3 py-1 rounded-full border border-zinc-700 text-sm">
            <span className="text-[#00d2ff]">👁️</span> {visitorCount.toLocaleString()} زائر
          </div>
        </div>

        {(store.facebook_url || store.telegram_url || store.whatsapp_channel_url) && (
          <div className="flex justify-center flex-wrap gap-3 mt-6">
            {store.facebook_url && <a href={store.facebook_url} target="_blank" className="bg-zinc-800/80 hover:bg-[#1877F2] text-white px-4 py-2 rounded-lg text-sm transition border border-zinc-700">📘 فيسبوك</a>}
            {store.telegram_url && <a href={store.telegram_url} target="_blank" className="bg-zinc-800/80 hover:bg-[#0088cc] text-white px-4 py-2 rounded-lg text-sm transition border border-zinc-700">✈️ تلغرام</a>}
            {store.whatsapp_channel_url && <a href={store.whatsapp_channel_url} target="_blank" className="bg-zinc-800/80 hover:bg-[#25D366] text-white px-4 py-2 rounded-lg text-sm transition border border-zinc-700">📢 قناة واتساب</a>}
          </div>
        )}
      </header>

      <main className="max-w-6xl mx-auto p-4 mt-8">
        <h2 className="text-2xl font-bold mb-6 border-r-4 pr-2" style={{ borderColor: secondaryColor }}>أحدث المنتجات</h2>
        
        {(!products || products.length === 0) ? (
          <p className="text-center text-gray-500">لا توجد منتجات حالياً.</p>
        ) : (
          <ProductList 
            products={products} 
            categories={categories || []} 
            whatsapp={store.owner_whatsapp} 
            primaryColor={primaryColor} 
            secondaryColor={secondaryColor} 
            storeSlug={store.slug}
            storeId={store.id}
          />
        )}
      </main>
      
      <ChatWidget whatsapp={store.owner_whatsapp} storeId={store.id} />
    </div>
  );
}
