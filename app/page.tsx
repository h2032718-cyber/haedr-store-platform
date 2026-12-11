import { supabase } from "@/lib/supabase";
import Link from "next/link";

export const dynamic = 'force-dynamic';

export default async function LandingPage() {
  // جلب إعدادات الواجهة من قاعدة البيانات
  const { data: settings } = await supabase.from("site_settings").select("*").eq("id", 1).single();

  const heroTitle = settings?.hero_title || "أهلاً بك في HAEDR Technology store";
  const heroSubtitle = settings?.hero_subtitle || "تصفح المنتجات والأقسام بسهولة...";
  const heroImage = settings?.hero_image_url;

  return (
    <div className="min-h-screen bg-[#050B14] text-white font-sans" dir="rtl">
      {/* الشريط العلوي */}
      <header className="flex justify-between items-center p-6 border-b border-zinc-800/50">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="HAEDR" className="h-10 rounded-full" onError={(e) => e.currentTarget.style.display = 'none'} />
          <span className="text-xl font-bold tracking-wider">HAEDR Technology store</span>
        </div>
        <Link href="/login" className="bg-[#00d2ff] text-black font-bold px-6 py-2 rounded-full hover:bg-cyan-400 transition">
          دخول الإدارة
        </Link>
      </header>

      {/* القسم الرئيسي (Hero) */}
      <main className="max-w-5xl mx-auto px-6 py-20 flex flex-col items-center text-center">
        
        {heroImage ? (
          <img src={heroImage} alt="Hero" className="w-full max-w-md rounded-3xl shadow-[0_0_50px_rgba(0,210,255,0.2)] mb-12 border border-[#00d2ff]/30" />
        ) : (
          <div className="w-full max-w-md h-64 bg-zinc-900 rounded-3xl mb-12 flex items-center justify-center border border-zinc-800">لا توجد صورة</div>
        )}

        <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight bg-clip-text text-transparent bg-gradient-to-r from-[#00d2ff] to-[#00ff88]">
          {heroTitle}
        </h1>
        
        <p className="text-gray-400 text-lg md:text-xl max-w-3xl leading-relaxed mb-10">
          {heroSubtitle}
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
          <Link href="/store/haedr" className="flex-1 bg-[#00d2ff] text-black font-bold text-lg py-4 rounded-xl hover:opacity-80 transition shadow-lg shadow-[#00d2ff]/20">
            🛍️ دخول إلى المتجر والمنتجات
          </Link>
          <a href="https://wa.me/963992099794" target="_blank" className="flex-1 bg-transparent border border-zinc-700 text-white font-bold text-lg py-4 rounded-xl hover:bg-zinc-800 transition">
            💬 تواصل معنا عبر واتساب
          </a>
        </div>
      </main>
    </div>
  );
}
