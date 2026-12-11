"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function SuperAdminPage() {
  const [status, setStatus] = useState<"loading" | "authorized" | "unauthorized">("loading");
  const [currentEmail, setCurrentEmail] = useState("");
  const [stores, setStores] = useState<any[]>([]);

  // حالات تعديل المتاجر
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
  const [primaryColor, setPrimaryColor] = useState("#00d2ff");
  const [secondaryColor, setSecondaryColor] = useState("#00ff88");
  const [backgroundColor, setBackgroundColor] = useState("#000000");
  const [message, setMessage] = useState("");
  const [loadingForm, setLoadingForm] = useState(false);

  // حالات الواجهة التعريفية
  const [heroTitle, setHeroTitle] = useState("");
  const [heroSubtitle, setHeroSubtitle] = useState("");
  const [heroImageFile, setHeroImageFile] = useState<File | null>(null);
  const [currentHeroImage, setCurrentHeroImage] = useState("");
  const [settingsMessage, setSettingsMessage] = useState("");
  const [loadingSettings, setLoadingSettings] = useState(false);

  const fetchStores = async () => {
    const { data } = await supabase.from("stores").select("*").order("created_at", { ascending: false });
    if (data) setStores(data);
  };

  const fetchSettings = async () => {
    const { data } = await supabase.from("site_settings").select("*").eq("id", 1).single();
    if (data) {
      setHeroTitle(data.hero_title || "");
      setHeroSubtitle(data.hero_subtitle || "");
      setCurrentHeroImage(data.hero_image_url || "");
    }
  };

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session && session.user.email) {
        setCurrentEmail(session.user.email);
        const email = session.user.email.toLowerCase();
        if (email.includes("haedr") && email.includes("992")) {
          setStatus("authorized");
          fetchStores();
          fetchSettings();
        } else {
          setStatus("unauthorized");
        }
      } else {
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
      const fileExt = heroImageFile.name.split('.').pop();
      const fileName = `hero-${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from("logos").upload(fileName, heroImageFile);
      
      if (uploadError) {
        setSettingsMessage("خطأ في الرفع: " + uploadError.message);
        setLoadingSettings(false);
        return;
      }
      
      const { data: urlData } = supabase.storage.from("logos").getPublicUrl(fileName);
      imageUrl = urlData.publicUrl;
    }

    const { error } = await supabase.from("site_settings").update({
      hero_title: heroTitle,
      hero_subtitle: heroSubtitle,
      hero_image_url: imageUrl
    }).eq("id", 1);

    if (error) setSettingsMessage("حدث خطأ في الحفظ: " + error.message);
    else {
      setSettingsMessage("✅ تم الحفظ بنجاح!");
      setCurrentHeroImage(imageUrl);
      setHeroImageFile(null);
    }
    setLoadingSettings(false);
  };

  const handleEditClick = (store: any) => {
    setEditingStore(store);
    setName(store.name); setSlug(store.slug); setOwnerEmail(store.owner_email || "");
    setWhatsapp(store.owner_whatsapp || ""); setDescription(store.description || "");
    setFacebookUrl(store.facebook_url || ""); setTelegramUrl(store.telegram_url || "");
    setWaChannelUrl(store.whatsapp_channel_url || ""); setPrimaryColor(store.primary_color || "#00d2ff");
    setSecondaryColor(store.secondary_color || "#00ff88"); setBackgroundColor(store.background_color || "#000000");
    setLogoFile(null); setMessage(""); window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingStore(null); setName(""); setSlug(""); setOwnerEmail(""); setWhatsapp(""); setDescription("");
    setFacebookUrl(""); setTelegramUrl(""); setWaChannelUrl(""); setLogoFile(null);
    setPrimaryColor("#00d2ff"); setSecondaryColor("#00ff88"); setBackgroundColor("#000000"); setMessage("");
  };

  const handleSaveStore = async (e: React.FormEvent) => {
    e.preventDefault(); setLoadingForm(true); setMessage("");
    const cleanSlug = slug.trim().toLowerCase().replace(/\s+/g, '-');
    let logoUrl = editingStore ? editingStore.logo_url : "";
    
    if (logoFile) {
      const fileExt = logoFile.name.split('.').pop();
      const fileName = `logo-${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from("logos").upload(fileName, logoFile);
      if (uploadError) { setMessage("خطأ في رفع الشعار: " + uploadError.message); setLoadingForm(false); return; }
      const { data: urlData } = supabase.storage.from("logos").getPublicUrl(fileName);
      logoUrl = urlData.publicUrl;
    }

    const storeData = {
      name, slug: cleanSlug, owner_email: ownerEmail, owner_whatsapp: whatsapp, description,
      facebook_url: facebookUrl || null, telegram_url: telegramUrl || null, whatsapp_channel_url: waChannelUrl || null,
      logo_url: logoUrl || null, primary_color: primaryColor, secondary_color: secondaryColor, background_color: backgroundColor
    };

    let error;
    if (editingStore) { const { error: uErr } = await supabase.from("stores").update(storeData).eq("id", editingStore.id); error = uErr; }
    else { const { error: iErr } = await supabase.from("stores").insert(storeData); error = iErr; }

    if (error) setMessage("حدث خطأ: " + error.message);
    else { setMessage(editingStore ? "✅ تم تعديل المتجر بنجاح!" : "✅ تم إنشاء المتجر بنجاح!"); handleCancelEdit(); fetchStores(); }
    setLoadingForm(false);
  };

  const handleLogout = async () => { await supabase.auth.signOut(); window.location.replace("/login"); };

  if (status === "loading") return <div className="min-h-screen bg-black text-yellow-500 flex items-center justify-center">جاري التحقق...</div>;
  if (status === "unauthorized") return <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">⛔ غير مصرح لك بالدخول</div>;

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-4 md:p-8 flex flex-col" dir="rtl">
      <div className="max-w-5xl mx-auto w-full flex-grow space-y-8">
        
        <div className="border-b border-zinc-800 pb-4">
          <h1 className="text-3xl font-bold text-yellow-500">👑 لوحة المدير العام</h1>
          <p className="text-gray-400 text-sm mt-1" dir="ltr">{currentEmail}</p>
        </div>

        {/* قسم تعديل الواجهة التعريفية */}
        <div className="bg-zinc-900 p-6 rounded-xl border border-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.2)]">
          <h2 className="text-xl mb-4 font-bold text-yellow-500">🎨 تعديل الواجهة التعريفية</h2>
          
          {settingsMessage && (
            <div className={`p-3 mb-4 rounded text-sm break-all ${settingsMessage.includes("✅") ? "bg-green-900/50 text-green-400" : "bg-red-900/50 text-red-400"}`}>
              {settingsMessage}
            </div>
          )}
          
          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">العنوان الرئيسي</label>
                <input type="text" value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">صورة الواجهة (من الاستديو)</label>
                <input type="file" accept="image/*" onChange={(e) => setHeroImageFile(e.target.files?.[0] || null)} className="w-full text-sm file:bg-yellow-500 file:text-black file:rounded-full file:px-4 file:py-2 file:border-0 mt-1" />
              </div>
            </div>
            
            <div className="mt-4 p-4 border border-zinc-700 rounded-lg bg-zinc-800 flex flex-col items-center">
              <p className="text-sm text-gray-400 mb-2">الصورة الحالية في قاعدة البيانات:</p>
              {currentHeroImage ? (
                <img src={currentHeroImage} alt="Hero Preview" className="h-32 object-contain rounded border border-zinc-600" />
              ) : (
                <p className="text-red-400 font-bold">لا توجد صورة محفوظة</p>
              )}
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">الوصف الفرعي</label>
              <textarea value={heroSubtitle} onChange={(e) => setHeroSubtitle(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white h-20"></textarea>
            </div>
            <button disabled={loadingSettings} type="submit" className="w-full bg-yellow-500 text-black font-bold text-lg p-3 rounded-lg hover:bg-yellow-400 transition">
              {loadingSettings ? "جاري الحفظ..." : "حفظ إعدادات الواجهة"}
            </button>
          </form>
        </div>

        {/* قسم إدارة المتاجر */}
        <div className={`p-6 rounded-xl border ${editingStore ? "border-[#00d2ff] bg-[#00d2ff]/5" : "border-zinc-800 bg-zinc-900"}`}>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-[#00d2ff]">
              {editingStore ? `تعديل متجر: ${editingStore.name}` : "إضافة متجر جديد"}
            </h2>
            {editingStore && <button onClick={handleCancelEdit} className="text-red-400 text-sm hover:underline">إلغاء</button>}
          </div>
          
          {message && <div className={`p-3 mb-4 rounded text-sm ${message.includes("✅") ? "bg-green-900/50 text-green-400" : "bg-red-900/50 text-red-400"}`}>{message}</div>}
          
          <form onSubmit={handleSaveStore} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input required type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white" placeholder="اسم المتجر" />
              <input required type="text" value={slug} onChange={(e) => setSlug(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white" placeholder="رابط المتجر (بالإنجليزية)" dir="ltr" />
              <input required type="email" value={ownerEmail} onChange={(e) => setOwnerEmail(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white" placeholder="إيميل التاجر" dir="ltr" />
              <input required type="text" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white" placeholder="رقم واتساب التاجر" dir="ltr" />
            </div>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white h-20" placeholder="وصف المتجر..."></textarea>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input type="url" value={facebookUrl} onChange={(e) => setFacebookUrl(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white text-sm" placeholder="رابط فيسبوك" dir="ltr" />
              <input type="url" value={telegramUrl} onChange={(e) => setTelegramUrl(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white text-sm" placeholder="رابط تلغرام" dir="ltr" />
              <input type="url" value={waChannelUrl} onChange={(e) => setWaChannelUrl(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white text-sm" placeholder="رابط قناة واتساب" dir="ltr" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center border-t border-zinc-800 pt-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">الشعار {editingStore && "(اتركه فارغاً)"}</label>
                <input type="file" accept="image/*" onChange={(e) => setLogoFile(e.target.files?.[0] || null)} className="w-full text-sm file:bg-[#00d2ff] file:text-black file:rounded-full file:px-4 file:py-1 file:border-0" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">اللون الأساسي</label>
                <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="w-full h-10 rounded cursor-pointer bg-transparent border-0" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">اللون الثانوي</label>
                <input type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="w-full h-10 rounded cursor-pointer bg-transparent border-0" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">لون الخلفية</label>
                <input type="color" value={backgroundColor} onChange={(e) => setBackgroundColor(e.target.value)} className="w-full h-10 rounded cursor-pointer bg-transparent border-0" />
              </div>
            </div>

            <button disabled={loadingForm} type="submit" className="w-full bg-[#00d2ff] text-black font-bold text-lg p-3 rounded-lg hover:bg-cyan-400 transition">
              {loadingForm ? "جاري الحفظ..." : editingStore ? "حفظ التعديلات" : "إنشاء المتجر"}
            </button>
          </form>
        </div>

        {/* قائمة المتاجر */}
        <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800">
          <h2 className="text-xl mb-4 font-bold text-[#00ff88]">المتاجر الحالية ({stores.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stores.map((store) => (
              <div key={store.id} className="bg-zinc-800 p-4 rounded-lg border border-zinc-700 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {store.logo_url ? (
                    <img src={store.logo_url} alt="logo" className="w-12 h-12 rounded-full object-cover border-2" style={{ borderColor: store.primary_color }} />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-zinc-700 flex items-center justify-center text-xs">لا شعار</div>
                  )}
                  <div>
                    <h3 className="font-bold">{store.name}</h3>
                    <p className="text-xs text-gray-400" dir="ltr">/{store.slug}</p>
                  </div>
                </div>
                <div className="flex gap-2 items-center">
                  <a href={`/store/${store.slug}`} target="_blank" className="text-[#00d2ff] text-sm hover:underline px-2">زيارة</a>
                  <button onClick={() => handleEditClick(store)} className="bg-zinc-700 text-white px-3 py-1 rounded text-sm hover:bg-yellow-500 hover:text-black transition">تعديل</button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      <div className="max-w-5xl mx-auto w-full mt-12 mb-8 flex justify-center">
        <button onClick={handleLogout} className="bg-red-900/30 border border-red-900/50 text-red-400 px-12 py-3 rounded-xl hover:bg-red-500 hover:text-white transition font-bold w-full md:w-1/2 shadow-lg">
          تسجيل الخروج بأمان
        </button>
      </div>
    </div>
  );
}
