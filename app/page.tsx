import type { Metadata } from "next";
import Link from "next/link";
import { ShoppingBag, MessageCircle, Store, ShieldCheck, Headphones, Zap, Search, Star } from "lucide-react";
import { supabaseServer as supabase } from "@/lib/supabase-server";
import ThemeToggle from "@/components/ThemeToggle";
import PlatformReviewsSection from "@/components/PlatformReviewsSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "HAEDR Store Platform | منصة المتاجر الإلكترونية",
  description: "منصة متاجر إلكترونية متعددة المستأجرين للتجار في سوريا - تصفح المتاجر واطلب عبر واتساب",
};

export default async function LandingPage() {
  const [settingsRes, countRes, reviewsRes] = await Promise.all([
    supabase
      .from("site_settings")
      .select("hero_title, hero_subtitle, hero_image_url")
      .eq("id", 1)
      .maybeSingle(),
    supabase
      .from("stores")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("platform_reviews")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  const settings = settingsRes.data;
  const storesCount = countRes.count ?? 0;
  const reviews = (reviewsRes?.data || []) as any[];

  const heroTitle = settings?.hero_title || "HAEDR Technology store";
  const heroSubtitle =
    settings?.hero_subtitle ||
    "منصة متاجر إلكترونية متكاملة للتجار في سوريا — تصفح المنتجات، اطلب مباشرة عبر واتساب، وتواصل مع المساعد الذكي.";
  const heroImage = settings?.hero_image_url || null;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 font-sans" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-400 flex items-center justify-center text-zinc-950 font-bold text-lg shadow-lg">
              H
            </div>
            <span className="text-lg font-bold tracking-tight">HAEDR Store Platform</span>
          </div>
          <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="border border-zinc-700 text-zinc-200 font-semibold px-5 py-2 rounded-lg hover:border-sky-400 hover:text-sky-400 transition-colors text-sm"
          >
            دخول الإدارة
          </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-6xl mx-auto px-6 py-16 md:py-24 flex flex-col lg:flex-row items-center gap-12">
        <div className="flex-1 text-center lg:text-right space-y-6">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-400/10 text-sky-400 text-sm font-medium border border-sky-400/20">
            <Zap className="w-4 h-4" />
            منصة المتاجر الأولى في سوريا
          </span>

          <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-tight bg-gradient-to-l from-white to-zinc-400 bg-clip-text text-transparent">
            {heroTitle}
          </h1>

          <p className="text-zinc-400 text-lg leading-relaxed max-w-xl mx-auto lg:mx-0">
            {heroSubtitle}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-2">
            <Link
              href="/stores"
              className="inline-flex items-center justify-center gap-2 bg-sky-400 text-zinc-950 font-bold text-lg px-8 py-4 rounded-xl hover:bg-sky-300 transition-colors shadow-lg"
            >
              <ShoppingBag className="w-5 h-5" />
              تصفح المتاجر
            </Link>
            <a
              href="https://wa.me/9639992099794?text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7%D9%8B%D8%8C%20%D8%A3%D8%B1%D9%8A%D8%AF%20%D8%A5%D9%86%D8%B4%D8%A7%D8%A1%20%D9%85%D8%AA%D8%AC%D8%B1%20%D8%B9%D9%84%D9%89%20%D9%85%D9%86%D8%B5%D8%A9%20Haedr%20%F0%9F%8F%AA"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-gradient-to-l from-emerald-400 to-emerald-500 text-zinc-950 font-bold text-lg px-8 py-4 rounded-xl hover:from-emerald-300 hover:to-emerald-400 transition-all shadow-lg"
            >
              <MessageCircle className="w-5 h-5" />
              أنشئ متجرك الآن
            </a>
          </div>

        <div className="pt-2">
          <a
            href="https://wa.me/9639992099794"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            تواصل معنا عبر واتساب
          </a>
        </div>

          <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-sm text-zinc-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              بدون عمولات
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              حماية 100%
            </span>
            <span className="flex items-center gap-1.5">
              <Headphones className="w-4 h-4 text-emerald-400" />
              دعم فني
            </span>
          </div>
        </div>

        {/* Hero Image */}
        <div className="flex-1 w-full max-w-lg">
          <div className="relative rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900 shadow-xl p-4">
            {heroImage ? (
              <img
                src={heroImage}
                alt="Platform Preview"
                className="w-full h-auto max-h-[500px] object-contain rounded-xl"
              />
            ) : (
              <div className="w-full aspect-square flex flex-col items-center justify-center text-zinc-600 gap-4">
                <Store className="w-20 h-20 opacity-40" />
                <p className="text-sm">لم يتم رفع صورة معاينة من لوحة الإدارة</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Features */}
      <section className="bg-zinc-900/40 py-20 border-t border-zinc-800/60">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12 tracking-tight">لماذا منصتنا؟</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800 hover:border-sky-400/50 transition-colors">
              <div className="w-14 h-14 bg-sky-400/10 text-sky-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Store className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-semibold mb-2">متجرك الإلكتروني</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                أنشئ متجرك بخطوات بسيطة وأضف منتجاتك وأقسامك وتحكم بكل التفاصيل من لوحة واحدة.
              </p>
            </div>

            <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800 hover:border-sky-400/50 transition-colors">
              <div className="w-14 h-14 bg-sky-400/10 text-sky-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Headphones className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-semibold mb-2">المساعد الذكي 24/7</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                بوت ذكي يجيب زبائنك تلقائياً عن الأسئلة الشائعة ويحوّلهم إلى واتساب فوراً.
              </p>
            </div>

            <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800 hover:border-sky-400/50 transition-colors">
              <div className="w-14 h-14 bg-sky-400/10 text-sky-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Zap className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-semibold mb-2">سرعة وأداء عالي</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                تقنيات حديثة (Next.js + Supabase) تضمن سرعة فائقة وتجربة سلسة على كل الأجهزة.
              </p>
            </div>

        {/* Customer cards */}
        <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800 hover:border-sky-400/50 transition-colors">
          <div className="w-14 h-14 bg-sky-400/10 text-sky-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Search className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-semibold mb-2">تصفح سهل وسريع</h3>
          <p className="text-zinc-400 text-sm leading-relaxed">
            بحث ذكي + أقسام واضحة + صور عالية الجودة. اعثر على ما تريد في ثوانٍ.
          </p>
        </div>

        <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800 hover:border-sky-400/50 transition-colors">
          <div className="w-14 h-14 bg-sky-400/10 text-sky-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Star className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-semibold mb-2">تقييمات حقيقية</h3>
          <p className="text-zinc-400 text-sm leading-relaxed">
            اقرأ آراء المتسوقين الآخرين قبل الشراء. شارك تجربتك وساعد غيرك على الاختيار.
          </p>
        </div>

        <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800 hover:border-sky-400/50 transition-colors">
          <div className="w-14 h-14 bg-sky-400/10 text-sky-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <MessageCircle className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-semibold mb-2">طلب عبر واتساب</h3>
          <p className="text-zinc-400 text-sm leading-relaxed">
            بدون تعقيدات دفع إلكتروني — أكمل طلبك مباشرة عبر واتساب مع المتجر.
          </p>
        </div>
          </div>

          {/* Stats */}
          <div className="mt-16 pt-10 flex flex-wrap justify-center gap-12 text-center border-t border-zinc-800">
            <div>
              <p className="text-4xl font-bold text-emerald-400 font-mono">{storesCount}+</p>
              <p className="text-zinc-400 text-sm mt-1">متجر نشط</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-sky-400 font-mono">100%</p>
              <p className="text-zinc-400 text-sm mt-1">حماية وأمان</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-emerald-400 font-mono">24/7</p>
              <p className="text-zinc-400 text-sm mt-1">دعم فني</p>
            </div>
          </div>
        </div>
      </section>

      <PlatformReviewsSection initialReviews={reviews} />

      {/* Footer */}
      <footer className="bg-zinc-950 py-8 text-center border-t border-zinc-900">
        <p className="text-zinc-500 text-sm">
          © {new Date().getFullYear()} HAEDR Store Platform. جميع الحقوق محفوظة.
        </p>
      </footer>
    </div>
  );
}
