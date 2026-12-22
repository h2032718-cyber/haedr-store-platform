import { supabase } from "@/lib/supabase";
import Link from "next/link";

export const dynamic = 'force-dynamic';

export default async function StoresDirectory() {
  const { data: stores } = await supabase.from("stores").select("id, slug, name, description, logo_url, owner_whatsapp, primary_color, secondary_color, background_color, facebook_url, telegram_url, whatsapp_channel_url, total_visitors").order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-[#050B14] text-white p-8" dir="rtl">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8 border-b border-zinc-800 pb-4">
          <h1 className="text-3xl font-bold text-[#00d2ff]">🛍️ دليل المتاجر</h1>
          <Link href="/" className="text-gray-400 hover:text-white transition">→ العودة للرئيسية</Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {stores?.map((store) => (
            <Link href={`/store/${store.slug}`} key={store.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex items-center gap-4 hover:border-[#00d2ff] transition group">
              {store.logo_url ? (
                <img src={store.logo_url} alt={store.name} className="w-16 h-16 rounded-full object-cover border-2" style={{ borderColor: store.primary_color }} />
              ) : (
                <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center text-xl font-bold" style={{ color: store.primary_color }}>{store.name.charAt(0)}</div>
              )}
              <div>
                <h2 className="text-xl font-bold group-hover:text-[#00d2ff] transition">{store.name}</h2>
                <p className="text-gray-400 text-sm line-clamp-1">{store.description || "لا يوجد وصف"}</p>
              </div>
            </Link>
          ))}
          {(!stores || stores.length === 0) && (
            <div className="col-span-2 text-center text-gray-500 py-10">لا توجد متاجر مضافة حالياً.</div>
          )}
        </div>
      </div>
    </div>
  );
}
