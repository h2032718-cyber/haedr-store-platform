"use client";
import { useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function VisitorTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const trackVisit = async () => {
      // جلب وقت آخر زيارة من ذاكرة المتصفح
      const lastVisit = localStorage.getItem(`last_visit_${slug}`);
      const now = Date.now();

      // 30 دقيقة = 30 * 60 * 1000 = 1,800,000 مللي ثانية
      if (!lastVisit || now - parseInt(lastVisit) > 1800000) {
        // استدعاء الدالة في قاعدة البيانات
        await supabase.rpc("increment_visitor", { store_slug: slug });
        // حفظ وقت الزيارة الحالية
        localStorage.setItem(`last_visit_${slug}`, now.toString());
      }
    };
    
    trackVisit();
  }, [slug]);

  return null; // هذا المكون لا يظهر أي شيء على الشاشة، يعمل في الخلفية
}
