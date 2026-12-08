import { supabase } from "@/lib/supabase";
import ChatWidget from "@/components/ChatWidget";
import ProductList from "@/components/ProductList";
import { notFound } from "next/navigation";

export default async function StorePage({ params }: { params: { slug: string } }) {
  const { data: store, error } = await supabase.from("stores").select("*").eq("slug", params.slug).single();

  if (error || !store) {
    notFound();
  }

  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("store_id", store.id)
    .order("created_at", { ascending: false });

  // تحديد الألوان الافتراضية إذا لم يقم التاجر باختيار ألوان
  const primaryColor = store.primary_color || "#00d2ff";
  const secondaryColor = store.secondary_color || "#00ff88";

  return (
    <div className="min-h-screen bg-black text-white font-sans pb-20" dir="rtl">
      <header className="p-8 text-center bg-gradient-to-b from-zinc-900 to-black border-b border-zinc-800">
        
        {/* عرض الشعار إذا وجد */}
        {store.logo_url && (
          <img 
            src={store.logo_url} 
            alt={store.name} 
            className="w-24 h-24 mx-auto rounded-full mb-4 object-cover border-4 shadow-lg" 
            style={{ borderColor: primaryColor }} 
          />
        )}

        {/* اسم المتجر باللون الأساسي */}
        <h1 className="text-4xl font-bold mb-2" style={{ color: primaryColor }}>{store.name}</h1>
        <p className="text-gray-400">{store.description}</p>
        <p className="text-sm text-green-400 mt-2">🟢 متجرك يعمل الآن</p>

        {/* أزرار روابط التواصل الاجتماعي (تظهر فقط إذا تمت إضافتها) */}
        {(store.facebook_url || store.telegram_url || store.whatsapp_channel_url) && (
          <div className="flex justify-center flex-wrap gap-3 mt-6">
            {store.facebook_url && (
              <a href={store.facebook_url} target="_blank" rel="noopener noreferrer" className="bg-zinc-800 hover:bg-[#1877F2] text-white px-4 py-2 rounded-lg text-sm transition flex items-center gap-2 border border-zinc-700">
                <span>📘</span> فيسبوك
              </a>
            )}
            {store.telegram_url && (
              <a href={store.telegram_url} target="_blank" rel="noopener noreferrer" className="bg-zinc-800 hover:bg-[#0088cc] text-white px-4 py-2 rounded-lg text-sm transition flex items-center gap-2 border border-zinc-700">
                <span>✈️</span> تلغرام
              </a>
            )}
            {store.whatsapp_channel_url && (
              <a href={store.whatsapp_channel_url} target="_blank" rel="noopener noreferrer" className="bg-zinc-800 hover:bg-[#25D366] text-white px-4 py-2 rounded-lg text-sm transition flex items-center gap-2 border border-zinc-700">
                <span>📢</span> قناة واتساب
              </a>
            )}
          </div>
        )}
      </header>

      <main className="max-w-6xl mx-auto p-4 mt-8">
        <h2 className="text-2xl font-bold mb-6 border-r-4 pr-2" style={{ borderColor: secondaryColor }}>أحدث المنتجات</h2>
        
        {(!products || products.length === 0) ? (
          <p className="text-center text-gray-500">لا توجد منتجات حالياً.</p>
        ) : (
          /* تمرير الألوان لمكون قائمة المنتجات */
          <ProductList products={products} whatsapp={store.owner_whatsapp} primaryColor={primaryColor} secondaryColor={secondaryColor} />
        )}
      </main>
      
      <ChatWidget whatsapp={store.owner_whatsapp} />
    </div>
  );
}
