import type { Metadata } from "next";
import Link from "next/link";
import {
  Store, MessageCircle, ShieldCheck, Headphones, Star,
  Sparkles
} from "lucide-react";
import { supabaseServer as supabase } from "@/lib/supabase-server";
import ThemeToggle from "@/components/ThemeToggle";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "أنشئ متجرك الإلكتروني | Haedr Store Platform",
  description: "منصة سورية لإنشاء المتاجر الإلكترونية — بدون عمولات، بالليرة السورية، مع طلبات واتساب مباشرة.",
  icons: { icon: "/icon.svg", shortcut: "/icon.svg", apple: "/icon.svg" },
};

const WA_NUMBER = "963992099794";
const WA_MESSAGE = encodeURIComponent(
  "مرحباً، أريد إنشاء متجر على منصة Haedr 🏪\n\nهل يمكنكم إخباري بالتفاصيل والأسعار؟"
);
const WA_LINK = `https://wa.me/${WA_NUMBER}?text=${WA_MESSAGE}`;

export default async function SellPage() {
  const { data: reviewsData } = await supabase
    .from("platform_reviews")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(6);

  const reviews = (reviewsData || []) as any[];
  const average = reviews.length
    ? reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length
    : 0;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 font-sans" dir="rtl">
      <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-400 flex items-center justify-center text-zinc-950 font-bold text-lg shadow-lg">
              H
            </div>
            <span className="text-lg font-bold tracking-tight">HAEDR Store Platform</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="border border-zinc-700 text-zinc-200 font-semibold px-4 py-2 rounded-lg hover:border-sky-400 hover:text-sky-400 transition-colors text-sm"
            >
              دخول التجار
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <section className="max-w-5xl mx-auto px-6 py-16 md:py-24 text-center space-y-6">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-400/10 text-emerald-400 text-sm font-medium border border-emerald-400/20">
          <Sparkles className="w-4 h-4" />
          منصة المتاجر الإلكترونية الأولى في سوريا
        </span>

        <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-tight">
          متجرك الإلكتروني
          <br />
          <span className="text-sky-400">جاهز في 5 دقائق</span>
        </h1>

        <p className="text-zinc-400 text-lg md:text-xl leading-relaxed max-w-2xl mx-auto">
          أنشئ متجرك، أضف منتجاتك، واستقبل الطلبات مباشرة عبر واتساب.
          <br />
          بدون عمولات · بالليرة السورية · بدون خبرة تقنية.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
          <a
            href={WA_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-gradient-to-l from-emerald-400 to-emerald-500 text-zinc-950 font-bold text-lg px-8 py-4 rounded-xl hover:from-emerald-300 hover:to-emerald-400 transition-all shadow-lg"
          >
            <MessageCircle className="w-5 h-5" />
            أنشئ متجرك مجاناً
          </a>
          <Link
            href="/store/haedr"
            className="inline-flex items-center justify-center gap-2 bg-zinc-900 border border-zinc-800 text-zinc-100 font-bold text-lg px-8 py-4 rounded-xl hover:bg-zinc-800 transition-colors"
          >
            <Store className="w-5 h-5" />
            شاهد متجراً تجريبياً
          </Link>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-sm text-zinc-400">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            بدون عمولات
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            اشتراك ثابت
          </span>
          <span className="flex items-center gap-1.5">
            <Headphones className="w-4 h-4 text-emerald-400" />
            دعم فني 24/7
          </span>
        </div>
      </section>

      {/* Problems → Solutions */}
      <section className="py-20 bg-zinc-900/40 border-t border-zinc-800/60">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4 tracking-tight">
            لماذا Haedr Store؟
          </h2>
          <p className="text-zinc-400 text-center mb-14 max-w-2xl mx-auto">
            نحل مشاكل التجار السوريين التي لا تحلها المنصات العالمية.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-zinc-900/60 p-6 rounded-2xl border border-zinc-800">
              <div className="w-12 h-12 bg-sky-400/10 text-sky-400 rounded-xl flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold mb-2">بالليرة السورية</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                الأسعار بالليرة السورية (ل.س) — بدون تعقيدات الدولار أو التحويلات.
              </p>
            </div>

            <div className="bg-zinc-900/60 p-6 rounded-2xl border border-zinc-800">
              <div className="w-12 h-12 bg-sky-400/10 text-sky-400 rounded-xl flex items-center justify-center mb-4">
                <MessageCircle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold mb-2">طلبات عبر واتساب</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                كل طلب يصل تلقائياً عبر واتساب — مع صور المنتجات وروابط قابلة للنقر.
              </p>
            </div>

            <div className="bg-zinc-900/60 p-6 rounded-2xl border border-zinc-800">
              <div className="w-12 h-12 bg-sky-400/10 text-sky-400 rounded-xl flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold mb-2">بدون عمولات</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                اشتراك ثابت فقط — لا نأخذ أي نسبة من مبيعاتك مهما كانت.
              </p>
            </div>

            <div className="bg-zinc-900/60 p-6 rounded-2xl border border-zinc-800">
              <div className="w-12 h-12 bg-sky-400/10 text-sky-400 rounded-xl flex items-center justify-center mb-4">
                <Star className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold mb-2">نطاق فرعي مجاني</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                متجرك على <span className="font-mono text-sky-400 text-xs">متجرك.haedrstore.com</span> — جاهز فوراً، SSL آمن، بدون إعداد.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Merchant Features */}
      <section className="py-20 bg-zinc-950 border-t border-zinc-800/60">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-14 tracking-tight">
            كل ما تحتاجه لإدارة متجرك
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-zinc-900/60 p-7 rounded-2xl border border-zinc-800 hover:border-sky-400/40 transition-colors">
              <div className="w-14 h-14 bg-emerald-400/10 text-emerald-400 rounded-2xl flex items-center justify-center mb-4">
                <Store className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-semibold mb-2">لوحة تحكم كاملة</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                أضف منتجاتك، أقسامك، أسئلتك الشائعة، وأدر طلباتك — كل شيء من مكان واحد.
              </p>
            </div>

            <div className="bg-zinc-900/60 p-7 rounded-2xl border border-zinc-800 hover:border-sky-400/40 transition-colors">
              <div className="w-14 h-14 bg-emerald-400/10 text-emerald-400 rounded-2xl flex items-center justify-center mb-4">
                <Headphones className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-semibold mb-2">بوت ذكي 24/7</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                مساعد يجاوب زبائنك تلقائياً بالعربية — ويحوّلهم لواتساب فوراً.
              </p>
            </div>

            <div className="bg-zinc-900/60 p-7 rounded-2xl border border-zinc-800 hover:border-sky-400/40 transition-colors">
              <div className="w-14 h-14 bg-emerald-400/10 text-emerald-400 rounded-2xl flex items-center justify-center mb-4">
                <Star className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-semibold mb-2">تقييمات الزبائن</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                زبائنك يقيّمون متجرك — ابنِ ثقة حقيقية واعرف آراءهم.
              </p>
            </div>

            <div className="bg-zinc-900/60 p-7 rounded-2xl border border-zinc-800 hover:border-sky-400/40 transition-colors">
              <div className="w-14 h-14 bg-emerald-400/10 text-emerald-400 rounded-2xl flex items-center justify-center mb-4">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-semibold mb-2">سلة طلبات ذكية</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                زبائنك يضيفون منتجات للسلة — الطلب يصل لك كامل مع الأسعار والصور.
              </p>
            </div>

            <div className="bg-zinc-900/60 p-7 rounded-2xl border border-zinc-800 hover:border-sky-400/40 transition-colors">
              <div className="w-14 h-14 bg-emerald-400/10 text-emerald-400 rounded-2xl flex items-center justify-center mb-4">
                <Sparkles className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-semibold mb-2">ثيمات قابلة للتخصيص</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                اختر ألوان متجرك وشعاره — ليكون متجرك فريداً بهويتك.
              </p>
            </div>

            <div className="bg-zinc-900/60 p-7 rounded-2xl border border-zinc-800 hover:border-sky-400/40 transition-colors">
              <div className="w-14 h-14 bg-emerald-400/10 text-emerald-400 rounded-2xl flex items-center justify-center mb-4">
                <MessageCircle className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-semibold mb-2">واتساب مباشر</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                تواصل مباشر مع زبائنك — كل شيء عبر واتساب بدون وسطاء.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews */}
      {reviews.length > 0 && (
        <section className="py-20 bg-zinc-900/40 border-t border-zinc-800/60">
          <div className="max-w-5xl mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-3 tracking-tight">
                ماذا يقول عملاؤنا؟
              </h2>
              <p className="text-zinc-400">
                <span className="font-mono text-amber-400">⭐ {average.toFixed(1)}</span>{" "}
                من {reviews.length} {reviews.length === 1 ? "تقييم" : "تقييمات"}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {reviews.map((r: any) => (
                <div
                  key={r.id}
                  className="bg-zinc-900/60 p-5 rounded-2xl border border-zinc-800"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400/20 to-emerald-400/20 border border-sky-400/30 flex items-center justify-center text-sm font-bold text-sky-300 shrink-0">
                      {(r.reviewer_name || "ز").charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-sm text-zinc-100 truncate">
                        {r.reviewer_name || "زائر"}
                      </div>
                      <div className="flex items-center gap-0.5" dir="ltr">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={`w-3 h-3 ${
                              n <= r.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-zinc-700"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap break-words">
                    {r.comment}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Final CTA */}
      <section className="py-20 bg-gradient-to-b from-zinc-950 to-zinc-900 border-t border-zinc-800/60">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
            جاهز لإطلاق متجرك؟
          </h2>
          <p className="text-zinc-400 text-lg mb-8 leading-relaxed">
            انضم إلى التجار السوريين الذين اختاروا Haedr Store —
            <br />
            بدون عمولات، بدون تعقيدات، بدون خبرة تقنية.
          </p>
          <a
            href={WA_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-gradient-to-l from-emerald-400 to-emerald-500 text-zinc-950 font-bold text-xl px-10 py-5 rounded-xl hover:from-emerald-300 hover:to-emerald-400 transition-all shadow-xl"
          >
            <MessageCircle className="w-6 h-6" />
            أنشئ متجرك الآن عبر واتساب
          </a>
          <p className="text-zinc-500 text-sm mt-6">
            سنرد عليك خلال دقائق — وننشئ متجرك في نفس اليوم.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-zinc-950 py-10 text-center border-t border-zinc-900">
        <p className="text-zinc-500 text-sm">
          © {new Date().getFullYear()} HAEDR Store Platform. جميع الحقوق محفوظة.
        </p>
        <div className="mt-4 flex justify-center gap-6 text-xs text-zinc-600">
          <Link href="/" className="hover:text-zinc-400 transition-colors">
            الرئيسية
          </Link>
          <Link href="/stores" className="hover:text-zinc-400 transition-colors">
            دليل المتاجر
          </Link>
          <Link href="/login" className="hover:text-zinc-400 transition-colors">
            دخول التجار
          </Link>
        </div>
      </footer>
    </div>
  );
}
