"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

export default function LandingPage() {
  const [heroTitle, setHeroTitle] = useState("أهلاً بك في HAEDR Technology store");
  const [heroSubtitle, setHeroSubtitle] = useState("منصة متاجر إلكترونية متكاملة...");
  const [heroImage, setHeroImage] = useState<string | null>(null);
  const [storesCount, setStoresCount] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const { data: settings } = await supabase.from("site_settings").select("*").eq("id", 1).single();
      if (settings) {
        if (settings.hero_title) setHeroTitle(settings.hero_title);
        if (settings.hero_subtitle) setHeroSubtitle(settings.hero_subtitle);
        if (settings.hero_image_url) setHeroImage(settings.hero_image_url);
      }
      
      const { count } = await supabase.from("stores").select("*", { count: 'exact', head: true });
      if (count) setStoresCount(count);
      
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) return <div className="min-h-screen bg-[#050B14] flex items-center justify-center text-[#00d2ff] text-xl font-bold">جاري التحميل...</div>;

  return (
    <div className="min-h-screen bg-[#050B14] text-white font-sans" dir="rtl">
      
      <header className="flex justify-between items-center p-6 border-b border-zinc-800/50 bg-[#050B14]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#00d2ff] rounded-full flex items-center justify-center text-black font-bold text-xl shadow-[0_0_15px_rgba(0,210,255,0.5)]">H</div>
          <span className="text-xl font-bold tracking-wider">HAEDR Store Platform</span>
        </div>
        <div className="flex gap-4">
          <Link href="/login" className="bg-transparent border border-[#00d2ff] text-[#00d2ff] font-bold px-6 py-2 rounded-full hover:bg-[#00d2ff] hover:text-black transition">
            دخول الإدارة
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-16 flex flex-col lg:flex-row items-center gap-12">
        <div className="flex-1 text-center lg:text-right">
          <span className="inline-block py-1 px-3 rounded-full bg-[#00d2ff]/10 text-[#00d2ff] text-sm font-bold mb-6 border border-[#00d2ff]/20">
            🚀 منصة المتاجر الأولى في سوريا
          </span>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
            {heroTitle}
          </h1>
          <p className="text-gray-400 text-lg md:text-xl leading-relaxed mb-8">
            {heroSubtitle}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            <Link href="/stores" className="bg-[#00d2ff] text-black font-bold text-lg px-8 py-4 rounded-xl hover:scale-105 transition-transform shadow-[0_0_20px_rgba(0,210,255,0.3)] flex items-center justify-center gap-2">
              🛍️ تصفح المتاجر
            </Link>
            <a href="https://wa.me/963992099794" target="_blank" className="bg-zinc-800 border border-zinc-700 text-white font-bold text-lg px-8 py-4 rounded-xl hover:bg-zinc-700 transition flex items-center justify-center gap-2">
              💬 تواصل معنا
            </a>
          </div>
          
          <div className="mt-8 flex items-center justify-center lg:justify-start gap-4 text-sm text-gray-500">
            <span>✅ بدون عمولات</span>
            <span>✅ حماية 100%</span>
            <span>✅ دعم فني</span>
          </div>
        </div>

        <div className="flex-1 w-full max-w-lg">
          <div className="relative rounded-3xl overflow-hidden border border-zinc-800 bg-zinc-900 shadow-2xl flex items-center justify-center p-4">
            {heroImage ? (
              <img src={heroImage} alt="Platform Preview" className="w-full h-auto max-h-[500px] object-contain rounded-2xl" />
            ) : (
              <div className="w-full aspect-square flex flex-col items-center justify-center text-zinc-600">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                <p>قم برفع صورة الواجهة من لوحة الإدارة</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <section className="bg-[#0A111C] py-20 border-t border-zinc-800/50">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">لماذا منصتنا؟</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800 hover:border-[#00d2ff]/50 transition">
              <div className="w-16 h-16 bg-[#00d2ff]/10 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">🎨</div>
              <h3 className="text-xl font-bold mb-2">هوية بصرية كاملة</h3>
              <p className="text-gray-400 text-sm">لكل متجر شعاره، ألوانه، وخلفيته الخاصة لتبدو كعلامة تجارية عالمية.</p>
            </div>
            
            <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800 hover:border-[#00d2ff]/50 transition">
              <div className="w-16 h-16 bg-[#00d2ff]/10 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">🤖</div>
              <h3 className="text-xl font-bold mb-2">مساعد ذكي 24/7</h3>
              <p className="text-gray-400 text-sm">بوت يرد على أسئلة زبائنك تلقائياً ويحولهم لواتساب عند الحاجة.</p>
            </div>
            
            <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800 hover:border-[#00d2ff]/50 transition">
              <div className="w-16 h-16 bg-[#00d2ff]/10 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">⚡</div>
              <h3 className="text-xl font-bold mb-2">سرعة فائقة</h3>
              <p className="text-gray-400 text-sm">محرك تصفح متطور يضمن لك فتح الصفحات في أجزاء من الثانية على جميع الأجهزة.</p>
            </div>
          </div>

          <div className="mt-16 flex justify-center gap-8 text-center border-t border-zinc-800/50 pt-8">
            <div>
              <p className="text-4xl font-bold text-[#00ff88]">{storesCount}+</p>
              <p className="text-gray-400 text-sm mt-1">متجر نشط</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-[#00d2ff]">100%</p>
              <p className="text-gray-400 text-sm mt-1">بدون عمولات</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-[#00ff88]">24/7</p>
              <p className="text-gray-400 text-sm mt-1">دعم فني</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-black py-8 text-center border-t border-zinc-900">
        <p className="text-gray-500">© {new Date().getFullYear()} HAEDR Store Platform. جميع الحقوق محفوظة.</p>
      </footer>
    </div>
  );
}
