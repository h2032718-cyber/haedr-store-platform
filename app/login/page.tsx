"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError("خطأ: تأكد من البريد الإلكتروني وكلمة المرور.");
      setLoading(false);
    } else if (data.user && data.user.email) {
      const loggedInEmail = data.user.email.toLowerCase();
      
      // التوجيه الذكي: إذا كان يحتوي على haedr و 992 فهو المدير العام
      if (loggedInEmail.includes("haedr") && loggedInEmail.includes("992")) {
        window.location.replace("/super-admin"); 
      } else {
        window.location.replace("/admin"); 
      }
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4" dir="rtl">
      <div className="bg-zinc-900 p-8 rounded-2xl shadow-xl border border-zinc-800 max-w-md w-full">
        <h1 className="text-3xl font-bold text-[#00d2ff] text-center mb-2">بوابة الدخول</h1>
        <p className="text-gray-400 text-center mb-8 text-sm">سجل دخولك للوصول إلى لوحة التحكم</p>
        
        {error && <div className="bg-red-900/50 text-red-400 p-3 rounded-lg mb-4 text-sm text-center">{error}</div>}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">البريد الإلكتروني</label>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white focus:outline-none focus:border-[#00d2ff]" placeholder="name@example.com" />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">كلمة المرور</label>
            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white focus:outline-none focus:border-[#00d2ff]" placeholder="••••••••" />
          </div>
          <button disabled={loading} type="submit" className="w-full bg-[#00ff88] text-black font-bold text-lg p-3 rounded-lg hover:bg-green-400 transition mt-4">
            {loading ? "جاري الدخول..." : "تسجيل الدخول"}
          </button>
        </form>
      </div>
    </div>
  );
}
