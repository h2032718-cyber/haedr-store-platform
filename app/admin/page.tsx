"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, AlertCircle, ArrowRight } from "lucide-react";
import { supabase } from "@/lib/supabase";

/**
 * Legacy /admin route — Smart Redirector
 *
 * يستخدم للتوافق الخلفي فقط.
 * - Super Admin → /super-admin
 * - تاجر بمتجر → /store/[slug]/admin
 * - تاجر بلا متجر → صفحة خطأ
 * - زائر غير مسجّل → /login
 */
export default function LegacyAdminRedirect() {
  const [state, setState] = useState<"loading" | "not_found" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const redirect = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();

        if (!user || !user.email) {
          window.location.replace("/login");
          return;
        }

        const userEmail = user.email.toLowerCase();

        // Super Admin → /super-admin
        if (userEmail === "haedrsoleman992@gmail.com") {
          window.location.replace("/super-admin");
          return;
        }

        // Merchant → find their store
        const { data: storeData } = await supabase
          .from("stores")
          .select("slug")
          .eq("owner_email", userEmail)
          .maybeSingle();

        if (storeData?.slug) {
          window.location.replace(`/store/${storeData.slug}/admin`);
          return;
        }

        // No store linked
        setState("not_found");
        setErrorMessage("لم يتم العثور على متجر مرتبط بحسابك. تواصل مع الإدارة.");
      } catch (err) {
        console.error("Legacy admin redirect error:", err);
        setState("error");
        setErrorMessage("حدث خطأ أثناء التحقق من الحساب. حاول تحديث الصفحة.");
      }
    };

    redirect();
  }, []);

  if (state === "loading") {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col items-center justify-center gap-3 font-sans" dir="rtl">
        <Loader2 className="w-8 h-8 text-sky-400 animate-spin" />
        <p className="text-zinc-400 text-sm">جاري تحويلك إلى لوحة متجرك...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col items-center justify-center p-6 text-center font-sans" dir="rtl">
      <div className="bg-rose-950/30 border border-rose-900/50 p-8 rounded-2xl max-w-md w-full space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-400 mx-auto" />
        <h1 className="text-xl font-bold text-rose-400">
          {state === "not_found" ? "لا يوجد متجر مرتبط" : "حدث خطأ"}
        </h1>
        <p className="text-zinc-300 text-sm">{errorMessage}</p>
        <div className="flex flex-col gap-2 pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-1.5 text-sky-400 hover:underline text-sm"
          >
            <ArrowRight className="w-4 h-4" />
            العودة للرئيسية
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-1.5 text-zinc-400 hover:text-white text-sm"
          >
            تسجيل الدخول بحساب آخر
          </Link>
        </div>
      </div>
    </div>
  );
}
