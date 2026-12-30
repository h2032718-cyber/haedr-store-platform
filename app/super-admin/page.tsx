"use client";
import ThemeToggle from "@/components/ThemeToggle";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Crown, Store, Palette, Globe, LogOut, Pencil, ExternalLink,
  Loader2, AlertCircle, X, RefreshCw, Ban, CheckCircle2, Bell, Calendar, Clock, Send, Trash2, KeyRound
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { validateImageFile } from "@/lib/validateImage";
import { useUI } from "@/components/UIProvider";
import { normalizeWhatsApp } from "@/lib/phone";

export default function SuperAdminPage() {
  const [status, setStatus] = useState<"loading" | "authorized" | "unauthorized">("loading");
  const [currentEmail, setCurrentEmail] = useState("");
  const [stores, setStores] = useState<any[]>([]);

  const [editingStore, setEditingStore] = useState<any>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [description, setDescription] = useState("");
  const [facebookUrl, setFacebookUrl] = useState("");
  const [telegramUrl, setTelegramUrl] = useState("");
  const [waChannelUrl, setWaChannelUrl] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [primaryColor, setPrimaryColor] = useState("#38bdf8");
  const [secondaryColor, setSecondaryColor] = useState("#34d399");
  const [backgroundColor, setBackgroundColor] = useState("#09090b");
  const [message, setMessage] = useState("");
  const [loadingForm, setLoadingForm] = useState(false);

  const [heroTitle, setHeroTitle] = useState("");
  const [heroSubtitle, setHeroSubtitle] = useState("");
  const [heroImageFile, setHeroImageFile] = useState<File | null>(null);
  const [currentHeroImage, setCurrentHeroImage] = useState("");
  const [settingsMessage, setSettingsMessage] = useState("");
  const [loadingSettings, setLoadingSettings] = useState(false);
  const ui = useUI();
  const [subBusy, setSubBusy] = useState<Record<string, boolean>>({});
  const [renewTarget, setRenewTarget] = useState<any>(null);
  const [renewDays, setRenewDays] = useState("30");
  const [password, setPassword] = useState("");
  const [subscriptionDays, setSubscriptionDays] = useState("30");
  const [createdResult, setCreatedResult] = useState<any>(null);
  const [resetTarget, setResetTarget] = useState<any>(null);
  const [resetPassword, setResetPassword] = useState("");
  const [resetBusy, setResetBusy] = useState(false);
  const [resetResult, setResetResult] = useState<any>(null);

  const fetchStores = async () => {
    const { data } = await supabase
      .from("stores")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setStores(data);
  };

  const fetchSettings = async () => {
    const { data } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    if (data) {
      setHeroTitle(data.hero_title || "");
      setHeroSubtitle(data.hero_subtitle || "");
      setCurrentHeroImage(data.hero_image_url || "");
    }
  };

  const getDaysLeft = (dateStr: string | null | undefined): number | null => {
    if (!dateStr) return null;
    const end = new Date(dateStr + "T23:59:59");
    const now = new Date();
    return Math.floor((end.getTime() - now.getTime()) / 86400000);
  };

  const formatDate = (d: Date): string => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + dd;
  };

  const handleRenewStore = async (store: any, days: number = 30) => {
    setSubBusy((p) => ({ ...p, [store.id]: true }));
    try {
      const prevEnd = store.subscription_end;
      const now = new Date();
      let startFrom = now;
      if (prevEnd) {
        const prevDate = new Date(prevEnd + "T00:00:00");
        if (prevDate > now) startFrom = prevDate;
      }
      const newEnd = new Date(startFrom);
      newEnd.setDate(newEnd.getDate() + days);
      const newEndStr = formatDate(newEnd);

      const { error: updErr } = await supabase
        .from("stores")
        .update({ subscription_end: newEndStr, subscription_status: "active" })
        .eq("id", store.id);
      if (updErr) throw updErr;

      const { data: { user } } = await supabase.auth.getUser();
      await supabase.from("subscription_history").insert({
        store_id: store.id,
        action: "renewed",
        days_added: days,
        previous_end: prevEnd || null,
        new_end: newEndStr,
        performed_by: user?.id || null,
      });

      ui.success("تم تجديد اشتراك متجر \"" + store.name + "\" حتى " + newEndStr);
      await fetchStores();
    } catch (e: any) {
      ui.error("فشل التجديد: " + (e?.message || "خطأ غير معروف"));
    } finally {
      setSubBusy((p) => ({ ...p, [store.id]: false }));
    }
  };

  const handleSuspendStore = async (store: any) => {
    const ok = await ui.confirm({
      title: "إيقاف المتجر",
      message: "هل أنت متأكد من إيقاف متجر \"" + store.name + "\"؟ لن يتمكن الزبائن من الطلب حتى إعادة التفعيل.",
      confirmText: "إيقاف",
      danger: true,
    });
    if (!ok) return;
    setSubBusy((p) => ({ ...p, [store.id]: true }));
    try {
      const { error } = await supabase
        .from("stores")
        .update({ subscription_status: "suspended" })
        .eq("id", store.id);
      if (error) throw error;

      const { data: { user } } = await supabase.auth.getUser();
      await supabase.from("subscription_history").insert({
        store_id: store.id,
        action: "suspended",
        performed_by: user?.id || null,
      });

      ui.success("تم إيقاف متجر \"" + store.name + "\"");
      await fetchStores();
    } catch (e: any) {
      ui.error("فشل الإيقاف: " + (e?.message || "خطأ غير معروف"));
    } finally {
      setSubBusy((p) => ({ ...p, [store.id]: false }));
    }
  };

  const handleActivateStore = async (store: any) => {
    setSubBusy((p) => ({ ...p, [store.id]: true }));
    try {
      const { error } = await supabase
        .from("stores")
        .update({ subscription_status: "active" })
        .eq("id", store.id);
      if (error) throw error;

      const { data: { user } } = await supabase.auth.getUser();
      await supabase.from("subscription_history").insert({
        store_id: store.id,
        action: "activated",
        performed_by: user?.id || null,
      });

      ui.success("تم تفعيل متجر \"" + store.name + "\"");
      await fetchStores();
    } catch (e: any) {
      ui.error("فشل التفعيل: " + (e?.message || "خطأ غير معروف"));
    } finally {
      setSubBusy((p) => ({ ...p, [store.id]: false }));
    }
  };

  const handleRemindWhatsApp = (store: any) => {
    const phone = normalizeWhatsApp(store.owner_whatsapp);
    if (!phone) {
      ui.error("لا يوجد رقم واتساب لهذا المتجر");
      return;
    }
    const endDate = store.subscription_end || "";
    const daysLeft = getDaysLeft(store.subscription_end);
    const msg = daysLeft !== null && daysLeft >= 0
      ? "مرحباً " + store.name + " 👋\nنود تذكيركم بأن اشتراك متجركم في منصة HAEDR سينتهي بتاريخ " + endDate + " (متبقي " + daysLeft + " يوم).\nيرجى التجديد لضمان استمرار عمل المتجر دون انقطاع.\nشكراً لثقتكم 🌟"
      : "مرحباً " + store.name + " 👋\nانتهى اشتراك متجركم في منصة HAEDR بتاريخ " + endDate + ".\nيرجى التجديد لاستعادة عمل المتجر.\nشكراً 🌟";
    window.open("https://wa.me/" + phone + "?text=" + encodeURIComponent(msg), "_blank");
  };


  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user && user.email) {
          setCurrentEmail(user.email);
          const email = user.email.toLowerCase();
        let isSuperAdmin = false;
        try {
          const { data: roleData } = await supabase
            .from("user_roles")
            .select("role")
            .eq("user_id", user.id)
            .maybeSingle();
          isSuperAdmin = roleData?.role === "super_admin";
        } catch {}
        if (!isSuperAdmin && email === "haedrsoleman992@gmail.com") isSuperAdmin = true;
          if (isSuperAdmin) {
            setStatus("authorized");
            await fetchStores();
            await fetchSettings();
          } else {
            setStatus("unauthorized");
          }
        } else {
          window.location.replace("/login");
        }
      } catch (err) {
        console.error("Auth error:", err);
        window.location.replace("/login");
      }
    };
    checkAuth();
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingSettings(true);
    setSettingsMessage("");
    let imageUrl = currentHeroImage;

    if (heroImageFile) {
      const imgErr = validateImageFile(heroImageFile);
      if (imgErr) {
        setSettingsMessage("❌ " + imgErr);
        setLoadingSettings(false);
        return;
      }
      const fileExt = heroImageFile.name.split(".").pop();
      const fileName = `hero-${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from("logos")
        .upload(fileName, heroImageFile);

      if (uploadError) {
        setSettingsMessage("خطأ في الرفع: " + uploadError.message);
        setLoadingSettings(false);
        return;
      }

      const { data: urlData } = supabase.storage
        .from("logos")
        .getPublicUrl(fileName);
      imageUrl = urlData.publicUrl;
    }

    const { error } = await supabase
      .from("site_settings")
      .update({
        hero_title: heroTitle,
        hero_subtitle: heroSubtitle,
        hero_image_url: imageUrl,
      })
      .eq("id", 1);

    if (error) setSettingsMessage("خطأ في الحفظ: " + error.message);
    else {
      setSettingsMessage("✅ تم حفظ الإعدادات بنجاح");
      setCurrentHeroImage(imageUrl);
      setHeroImageFile(null);
    }
    setLoadingSettings(false);
  };

  const handleEditClick = (store: any) => {
    setEditingStore(store);
    setName(store.name || "");
    setSlug(store.slug || "");
    setOwnerEmail(store.owner_email || "");
    setWhatsapp(store.owner_whatsapp || "");
    setDescription(store.description || "");
    setFacebookUrl(store.facebook_url || "");
    setTelegramUrl(store.telegram_url || "");
    setWaChannelUrl(store.whatsapp_channel_url || "");
    setPrimaryColor(store.primary_color || "#38bdf8");
    setSecondaryColor(store.secondary_color || "#34d399");
    setBackgroundColor(store.background_color || "#09090b");
    setLogoFile(null);
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditingStore(null);
    setName("");
    setSlug("");
    setOwnerEmail("");
    setWhatsapp("");
    setDescription("");
    setFacebookUrl("");
    setTelegramUrl("");
    setWaChannelUrl("");
    setLogoFile(null);
    setPrimaryColor("#38bdf8");
    setSecondaryColor("#34d399");
    setBackgroundColor("#09090b");
    setPassword("");
    setMessage("");
  };

  const handleSaveStore = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingForm(true);
    setMessage("");

    const cleanSlug = slug.trim().toLowerCase().replace(/\s+/g, "-");
    let logoUrl = editingStore ? editingStore.logo_url : "";

    if (logoFile) {
      const imgErr = validateImageFile(logoFile);
      if (imgErr) {
        setMessage("❌ " + imgErr);
        setLoadingForm(false);
        return;
      }
      const fileExt = logoFile.name.split(".").pop();
      const fileName = `logo-${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from("logos")
        .upload(fileName, logoFile);
      if (uploadError) {
        setMessage("خطأ في رفع الشعار: " + uploadError.message);
        setLoadingForm(false);
        return;
      }
      const { data: urlData } = supabase.storage
        .from("logos")
        .getPublicUrl(fileName);
      logoUrl = urlData.publicUrl;
    }

    const storeData = {
      name,
      slug: cleanSlug,
      owner_email: ownerEmail.trim().toLowerCase(),
      owner_whatsapp: whatsapp,
      description,
      facebook_url: facebookUrl || null,
      telegram_url: telegramUrl || null,
      whatsapp_channel_url: waChannelUrl || null,
      logo_url: logoUrl || null,
      primary_color: primaryColor,
      secondary_color: secondaryColor,
      background_color: backgroundColor,
    };

    let error;
    if (editingStore) {
      const { error: uErr } = await supabase
        .from("stores")
        .update(storeData)
        .eq("id", editingStore.id);
      error = uErr;
    } else {
      if (!password || password.length < 8) {
        setMessage("كلمة المرور مطلوبة (8 أحرف على الأقل)");
        setLoadingForm(false);
        return;
      }
      const res = await fetch("/api/super-admin/create-merchant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...storeData,
          password,
          subscription_days: parseInt(subscriptionDays, 10) || 30,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "فشل الإنشاء");
        setLoadingForm(false);
        return;
      }
      setCreatedResult(data);
      setMessage("");
      handleCancelEdit();
      await fetchStores();
      setLoadingForm(false);
      return;
    }

    if (error) setMessage("خطأ: " + error.message);
    else {
      setMessage(editingStore ? "✅ تم تحديث المتجر بنجاح" : "✅ تم إنشاء المتجر بنجاح");
      handleCancelEdit();
      await fetchStores();
    }
    setLoadingForm(false);
  };

    const handleDeleteStore = async (store: any) => {
    const ok = await ui.confirm({
      title: "حذف المتجر نهائياً",
      message: `هل أنت متأكد من حذف متجر "${store.name}"؟ سيتم حذف جميع المنتجات والطلبات وحساب التاجر نهائياً ولا يمكن التراجع.`,
      confirmText: "حذف نهائي",
      cancelText: "إلغاء",
      danger: true,
    });
    if (!ok) return;
    setSubBusy((prev) => ({ ...prev, [store.id]: true }));
    try {
      const res = await fetch("/api/super-admin/delete-merchant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ store_id: store.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        ui.error(data.error || "فشل حذف المتجر");
        return;
      }
      ui.success(`تم حذف المتجر "${store.name}" بنجاح`);
      await fetchStores();
    } catch (e: any) {
      ui.error(e?.message || "خطأ غير متوقع");
    } finally {
      setSubBusy((prev) => ({ ...prev, [store.id]: false }));
    }
  };
  const handleResetPasswordClick = (store: any) => {
    setResetTarget(store);
    setResetPassword("");
    setResetResult(null);
  };

  const handleConfirmResetPassword = async () => {
    if (!resetTarget) return;
    if (!resetPassword || resetPassword.length < 8) {
      ui.error("كلمة المرور يجب أن تكون 8 أحرف على الأقل");
      return;
    }
    setResetBusy(true);
    try {
      const res = await fetch("/api/super-admin/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ store_id: resetTarget.id, new_password: resetPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        ui.error(data.error || "فشل تعيين كلمة المرور");
        return;
      }
      setResetResult(data);
      ui.success("تم تعيين كلمة المرور الجديدة بنجاح");
    } catch (e: any) {
      ui.error(e?.message || "خطأ غير متوقع");
    } finally {
      setResetBusy(false);
    }
  };



  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.replace("/login");
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col items-center justify-center gap-3 font-sans" dir="rtl">
        <Loader2 className="w-8 h-8 text-sky-400 animate-spin" />
        <p className="text-zinc-400 text-sm">جاري التحقق من الصلاحيات...</p>
      </div>
    );
  }

  if (status === "unauthorized") {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-50 flex items-center justify-center p-6 font-sans" dir="rtl">
        <div className="bg-rose-950/30 border border-rose-900/50 p-8 rounded-2xl text-center max-w-sm w-full">
          <AlertCircle className="w-12 h-12 text-rose-400 mx-auto mb-3" />
          <h1 className="text-lg font-bold text-rose-400">غير مصرح لك بالدخول</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 p-4 md:p-8 font-sans" dir="rtl">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="border-b border-zinc-800 pb-5 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400">
              <Crown className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight">لوحة المدير العام</h1>
              <p className="text-zinc-400 text-sm mt-0.5" dir="ltr">{currentEmail}</p>
            </div>
          </div>
          <ThemeToggle />
        </div>

        {/* Hero Settings */}
        <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-amber-400">
            <Palette className="w-5 h-5" />
            إعدادات الواجهة التعريفية
          </h2>

          {settingsMessage && (
            <div
              className={`p-3 mb-4 rounded-lg text-sm border break-words ${
                settingsMessage.includes("✅")
                  ? "bg-emerald-950/40 border-emerald-900/50 text-emerald-400"
                  : "bg-rose-950/40 border-rose-900/50 text-rose-400"
              }`}
            >
              {settingsMessage}
            </div>
          )}

          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-zinc-300 mb-1.5 font-medium">عنوان الواجهة</label>
                <input
                  type="text"
                  value={heroTitle}
                  onChange={(e) => setHeroTitle(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-50 focus:outline-none focus:border-sky-400"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-300 mb-1.5 font-medium">صورة الواجهة (رفع)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setHeroImageFile(e.target.files?.[0] || null)}
                  className="w-full text-sm text-zinc-400 file:bg-amber-400/10 file:text-amber-400 file:border file:border-amber-400/20 file:rounded-lg file:px-4 file:py-1.5 file:text-xs hover:file:bg-amber-400/20 cursor-pointer"
                />
              </div>
            </div>

            <div className="p-4 border border-zinc-800 rounded-xl bg-zinc-950/50 flex flex-col items-center">
              <p className="text-xs text-zinc-400 mb-2">الصورة الحالية للواجهة:</p>
              {currentHeroImage ? (
                <img
                  src={currentHeroImage}
                  alt="Hero Preview"
                  className="h-32 object-contain rounded-lg border border-zinc-800"
                />
              ) : (
                <p className="text-xs text-rose-400">لا توجد صورة حالياً</p>
              )}
            </div>

            <div>
              <label className="block text-sm text-zinc-300 mb-1.5 font-medium">الوصف</label>
              <textarea
                value={heroSubtitle}
                onChange={(e) => setHeroSubtitle(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 h-20 text-zinc-50 focus:outline-none focus:border-sky-400"
              />
            </div>

            <button
              disabled={loadingSettings}
              type="submit"
              className="w-full bg-amber-400 text-zinc-950 font-bold p-2.5 rounded-lg hover:bg-amber-300 transition-colors disabled:opacity-50"
            >
              {loadingSettings ? "جاري الحفظ..." : "حفظ التعديلات"}
            </button>
          </form>
        </div>

        {/* Store Form */}
        <div className={`p-6 rounded-2xl border transition-colors ${editingStore ? "border-sky-400/50 bg-sky-400/5" : "border-zinc-800 bg-zinc-900"}`}>
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-lg font-semibold flex items-center gap-2 text-sky-400">
              <Store className="w-5 h-5" />
              {editingStore ? `تعديل المتجر: ${editingStore.name}` : "إنشاء متجر جديد"}
            </h2>
            {editingStore && (
              <button
                onClick={handleCancelEdit}
                className="flex items-center gap-1 text-xs text-rose-400 hover:underline"
              >
                <X className="w-3.5 h-3.5" />
                إلغاء التعديل
              </button>
            )}
          </div>

          {message && (
            <div
              className={`p-3 mb-4 rounded-lg text-sm border ${
                message.includes("✅")
                  ? "bg-emerald-950/40 border-emerald-900/50 text-emerald-400"
                  : "bg-rose-950/40 border-rose-900/50 text-rose-400"
              }`}
            >
              {message}
            </div>
          )}

          {createdResult && (
            <div className="p-5 mb-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-emerald-400 font-bold flex items-center gap-2 text-sm">
                  <CheckCircle2 className="w-5 h-5" />
                  تم إنشاء المتجر بنجاح وتسليمه للتاجر
                </h3>
                <button type="button" onClick={() => setCreatedResult(null)} className="text-zinc-400 hover:text-zinc-200">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2 bg-zinc-950/60 rounded-lg p-2 border border-zinc-800">
                  <span className="text-zinc-400 shrink-0">رابط المتجر</span>
                  <a href={`https://${createdResult.slug}.haedrstore.com`} target="_blank" rel="noreferrer" className="text-sky-400 hover:underline font-mono truncate" dir="ltr">https://{createdResult.slug}.haedrstore.com</a>
                </div>
                <div className="flex items-center justify-between gap-2 bg-zinc-950/60 rounded-lg p-2 border border-zinc-800">
                  <span className="text-zinc-400 shrink-0">لوحة التحكم</span>
                  <a href={`https://${createdResult.slug}.haedrstore.com/admin`} target="_blank" rel="noreferrer" className="text-sky-400 hover:underline font-mono truncate" dir="ltr">https://{createdResult.slug}.haedrstore.com/admin</a>
                </div>
                <div className="flex items-center justify-between gap-2 bg-zinc-950/60 rounded-lg p-2 border border-zinc-800">
                  <span className="text-zinc-400 shrink-0">البريد</span>
                  <span className="font-mono text-zinc-50 truncate" dir="ltr">{createdResult.owner_email}</span>
                </div>
                <div className="flex items-center justify-between gap-2 bg-zinc-950/60 rounded-lg p-2 border border-zinc-800">
                  <span className="text-zinc-400 shrink-0">كلمة المرور</span>
                  <span className="font-mono text-emerald-400 truncate" dir="ltr">{createdResult.password}</span>
                </div>
                <div className="flex items-center justify-between gap-2 bg-zinc-950/60 rounded-lg p-2 border border-zinc-800">
                  <span className="text-zinc-400 shrink-0">الاشتراك</span>
                  <span className="text-zinc-50">{createdResult.subscription_days} يوم</span>
                </div>
              </div>
              <a
                href={(() => {
                  const digits = String(createdResult.owner_whatsapp || "").replace(/\D/g, "");
                  let phone = digits;
                  if (phone.startsWith("0")) phone = "963" + phone.slice(1);
                  else if (phone.length === 9 && phone.startsWith("9")) phone = "963" + phone;
                  const message =
                    "أهلاً وسهلاً بك في منصة Haedr Store 🌟\n\n" +
                    "متجرك جاهز الآن بالكامل!\n\n" +
                    "🔗 رابط المتجر:\nhttps://" + createdResult.slug + ".haedrstore.com\n\n" +
                    "🔐 لوحة التحكم:\nhttps://" + createdResult.slug + ".haedrstore.com/admin\n\n" +
                    "📧 البريد الإلكتروني:\n" + createdResult.owner_email + "\n\n" +
                    "🔑 كلمة المرور المؤقتة:\n" + createdResult.password + "\n\n" +
                    "📅 مدة الاشتراك: " + createdResult.subscription_days + " يوم\n\n" +
                    "📌 خطوات البدء:\n" +
                    "1) افتح رابط لوحة التحكم أعلاه\n" +
                    "2) سجّل الدخول بالبريد وكلمة المرور\n" +
                    "3) أضف منتجاتك وأقسامك من لوحة التحكم\n" +
                    "4) ننصح بتغيير كلمة المرور بعد أول دخول\n\n" +
                    "💡 نصائح مهمة:\n" +
                    "• اعمل دائماً من نطاق متجرك الفرعي\n" +
                    "• كل طلب جديد يظهر تلقائياً في لوحة التحكم\n" +
                    "• العملاء يتصفحون متجرك على الرابط أعلاه\n\n" +
                    "بالتوفيق 🚀\n" +
                    "Haedr Store Platform";
                  return phone ? "https://wa.me/" + phone + "?text=" + encodeURIComponent(message) : "#";
                })()}
                target="_blank"
                rel="noreferrer"
                className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-xl font-bold transition text-sm ${
                  createdResult.owner_whatsapp
                    ? "bg-emerald-500 hover:bg-emerald-400 text-emerald-950"
                    : "bg-zinc-800 text-zinc-500 pointer-events-none"
                }`}
              >
                <Send className="w-4 h-4" />
                إرسال البيانات عبر واتساب
              </a>
              {!createdResult.owner_whatsapp && (
                <p className="text-xs text-amber-400 text-center">لم يُدخل رقم واتساب — أضفه لاحقاً من إعدادات المتجر</p>
              )}
            </div>
          )}

          <form onSubmit={handleSaveStore} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-50 focus:outline-none focus:border-sky-400"
                placeholder="اسم المتجر"
              />
              <input
                required
                type="text"
                dir="ltr"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-50 focus:outline-none focus:border-sky-400"
                placeholder="my-store-slug"
              />
              <input
                required
                type="email"
                dir="ltr"
                value={ownerEmail}
                onChange={(e) => setOwnerEmail(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-50 focus:outline-none focus:border-sky-400"
                placeholder="owner@example.com"
              />
              <input
                required
                type="text"
                dir="ltr"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-50 focus:outline-none focus:border-sky-400"
                placeholder="WhatsApp number"
              />
          {!editingStore && (
            <>
              <div className="relative">
                <input
                  required
                  type="text"
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 pl-16 text-zinc-50 focus:outline-none focus:border-sky-400 font-mono text-sm"
                  placeholder="كلمة مرور (8+)"
                />
                <button
                  type="button"
                  onClick={() => {
                    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
                    let pw = "";
                    for (let i = 0; i < 10; i++) pw += chars[Math.floor(Math.random() * chars.length)];
                    setPassword(pw + "@A1");
                  }}
                  className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[10px] bg-sky-400/15 text-sky-400 border border-sky-400/30 rounded px-2 py-1 hover:bg-sky-400/25"
                >
                  توليد
                </button>
              </div>
              <select
                value={subscriptionDays}
                onChange={(e) => setSubscriptionDays(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-50 focus:outline-none focus:border-sky-400"
              >
                <option value="7">الاشتراك: 7 أيام</option>
                <option value="14">الاشتراك: 14 يوم</option>
                <option value="30">الاشتراك: 30 يوم</option>
                <option value="60">الاشتراك: 60 يوم</option>
                <option value="90">الاشتراك: 90 يوم</option>
                <option value="365">الاشتراك: 365 يوم</option>
              </select>
            </>
          )}
            </div>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-50 h-20 focus:outline-none focus:border-sky-400"
              placeholder="وصف المتجر..."
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="url"
                dir="ltr"
                value={facebookUrl}
                onChange={(e) => setFacebookUrl(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-zinc-50 focus:outline-none focus:border-sky-400"
                placeholder="رابط فيسبوك"
              />
              <input
                type="url"
                dir="ltr"
                value={telegramUrl}
                onChange={(e) => setTelegramUrl(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-zinc-50 focus:outline-none focus:border-sky-400"
                placeholder="رابط تيليغرام"
              />
              <input
                type="url"
                dir="ltr"
                value={waChannelUrl}
                onChange={(e) => setWaChannelUrl(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-zinc-50 focus:outline-none focus:border-sky-400"
                placeholder="رابط قناة واتساب"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end border-t border-zinc-800 pt-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">
                  الشعار {editingStore && "(اتركه فارغاً للإبقاء على الحالي)"}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-zinc-400 file:bg-sky-400/10 file:text-sky-400 file:border file:border-sky-400/20 file:rounded-lg file:px-3 file:py-1.5 hover:file:bg-sky-400/20 cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">اللون الأساسي</label>
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-full h-10 rounded-lg cursor-pointer bg-transparent border-0"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">اللون الثانوي</label>
                <input
                  type="color"
                  value={secondaryColor}
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  className="w-full h-10 rounded-lg cursor-pointer bg-transparent border-0"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">لون الخلفية</label>
                <input
                  type="color"
                  value={backgroundColor}
                  onChange={(e) => setBackgroundColor(e.target.value)}
                  className="w-full h-10 rounded-lg cursor-pointer bg-transparent border-0"
                />
              </div>
            </div>

            <button
              disabled={loadingForm}
              type="submit"
              className="w-full bg-sky-400 text-zinc-950 font-bold text-base p-3 rounded-lg hover:bg-sky-300 transition-colors disabled:opacity-50 mt-2"
            >
              {loadingForm ? "جاري الحفظ..." : editingStore ? "تحديث المتجر" : "إنشاء المتجر"}
            </button>
          </form>
        </div>

        {/* Subscription Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold font-mono text-emerald-400">
              {stores.filter((s) => s.subscription_status === "active" && ((getDaysLeft(s.subscription_end) ?? 0) > 7)).length}
            </p>
            <p className="text-xs text-zinc-400 mt-1">نشط</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold font-mono text-amber-400">
              {stores.filter((s) => {
                if (s.subscription_status === "suspended") return false;
                const d = getDaysLeft(s.subscription_end);
                return d !== null && d >= 0 && d <= 7;
              }).length}
            </p>
            <p className="text-xs text-zinc-400 mt-1">قرب الانتهاء</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold font-mono text-rose-400">
              {stores.filter((s) => s.subscription_status !== "suspended" && ((getDaysLeft(s.subscription_end) ?? 0) < 0)).length}
            </p>
            <p className="text-xs text-zinc-400 mt-1">منتهي</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold font-mono text-rose-400">
              {stores.filter((s) => s.subscription_status === "suspended").length}
            </p>
            <p className="text-xs text-zinc-400 mt-1">موقوف</p>
          </div>
        </div>

        {/* Stores List */}
        <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-emerald-400">
            <Globe className="w-5 h-5" />
            المتاجر المسجلة
            <span className="text-xs bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full font-mono">
              {stores.length}
            </span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stores.map((store) => {
              const daysLeft = getDaysLeft(store.subscription_end);
              const isSuspended = store.subscription_status === "suspended";
              const isExpired = !isSuspended && daysLeft !== null && daysLeft < 0;
              const isExpiringSoon = !isSuspended && daysLeft !== null && daysLeft >= 0 && daysLeft <= 7;
              const isBusy = !!subBusy[store.id];
              return (
                <div
                  key={store.id}
                  className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {store.logo_url ? (
                        <img
                          src={store.logo_url}
                          alt="logo"
                          className="w-12 h-12 rounded-full object-cover border-2 shrink-0"
                          style={{ borderColor: store.primary_color || "#38bdf8" }}
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center shrink-0">
                          <Store className="w-5 h-5 text-zinc-500" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="font-semibold truncate">{store.name}</h3>
                        <p className="text-xs text-zinc-400 truncate" dir="ltr">/{store.slug}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 items-center shrink-0">
                      <Link
                        href={`/store/${store.slug}`}
                        target="_blank"
                        className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-sky-400 hover:border-sky-400/50 transition-colors"
                        title="زيارة"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleEditClick(store)}
                        className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-amber-400 hover:border-amber-400/50 transition-colors"
                        title="تعديل"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap text-xs">
                    {isSuspended ? (
                      <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/40 flex items-center gap-1">
                        <Ban className="w-3 h-3" /> موقوف
                      </span>
                    ) : isExpired ? (
                      <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/40 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> منتهي منذ {Math.abs(daysLeft ?? 0)} يوم
                      </span>
                    ) : isExpiringSoon ? (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/40 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {daysLeft === 0 ? "ينتهي اليوم" : "متبقي " + daysLeft + " يوم"}
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/40 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> نشط
                      </span>
                    )}
                    <span className="text-zinc-500 font-mono flex items-center gap-1" dir="ltr">
                      <Calendar className="w-3 h-3" />
                      {store.subscription_end || "—"}
                    </span>
                  </div>

                  <div className="flex gap-2 flex-wrap">
                    <button
                      onClick={() => { setRenewDays("30"); setRenewTarget(store); }}
                      disabled={isBusy}
                      className="flex-1 min-w-[110px] flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/15 border border-sky-500/40 text-sky-400 text-xs font-semibold hover:bg-sky-500/25 transition disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isBusy ? "animate-spin" : ""}`} />
                      تجديد
                    </button>
                    {isSuspended ? (
                      <button
                        onClick={() => handleActivateStore(store)}
                        disabled={isBusy}
                        className="flex-1 min-w-[110px] flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-xs font-semibold hover:bg-emerald-500/25 transition disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        تفعيل
                      </button>
                    ) : (
                      <button
                        onClick={() => handleSuspendStore(store)}
                        disabled={isBusy}
                        className="flex-1 min-w-[110px] flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-400 text-xs font-semibold hover:bg-rose-500/25 transition disabled:opacity-50"
                      >
                        <Ban className="w-3.5 h-3.5" />
                        إيقاف
                      </button>
                    )}
                    <button
                      onClick={() => handleRemindWhatsApp(store)}
                      className="flex-1 min-w-[110px] flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold hover:bg-emerald-500/20 transition"
                    >
                      <Bell className="w-3.5 h-3.5" />
                      تذكير واتساب
                    </button>

            <button
              onClick={() => handleResetPasswordClick(store)}
              disabled={isBusy}
              className="flex-1 min-w-[110px] flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/10 border border-sky-500/30 text-sky-400 text-xs font-semibold hover:bg-sky-500/25 transition disabled:opacity-50"
            >
              <KeyRound className="w-3.5 h-3.5" />
              كلمة المرور
            </button>
            <button
              onClick={() => handleDeleteStore(store)}
              disabled={isBusy}
              className="flex-1 min-w-[110px] flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold hover:bg-rose-500/25 transition disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              حذف المتجر
            </button>
                  </div>
                </div>
              );
            })}
            {stores.length === 0 && (
              <p className="col-span-full text-zinc-500 text-sm text-center py-6">
                لا يوجد متاجر مسجلة بعد.
              </p>
            )}
          </div>
        </div>


        {renewTarget && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4" dir="rtl">
            <div className="absolute inset-0 bg-black/60" onClick={() => setRenewTarget(null)} />
            <div className="relative w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4 shadow-2xl">
              <h3 className="font-bold text-lg">تجديد اشتراك "{renewTarget.name}"</h3>
              <p className="text-xs text-zinc-400">اختر مدة جاهزة أو أدخل عدد الأيام</p>
              <div className="flex flex-wrap gap-2">
                {[5,7,14,30,60,90].map((d) => (
                  <button key={d} type="button" onClick={() => setRenewDays(String(d))} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${renewDays === String(d) ? "bg-sky-500/20 border-sky-400 text-sky-300" : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-600"}`}>{d} يوم</button>
                ))}
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">عدد الأيام</label>
                <input type="number" min={1} dir="ltr" value={renewDays} onChange={(e) => setRenewDays(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-50 focus:outline-none focus:border-sky-400" />
              </div>
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setRenewTarget(null)} className="px-4 py-2 rounded-lg text-sm font-semibold bg-zinc-800 text-zinc-200 hover:bg-zinc-700 transition">إلغاء</button>
                <button type="button" onClick={() => { const n = parseInt(renewDays); if (!n || n <= 0) { ui.error("أدخل عدد أيام صحيحاً"); return; } const st = renewTarget; setRenewTarget(null); handleRenewStore(st, n); }} className="px-4 py-2 rounded-lg text-sm font-semibold bg-sky-400 text-zinc-950 hover:bg-sky-300 transition">تجديد</button>
              </div>
            </div>
          </div>
        )}

      {resetTarget && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4" dir="rtl">
          <div className="absolute inset-0 bg-black/60" onClick={() => { if (!resetBusy) { setResetTarget(null); setResetResult(null); } }} />
          <div className="relative w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4 shadow-2xl">
            <h3 className="font-bold text-lg">إعادة تعيين كلمة المرور</h3>
            <p className="text-xs text-zinc-400 truncate">{resetTarget.name} — <span dir="ltr">{resetTarget.owner_email}</span></p>
            {resetResult ? (
              <>
                <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-xs space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-zinc-400">كلمة المرور الجديدة</span>
                    <span className="font-mono text-emerald-400" dir="ltr">{resetResult.password}</span>
                  </div>
                </div>
                <a
                  href={(() => {
                    const digits = String(resetResult.owner_whatsapp || "").replace(/\D/g, "");
                    let phone = digits;
                    if (phone.startsWith("0")) phone = "963" + phone.slice(1);
                    else if (phone.length === 9 && phone.startsWith("9")) phone = "963" + phone;
                    const message =
                      "أهلاً بك في منصة Haedr Store 🌟\n\n" +
                      "تم إعادة تعيين كلمة المرور لمتجرك.\n\n" +
                      "🔗 رابط المتجر:\nhttps://" + resetResult.slug + ".haedrstore.com\n\n" +
                      "🔐 لوحة التحكم:\nhttps://" + resetResult.slug + ".haedrstore.com/admin\n\n" +
                      "📧 البريد الإلكتروني:\n" + resetResult.owner_email + "\n\n" +
                      "🔑 كلمة المرور الجديدة:\n" + resetResult.password + "\n\n" +
                      "💡 ننصحك بتغييرها بعد أول دخول.\n\n" +
                      "Haedr Store Platform";
                    return phone ? "https://wa.me/" + phone + "?text=" + encodeURIComponent(message) : "#";
                  })()}
                  target="_blank"
                  rel="noreferrer"
                  className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-xl font-bold transition text-sm ${
                    resetResult.owner_whatsapp
                      ? "bg-emerald-500 hover:bg-emerald-400 text-emerald-950"
                      : "bg-zinc-800 text-zinc-500 pointer-events-none"
                  }`}
                >
                  <Send className="w-4 h-4" />
                  إرسال عبر واتساب
                </a>
                <button
                  type="button"
                  onClick={() => { setResetTarget(null); setResetResult(null); }}
                  className="w-full px-4 py-2 rounded-lg text-sm font-semibold bg-zinc-800 text-zinc-200 hover:bg-zinc-700 transition"
                >
                  إغلاق
                </button>
              </>
            ) : (
              <>
                <div className="relative">
                  <input
                    type="text"
                    dir="ltr"
                    value={resetPassword}
                    onChange={(e) => setResetPassword(e.target.value)}
                    placeholder="كلمة مرور جديدة (8+)"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 pl-16 text-zinc-50 focus:outline-none focus:border-sky-400 font-mono text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
                      let pw = "";
                      for (let i = 0; i < 10; i++) pw += chars[Math.floor(Math.random() * chars.length)];
                      setResetPassword(pw + "@A1");
                    }}
                    className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[10px] bg-sky-400/15 text-sky-400 border border-sky-400/30 rounded px-2 py-1 hover:bg-sky-400/25"
                  >
                    توليد
                  </button>
                </div>
                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setResetTarget(null)}
                    disabled={resetBusy}
                    className="px-4 py-2 rounded-lg text-sm font-semibold bg-zinc-800 text-zinc-200 hover:bg-zinc-700 transition"
                  >
                    إلغاء
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmResetPassword}
                    disabled={resetBusy}
                    className="px-4 py-2 rounded-lg text-sm font-semibold bg-sky-400 text-zinc-950 hover:bg-sky-300 transition disabled:opacity-50"
                  >
                    {resetBusy ? "جارٍ التعيين..." : "تعيين كلمة المرور"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

        {/* Logout */}
        <div className="flex justify-center pb-4">
          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 bg-rose-950/30 border border-rose-900/50 text-rose-400 px-8 py-2.5 rounded-lg hover:bg-rose-600 hover:text-white transition-colors font-bold w-full md:w-1/2"
          >
            <LogOut className="w-4 h-4" />
            تسجيل الخروج
          </button>
        </div>
      </div>
    </div>
  );
}
