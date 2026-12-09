import { supabase } from "@/lib/supabase";
import { notFound } from "next/navigation";
import Link from "next/link";

export default async function ProductDetailsPage({ params }: { params: Promise<{ slug: string, id: string }> }) {
  const { slug, id } = await params; 

  // جلب بيانات المتجر (للألوان والواتساب)
  const { data: store } = await supabase.from("stores").select("*").eq("slug", slug).single();
  if (!store) notFound();

  // جلب بيانات المنتج المحدد
  const { data: product, error } = await supabase.from("products").select("*").eq("id", id).single();
  if (error || !product) notFound();

  const primaryColor = store.primary_color || "#00d2ff";
  const secondaryColor = store.secondary_color || "#00ff88";

  // تجهيز رسالة الواتساب الخاصة بهذا المنتج
  const waMessage = encodeURIComponent(`مرحباً، أود طلب/الاستفسار عن المنتج: ${product.name}\nالسعر: $${product.price}`);
  const waLink = `https://wa.me/${store.owner_whatsapp}?text=${waMessage}`;

  return (
    <div className="min-h-screen bg-black text-white font-sans pb-24" dir="rtl">
      
      {/* زر العودة */}
      <div className="p-4">
        <Link href={`/store/${slug}`} className="inline-flex items-center text-gray-400 hover:text-white transition">
          <span className="ml-2 text-xl">→</span> العودة للمتجر
        </Link>
      </div>

      {/* صورة المنتج الكبيرة */}
      <div className="w-full h-80 md:h-[500px] bg-zinc-900 relative">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} className="w-full h-full object-contain" />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">لا توجد صورة</div>
        )}
      </div>

      {/* تفاصيل المنتج */}
      <div className="max-w-3xl mx-auto p-6 space-y-6">
        
        <div>
          <h1 className="text-3xl md:text-5xl font-bold mb-3">{product.name}</h1>
          <div className="flex items-center gap-4">
            {product.price > 0 && <span className="text-3xl font-bold" style={{ color: secondaryColor }}>${product.price}</span>}
            {product.price_syp > 0 && <span className="text-xl text-gray-400 font-mono">{product.price_syp} ل.س</span>}
          </div>
        </div>

        <div className="border-t border-zinc-800 pt-6">
          <h3 className="text-xl font-bold mb-3">تفاصيل المنتج</h3>
          <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
            {product.description || "لا يوجد وصف تفصيلي لهذا المنتج حالياً."}
          </p>
        </div>

      </div>

      {/* زر الطلب الثابت في الأسفل */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-zinc-900 border-t border-zinc-800 shadow-2xl z-50">
        <div className="max-w-3xl mx-auto flex justify-between items-center gap-4">
          <div className="hidden md:block">
            <p className="text-sm text-gray-400">السعر الإجمالي</p>
            <p className="text-xl font-bold" style={{ color: secondaryColor }}>${product.price > 0 ? product.price : product.price_syp + ' ل.س'}</p>
          </div>
          <a 
            href={waLink} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="w-full md:w-auto text-center text-black font-bold text-lg px-8 py-4 rounded-xl hover:opacity-80 transition shadow-lg flex items-center justify-center gap-2"
            style={{ backgroundColor: primaryColor }}
          >
            💬 اطلب الآن عبر واتساب
          </a>
        </div>
      </div>

    </div>
  );
}
