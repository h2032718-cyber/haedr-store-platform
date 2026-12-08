"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function SuperAdminPage() {
  const [status, setStatus] = useState<"loading" | "authorized" | "unauthorized">("loading");
  const [currentEmail, setCurrentEmail] = useState("");
  const [stores, setStores] = useState<any[]>([]);

  // حالة التعديل
  const [editingStore, setEditingStore] = useState<any>(null);

  // بيانات المتجر
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [description, setDescription] = useState("");
  const [facebookUrl, setFacebookUrl] = useState("");
  const [telegramUrl, setTelegramUrl] = useState("");
  const [waChannelUrl, setWaChannelUrl] = useState("");
  
  // التخصيص البصري
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [primaryColor, setPrimaryColor] = useState("#00d2ff");
  const [secondaryColor, setSecondaryColor] = useState("#00ff88");

  const [message, setMessage] = useState("");
  const [loadingForm, setLoadingForm] = useState(false);

  const fetchStores = async () => {
    const { data } = await supabase.from("stores").select("*").order("created_at", { ascending: false });
    if (data) setStores(data);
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
        } else {
          setStatus("unauthorized");
        }
      } else {
        window.location.replace("/login");
      }
    };
    checkAuth();
  }, []);

  // تجهيز النموذج للتعديل
  const handleEditClick = (store: any) => {
    setEditingStore(store);
    setName(store.name);
    setSlug(store.slug);
    setOwnerEmail(store.owner_email || "");
    setWhatsapp(store.owner_whatsapp || "");
    setDescription(store.description || "");
    setFacebookUrl(store.facebook_url || "");
    setTelegramUrl(store.telegram_url || "");
    setWaChannelUrl(store.whatsapp_channel_url || "");
    setPrimaryColor(store.primary_color || "#00d2ff");
    setSecondaryColor(store.secondary_color || "#00ff88");
    setLogoFile(null); // لا يمكن تعبئة حقل الملف مسبقاً
    setMessage("");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingStore(null);
    setName(""); setSlug(""); setOwnerEmail(""); setWhatsapp(""); setDescription("");
    setFacebookUrl(""); setTelegramUrl(""); setWaChannelUrl(""); setLogoFile(null);
    setPrimaryColor("#00d2ff"); setSecondaryColor("#00ff88"); setMessage("");
  };

  const handleSaveStore = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingForm(true);
    setMessage("");
    
    const cleanSlug = slug.trim().toLowerCase().replace(/\s+/g, '-');

    // رفع الشعار إذا تم اختيار ملف جديد
    let logoUrl = editingStore ? editingStore.logo_url : ""; // الاحتفاظ بالشعار القديم افتراضياً
    
    if (logoFile) {
      const fileName = `logo-${Date.now()}-${logoFile.name}`;
      const { error: uploadError } = await supabase.storage.from("logos").upload(fileName, logoFile);
      if (uploadError) {
        setMessage("خطأ في رفع الشعار: " + uploadError.message);
        setLoadingForm(false);
        return;
      }
      const { data: urlData } = supabase.storage.from("logos").getPublicUrl(fileName);
      logoUrl = urlData.publicUrl;
    }

    const storeData = {
      name, 
      slug: cleanSlug, 
      owner_email: ownerEmail, 
      owner_whatsapp: whatsapp, 
      description,
      facebook_url: facebookUrl || null,
      telegram_url: telegramUrl || null,
      whatsapp_channel_url: waChannelUrl || null,
      logo_url: logoUrl || null,
      primary_color: primaryColor,
      secondary_color: secondaryColor
    };

    let error;
    if (editingStore) {
      // تحديث متجر موجود
      const { error: updateError } = await supabase.from("stores").update(storeData).eq("id", editingStore.id);
      error = updateError;
    } else {
      // إضافة متجر جديد
      const { error: insertError } = await supabase.from("stores").insert(storeData);
      error = insertError;
    }

    if (error) {
      setMessage("حدث خطأ: " + error.message);
    } else {
      setMessage(editingStore ? "✅ تم تعديل بيانات المتجر بنجاح!" : "✅ تم إنشاء المتجر بنجاح!");
      handleCancelEdit(); // تفريغ النموذج
      fetchStores(); // تحديث القائمة
    }
    setLoadingForm(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.replace("/login");
  };

  if (status === "loading") return <div className="min-h-screen bg-black text-yellow-500 flex items-center justify-center">جاري التحقق...</div>;
  
  if (status === "unauthorized") return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4 text-center">
      <h1 className="text-2xl text-red-500 mb-4">⛔ غير مصرح لك بالدخول</h1>
      <p className="bg-zinc-800 p-2 rounded text-yellow-400 font-mono mb-4 text-lg" dir="ltr">{currentEmail}</p>
      <button onClick={handleLogout} className="bg-red-600 text-white px-6 py-2 rounded-lg">تسجيل خروج</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-4 md:p-8 flex flex-col" dir="rtl">
      <div className="max-w-5xl mx-auto w-full flex-grow space-y-8">
        
        {/* الشريط العلوي بدون زر خروج */}
        <div className="border-b border-zinc-800 pb-4">
          <h1 className="text-3xl font-bold text-yellow-500">👑 لوحة المدير العام</h1>
          <p className="text-gray-400 text-sm mt-1" dir="ltr">{currentEmail}</p>
        </div>

        {/* القسم الأول: إضافة / تعديل متجر */}
        <div className={`p-6 rounded-xl border ${editingStore ? "border-yellow-500 bg-yellow-900/10" : "border-zinc-800 bg-zinc-900"}`}>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-[#00d2ff]">
              {editingStore ? `تعديل متجر: ${editingStore.name}` : "إضافة متجر جديد (عميل جديد)"}
            </h2>
            {editingStore && (
              <button onClick={handleCancelEdit} className="text-red-400 text-sm hover:underline">إلغاء التعديل</button>
            )}
          </div>
          
          {message && <div className={`p-3 mb-4 rounded text-sm ${message.includes("✅") ? "bg-green-900/50 text-green-400" : "bg-red-900/50 text-red-400"}`}>{message}</div>}
          
          <form onSubmit={handleSaveStore} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">اسم المتجر</label>
                <input required type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white focus:border-[#00d2ff]" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">رابط المتجر (بالإنجليزية)</label>
                <input required type="text" value={slug} onChange={(e) => setSlug(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white focus:border-[#00d2ff]" dir="ltr" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">إيميل صاحب المتجر</label>
                <input required type="email" value={ownerEmail} onChange={(e) => setOwnerEmail(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white focus:border-[#00d2ff]" dir="ltr" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">رقم واتساب صاحب المتجر</label>
                <input required type="text" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white focus:border-[#00d2ff]" dir="ltr" />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">وصف قصير للمتجر</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white focus:border-[#00d2ff] h-20"></textarea>
            </div>

            <div className="border-t border-zinc-800 pt-4">
              <h3 className="text-md font-bold text-[#00ff88] mb-4">روابط التواصل (اختياري)</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <input type="url" value={facebookUrl} onChange={(e) => setFacebookUrl(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white text-sm" placeholder="رابط فيسبوك" dir="ltr" />
                <input type="url" value={telegramUrl} onChange={(e) => setTelegramUrl(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white text-sm" placeholder="رابط تلغرام" dir="ltr" />
                <input type="url" value={waChannelUrl} onChange={(e) => setWaChannelUrl(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white text-sm" placeholder="رابط قناة واتساب" dir="ltr" />
              </div>
            </div>

            <div className="border-t border-zinc-800 pt-4">
              <h3 className="text-md font-bold text-yellow-500 mb-4">الهوية البصرية للمتجر</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">شعار المتجر {editingStore && "(اتركه فارغاً للإبقاء على الحالي)"}</label>
                  <input type="file" accept="image/*" onChange={(e) => setLogoFile(e.target.files?.[0] || null)} className="w-full text-sm file:bg-yellow-500 file:text-black file:rounded-full file:px-4 file:py-1 file:border-0" />
                  {editingStore && editingStore.logo_url && (
                    <img src={editingStore.logo_url} alt="logo" className="w-12 h-12 rounded-full object-cover mt-2 border-2" style={{ borderColor: primaryColor }} />
                  )}
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">اللون الأساسي (للأزرار)</label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="w-12 h-12 rounded cursor-pointer bg-transparent border-0" />
                    <span className="text-sm font-mono text-gray-400" dir="ltr">{primaryColor}</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">اللون الثانوي</label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="w-12 h-12 rounded cursor-pointer bg-transparent border-0" />
                    <span className="text-sm font-mono text-gray-400" dir="ltr">{secondaryColor}</span>
                  </div>
                </div>
              </div>
            </div>

            <button disabled={loadingForm} type="submit" className={`w-full font-bold text-lg p-3 rounded-lg transition ${editingStore ? "bg-[#00d2ff] hover:bg-cyan-400 text-black" : "bg-yellow-500 hover:bg-yellow-400 text-black"}`}>
              {loadingForm ? "جاري الحفظ..." : editingStore ? "حفظ التعديلات" : "إنشاء المتجر"}
            </button>
          </form>
        </div>

        {/* القسم الثاني: قائمة المتاجر */}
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

      {/* زر تسجيل الخروج في الأسفل */}
      <div className="max-w-5xl mx-auto w-full mt-12 mb-8 flex justify-center">
        <button onClick={handleLogout} className="bg-red-900/30 border border-red-900/50 text-red-400 px-12 py-3 rounded-xl hover:bg-red-500 hover:text-white transition font-bold w-full md:w-1/2 shadow-lg">
          تسجيل الخروج بأمان
        </button>
      </div>

    </div>
  );
}
