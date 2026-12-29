"use client";
import { useState } from "react";
import Link from "next/link";
import { LogIn, ShieldCheck, ArrowRight } from "lucide-react";
import { supabase } from "@/lib/supabase";
import ThemeToggle from "@/components/ThemeToggle";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setError("البريد الإلكتروني أو كلمة المرور غير صحيحة");
      setLoading(false);
      return;
    }

    if (!data.user || !data.user.email) {
      setError("حدث خطأ غير متوقع");
      setLoading(false);
      return;
    }

    const loggedInEmail = data.user.email.toLowerCase();

      const params = new URLSearchParams(window.location.search);
      const nextRaw = params.get("next");
      const safeNext = nextRaw && nextRaw.startsWith("/") && !nextRaw.startsWith("//") ? nextRaw : null;

    // Super Admin → /super-admin
    let isSuperAdmin = false;
      try {
        const { data: roleData } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", data.user.id)
          .maybeSingle();
        isSuperAdmin = roleData?.role === "super_admin";
      } catch {}
      if (!isSuperAdmin && loggedInEmail === "haedrsoleman992@gmail.com") isSuperAdmin = true;
      if (isSuperAdmin) {
      window.location.replace(safeNext && safeNext.startsWith("/super-admin") ? safeNext : "/super-admin");
      return;
    }

    // Merchant → ابحث عن متجره بتوجيه إلى /store/[slug]/admin
    try {
      const { data: storeData } = await supabase
        .from("stores")
        .select("slug")
        .or(`owner_user_id.eq.${data.user.id},owner_email.eq.${loggedInEmail}`)
        .maybeSingle();

      const ownAdmin = storeData?.slug ? `/store/${storeData.slug}/admin` : "/admin";
        const target = safeNext && (safeNext === ownAdmin || safeNext === "/admin" || (storeData?.slug && safeNext.startsWith(`/store/${storeData.slug}/admin`))) ? safeNext : ownAdmin;
        window.location.replace(target);
    } catch (err) {
      console.error("Store lookup error:", err);
      setError("حدث خطأ أثناء تحميل المتجر، حاول مرة أخرى");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex items-center justify-center p-4 font-sans" dir="rtl">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-sky-400 transition-colors text-sm"
        >
          <ArrowRight className="w-4 h-4" />
          العودة للرئيسية
        </Link>
          <ThemeToggle />
        </div>

        <div className="bg-zinc-900 p-8 rounded-2xl shadow-xl border border-zinc-800">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-sky-400/10 border border-sky-400/20 flex items-center justify-center text-sky-400 mb-4">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">لوحة الإدارة</h1>
            <p className="text-zinc-400 text-sm mt-2">
              سجّل الدخول لإدارة متجرك من لوحة التحكم
            </p>
          </div>

          {error && (
            <div className="bg-red-950/50 border border-red-900/50 text-red-400 p-3 rounded-lg mb-4 text-sm text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm text-zinc-300 mb-1.5 font-medium">
                البريد الإلكتروني
              </label>
              <input
                required
                type="email"
                dir="ltr"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-50 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400/50 transition"
                placeholder="name@example.com"
              />
            </div>

            <div>
              <label className="block text-sm text-zinc-300 mb-1.5 font-medium">
                كلمة المرور
              </label>
              <input
                required
                type="password"
                dir="ltr"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-50 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400/50 transition"
                placeholder="••••••••"
              />
            </div>

            <button
              disabled={loading}
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-sky-400 text-zinc-950 font-bold text-base p-3 rounded-lg hover:bg-sky-300 transition-colors mt-6 disabled:opacity-50"
            >
              <LogIn className="w-5 h-5" />
              {loading ? "جاري التحقق..." : "تسجيل الدخول"}
            </button>
          </form>
        </div>

        <p className="text-center text-zinc-500 text-xs mt-6">
          منصة HAEDR Store © {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}
