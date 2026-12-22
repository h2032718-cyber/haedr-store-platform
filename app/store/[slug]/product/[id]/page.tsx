"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function ProductDetailsPage() {
  const params = useParams();
  const slug = params.slug as string;
  const id = params.id as string;

  const [store, setStore] = useState<any>(null);
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [visitorId, setVisitorId] = useState<string>("");

  useEffect(() => {
    let vId = localStorage.getItem("haedr_visitor_id");
    if (!vId) {
      vId = "visitor_" + Math.random().toString(36).substr(2, 9);
      localStorage.setItem("haedr_visitor_id", vId);
    }
    setVisitorId(vId);

    const fetchData = async () => {
      // 1. جلب المتجر
      const { data: s } = await supabase.from("stores").select("id, slug, name, description, logo_url, owner_whatsapp, primary_color, secondary_color, background_color, facebook_url, telegram_url, whatsapp_channel_url, total_visitors").eq("slug", slug).single();
      
      if (s) {
        setStore(s);
        
        // 2. جلب المنتج مع التأكد أنه يخص هذا المتجر (حماية من التداخل)
        const { data: p } = await supabase
          .from("products")
          .select("*")
          .eq("id", id)
          .eq("store_id", s.id) // ✅ هذا هو السطر الأمني الأهم
          .maybeSingle();

        if (p) {
          setProduct(p);
          
          // 3. جلب حالة المفضلة مع التأكد من المتجر
          const { data: wish } = await supabase
            .from("wishlists")
            .select("id")
            .eq("store_id", s.id)
            .eq("product_id", p.id)
            .eq("visitor_id", vId)
            .maybeSingle();
            
          if (wish) setIsWishlisted(true);
        }
      }
      setLoading(false);
    };
    
    if (slug && id) fetchData();
  }, [slug, id]);

  const handleWishlist = async () => {
    if (!product || !store || !visitorId) return;
    const previousState = isWishlisted;
    setIsWishlisted(!isWishlisted);

    if (previousState) {
      const { error } = await supabase
        .from("wishlists")
        .delete()
        .eq("store_id", store.id)
        .eq("product_id", product.id)
        .eq("visitor_id", visitorId);
      if (error) { setIsWishlisted(true); alert("خطأ: " + error.message); }
    } else {
      const { error } = await supabase
        .from("wishlists")
        .insert({
          store_id: store.id, 
          product_id: product.id, 
          visitor_id: visitorId
        })
        .select().maybeSingle();
      if (error) { setIsWishlisted(false); alert("خطأ: " + error.message); }
    }
  };

  const handleShare = () => {
    if (!product || !store) return;
    const shareUrl = window.location.href;
    const shareText = `تصفح هذا المنتج الرائع: ${product.name} من متجر ${store.name}\n${shareUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, "_blank");
  };

  if (loading) return <div className="min-h-screen bg-black text-white flex items-center justify-center">جاري التحميل...</div>;
  if (!product || !store) return <div className="min-h-screen bg-black text-white flex items-center justify-center">المنتج غير موجود أو لا ينتمي لهذا المتجر!</div>;

  const primaryColor = store.primary_color || "#00d2ff";
  const secondaryColor = store.secondary_color || "#00ff88";
  const backgroundColor = store.background_color || "#000000";
  const waLink = `https://wa.me/${store.owner_whatsapp}?text=${encodeURIComponent(`مرحباً، أريد الاستفسار عن المنتج: ${product.name}`)}`;

  return (
    <div className="min-h-screen text-white font-sans pb-24" dir="rtl" style={{ backgroundColor }}>
      <div className="p-4 flex justify-between items-center">
        <Link href={`/store/${slug}`} className="inline-flex items-center text-gray-400 hover:text-white transition">
          <span className="ml-2 text-xl">➔</span> العودة للمتجر
        </Link>
      </div>

      <div className="w-full h-80 md:h-[500px] bg-zinc-900/50 relative">
        {product.image_url ? <img src={product.image_url} alt={product.name} className="w-full h-full object-contain" /> : <div className="flex items-center justify-center h-full text-gray-500">لا توجد صورة</div>}
      </div>

      <div className="max-w-3xl mx-auto p-6 space-y-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl md:text-5xl font-bold mb-3">{product.name}</h1>
            <div className="flex items-center gap-4">
              {product.price > 0 && <span className="text-3xl font-bold" style={{ color: secondaryColor }}>${product.price}</span>}
              {product.price_syp > 0 && <span className="text-xl text-gray-400 font-mono">{product.price_syp} ل.س</span>}
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={handleWishlist} className={`p-3 rounded-full border border-zinc-700 transition ${isWishlisted ? "bg-red-500/20 border-red-500 text-red-500" : "bg-zinc-800 text-gray-400 hover:text-red-500 hover:border-red-500"}`}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill={isWishlisted ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
            </button>
            <button onClick={handleShare} className="p-3 rounded-full border border-zinc-700 bg-zinc-800 text-gray-400 hover:text-white hover:border-white transition">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
            </button>
          </div>
        </div>

        <div className="border-t border-zinc-800 pt-6">
          <h3 className="text-xl font-bold mb-3">الوصف</h3>
          <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{product.description || "لا يوجد وصف لهذا المنتج."}</p>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 border-t border-zinc-800 shadow-2xl z-50" style={{ backgroundColor }}>
        <div className="max-w-3xl mx-auto flex justify-between items-center gap-4">
          <div className="hidden md:block">
            <p className="text-sm text-gray-400">السعر الإجمالي</p>
            <p className="text-xl font-bold" style={{ color: secondaryColor }}>
              {product.price > 0 ? `$${product.price}` : `${product.price_syp} ل.س`}
            </p>
          </div>
          <a href={waLink} target="_blank" rel="noopener noreferrer" className="w-full md:w-auto text-center text-black font-bold text-lg px-8 py-4 rounded-xl hover:opacity-80 transition shadow-lg flex items-center justify-center gap-2" style={{ backgroundColor: primaryColor }}>
            💬 تواصل عبر الواتساب
          </a>
        </div>
      </div>
    </div>
  );
}
