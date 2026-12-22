"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function AdminPage() {
  const [user, setUser] = useState<any>(null);
  const [store, setStore] = useState<any>(null);
  const [loadingPage, setLoadingPage] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // إحصائيات المفضلة
  const [topWishlisted, setTopWishlisted] = useState<any[]>([]);
  const [wishlistError, setWishlistError] = useState("");

  // إعدادات المتجر
  const [storeName, setStoreName] = useState("");
  const [storeDesc, setStoreDesc] = useState("");
  const [storeWhatsapp, setStoreWhatsapp] = useState("");
  const [storeFb, setStoreFb] = useState("");
  const [storeTg, setStoreTg] = useState("");
  const [storeWaChannel, setStoreWaChannel] = useState("");
  const [settingsMessage, setSettingsMessage] = useState("");
  const [loadingSettings, setLoadingSettings] = useState(false);

  // إدارة المنتجات
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [priceSyp, setPriceSyp] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  // إدارة الأقسام
  const [categories, setCategories] = useState<any[]>([]);
  const [newCategoryName, setNewCategoryName] = useState("");

  // إدارة الأسئلة
  const [faqs, setFaqs] = useState<any[]>([]);
  const [faqQuestion, setFaqQuestion] = useState("");
  const [faqAnswer, setFaqAnswer] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const fetchData = async (sId: string) => {
    const { data: p } = await supabase.from("products").select("*").eq("store_id", sId).order("created_at", { ascending: false });
    const { data: f } = await supabase.from("faqs").select("*").eq("store_id", sId).order("created_at", { ascending: false });
    const { data: c } = await supabase.from("categories").select("*").eq("store_id", sId).order("created_at", { ascending: true });

    // جلب الإعجابات
    const { data: w, error: wError } = await supabase.from("wishlists").select("product_id").eq("store_id", sId);

    if (wError) {
      console.error("خطأ في جلب المفضلة:", wError.message);
      setWishlistError(wError.message);
    } else {
      setWishlistError("");
    }

    if (p) {
      setProducts(p);
      if (w && p.length > 0) {
        const counts: Record<string, number> = {};
        w.forEach(item => { counts[item.product_id] = (counts[item.product_id] || 0) + 1; });

        const sortedProducts = p
          .map(prod => ({ ...prod, likes: counts[prod.id] || 0 }))
          .filter(prod => prod.likes > 0)
          .sort((a, b) => b.likes - a.likes)
          .slice(0, 3);

        setTopWishlisted(sortedProducts);
      } else {
        setTopWishlisted([]);
      }
    }
    if (f) setFaqs(f);
    if (c) setCategories(c);
    setLoadingPage(false);
  };

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { window.location.replace("/login"); return; }
      setUser(user);

      const { data: storeData } = await supabase.from("stores").select("*").eq("owner_email", user.email).maybeSingle();
      if (storeData) {
        setStore(storeData);
        setStoreName(storeData.name || "");
        setStoreDesc(storeData.description || "");
        setStoreWhatsapp(storeData.owner_whatsapp || "");
        setStoreFb(storeData.facebook_url || "");
        setStoreTg(storeData.telegram_url || "");
        setStoreWaChannel(storeData.whatsapp_channel_url || "");

        fetchData(storeData.id);
      } else {
        setErrorMessage("لم يتم العثور على متجر مرتبط بحسابك.");
        setLoadingPage(false);
      }
    };
    checkUser();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.replace("/login");
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!store) return;
    setLoadingSettings(true); setSettingsMessage("");

    const { error } = await supabase.from("stores").update({
      name: storeName, description: storeDesc, owner_whatsapp: storeWhatsapp,
      facebook_url: storeFb || null, telegram_url: storeTg || null, whatsapp_channel_url: storeWaChannel || null
    }).eq("id", store.id);

    if (error) setSettingsMessage("خطأ: " + error.message);
    else setSettingsMessage("✅ تم الحفظ بنجاح!");
    setLoadingSettings(false);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!store) return;
    if (!price && !priceSyp) { setMessage("الرجاء إدخال السعر على الأقل."); return; }

    setLoading(true); setMessage("");
    let imageUrl = editingProduct ? editingProduct.image_url : "";

    if (imageFile) {
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from("products").upload(fileName, imageFile);
      if (uploadError) { setMessage("خطأ في الرفع: " + uploadError.message); setLoading(false); return; }
      const { data: urlData } = supabase.storage.from("products").getPublicUrl(fileName);
      imageUrl = urlData.publicUrl;
    }

    const productData = {
      name, price: price ? parseFloat(price) : 0, price_syp: priceSyp ? parseFloat(priceSyp) : 0,
      description, image_url: imageUrl, category_id: selectedCategory || null
    };

    let error;
    if (editingProduct) {
      const { error: updateError } = await supabase.from("products").update(productData).eq("id", editingProduct.id).eq("store_id", store.id);
      error = updateError;
    } else {
      const { error: insertError } = await supabase.from("products").insert({ ...productData, store_id: store.id });
      error = insertError;
    }

    if (error) {
      setMessage("خطأ: " + error.message);
    } else {
      setMessage("✅ تم الحفظ!");
      setName(""); setPrice(""); setPriceSyp(""); setDescription(""); setImageFile(null); setSelectedCategory("");
      setEditingProduct(null);
      fetchData(store.id);
    }
    setLoading(false);
  };

  const handleEditProduct = (p: any) => {
    setEditingProduct(p);
    setName(p.name || "");
    setPrice(p.price ? p.price.toString() : "");
    setPriceSyp(p.price_syp ? p.price_syp.toString() : "");
    setDescription(p.description || "");
    setSelectedCategory(p.category_id || "");
    window.scrollTo(0, 0);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("هل أنت متأكد؟") || !store) return;
    await supabase.from("products").delete().eq("id", id).eq("store_id", store.id);
    fetchData(store.id);
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!store || !newCategoryName.trim()) return;
    setLoading(true);
    const { error } = await supabase.from("categories").insert({ store_id: store.id, name: newCategoryName.trim() });
    if (error) alert("خطأ: " + error.message);
    else { setNewCategoryName(""); fetchData(store.id); }
    setLoading(false);
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm("هل أنت متأكد؟") || !store) return;
    await supabase.from("categories").delete().eq("id", id).eq("store_id", store.id);
    fetchData(store.id);
  };

  const handleAddFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!store) return;
    setLoading(true);
    const { error } = await supabase.from("faqs").insert({ store_id: store.id, question: faqQuestion, answer: faqAnswer });
    if (error) alert("خطأ: " + error.message);
    else { setFaqQuestion(""); setFaqAnswer(""); fetchData(store.id); }
    setLoading(false);
  };

  const handleDeleteFaq = async (id: string) => {
    if (!confirm("هل أنت متأكد؟") || !store) return;
    await supabase.from("faqs").delete().eq("id", id).eq("store_id", store.id);
    fetchData(store.id);
  };

  if (loadingPage) return <div className="min-h-screen bg-black text-white flex items-center justify-center">جاري التحميل...</div>;

  if (!store) return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-8 text-center" dir="rtl">
      <div className="bg-red-900/20 border border-red-500/50 p-8 rounded-2xl max-w-md w-full">
        <h1 className="text-2xl text-red-500 mb-4">⛔ خطأ</h1>
        <p className="text-gray-300 mb-6">{errorMessage}</p>
        <button onClick={handleLogout} className="bg-red-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-red-500 w-full transition">تسجيل الخروج</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-900 text-white p-4 md:p-8 flex flex-col" dir="rtl">
      <div className="max-w-5xl mx-auto w-full flex-grow space-y-8">

        <div className="bg-zinc-800 p-4 rounded-xl mb-6 border border-zinc-700 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-[#00d2ff]">لوحة تحكم التاجر</h1>
            <p className="text-gray-400 text-sm mt-1" dir="ltr">{user?.email}</p>
          </div>
        </div>

        {/* الإحصائيات */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-zinc-800 p-6 rounded-xl border border-zinc-700 flex items-center gap-4">
            <div className="w-16 h-16 bg-[#00d2ff]/10 rounded-full flex items-center justify-center text-3xl">👁️</div>
            <div>
              <p className="text-gray-400 text-sm">إجمالي الزوار</p>
              <p className="text-3xl font-bold text-[#00d2ff]">{(store.total_visitors || 0).toLocaleString()} زائر</p>
            </div>
          </div>

          <div className="bg-zinc-800 p-6 rounded-xl border border-zinc-700">
            <h2 className="text-lg font-bold text-red-400 mb-3 flex items-center gap-2">❤️ المنتجات الأكثر إعجاباً</h2>
            {wishlistError && <p className="text-red-500 text-xs mb-2">خطأ في الاتصال: {wishlistError}</p>}
            {topWishlisted.length > 0 ? (
              <ul className="space-y-2">
                {topWishlisted.map((p, idx) => (
                  <li key={p.id} className="flex justify-between items-center text-sm">
                    <span><span className="text-gray-500 ml-2">{idx + 1}.</span> {p.name}</span>
                    <span className="bg-red-900/30 text-red-400 px-2 py-1 rounded text-xs">{p.likes} إعجاب</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 text-sm mt-2">لا توجد إعجابات حتى الآن (جرب الإعجاب بمنتج في واجهة الزبون ثم حدث هذه الصفحة).</p>
            )}
          </div>
        </div>

        {/* إعدادات المتجر */}
        <div className="bg-zinc-800 p-6 rounded-xl border border-yellow-500">
          <h2 className="text-xl mb-4 font-bold text-yellow-500">⚙️ إعدادات المتجر</h2>
          {settingsMessage && <div className={`p-3 mb-4 rounded text-sm ${settingsMessage.includes("✅") ? "bg-green-900/50 text-green-400" : "bg-red-900/50 text-red-400"}`}>{settingsMessage}</div>}
          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">اسم المتجر</label>
                <input type="text" value={storeName} onChange={(e) => setStoreName(e.target.value)} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">رقم الواتساب</label>
                <input type="text" value={storeWhatsapp} onChange={(e) => setStoreWhatsapp(e.target.value)} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2" dir="ltr" />
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">وصف المتجر</label>
              <textarea value={storeDesc} onChange={(e) => setStoreDesc(e.target.value)} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2 h-16"></textarea>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-zinc-700 pt-4">
              <input type="url" value={storeFb} onChange={(e) => setStoreFb(e.target.value)} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-sm" placeholder="رابط فيسبوك" dir="ltr" />
              <input type="url" value={storeTg} onChange={(e) => setStoreTg(e.target.value)} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-sm" placeholder="رابط تلغرام" dir="ltr" />
              <input type="url" value={storeWaChannel} onChange={(e) => setStoreWaChannel(e.target.value)} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-sm" placeholder="قناة واتساب" dir="ltr" />
            </div>
            <button disabled={loadingSettings} type="submit" className="w-full bg-yellow-500 text-black font-bold p-2 rounded-lg hover:bg-yellow-400 transition">
              {loadingSettings ? "جاري الحفظ..." : "حفظ الإعدادات"}
            </button>
          </form>
        </div>

        {/* إدارة الأقسام */}
        <div className="bg-zinc-800 p-6 rounded-xl border border-zinc-700">
          <h2 className="text-xl mb-4 font-bold text-[#00ff88]">📑 إدارة الأقسام</h2>
          <form onSubmit={handleAddCategory} className="flex gap-2 mb-4">
            <input required type="text" placeholder="اسم القسم الجديد..." value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} className="flex-grow bg-zinc-900 border border-zinc-700 rounded-lg p-2" />
            <button disabled={loading} type="submit" className="bg-[#00ff88] text-black font-bold px-6 py-2 rounded-lg">إضافة</button>
          </form>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <div key={cat.id} className="bg-zinc-900 border border-zinc-700 px-4 py-2 rounded-full flex items-center gap-2 text-sm">
                <span>{cat.name}</span>
                <button onClick={() => handleDeleteCategory(cat.id)} className="text-red-500 hover:text-red-400 font-bold">&times;</button>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* إضافة / تعديل منتج */}
          <div className="bg-zinc-800 p-6 rounded-xl border border-zinc-700 h-fit">
            <h2 className="text-xl mb-4 font-bold">{editingProduct ? "تعديل المنتج" : "إضافة منتج"}</h2>
            {message && <div className="p-3 mb-4 rounded bg-red-900/50 text-red-300 text-sm">{message}</div>}
            <form onSubmit={handleSaveProduct} className="space-y-3">
              <input required type="text" placeholder="اسم المنتج" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2" />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">السعر ($)</label>
                  <input type="number" step="0.01" placeholder="مثال: 10" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">السعر (ل.س)</label>
                  <input type="number" placeholder="مثال: 15000" value={priceSyp} onChange={(e) => setPriceSyp(e.target.value)} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2" />
                </div>
              </div>
              <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-white">
                <option value="">-- قسم --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
              <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="w-full text-sm file:bg-[#00d2ff] file:text-black file:rounded-full file:px-4 file:py-1 file:border-0" />
              <textarea placeholder="الوصف" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2 h-16"></textarea>
              <button disabled={loading} type="submit" className="w-full bg-[#00d2ff] text-black font-bold p-2 rounded-lg">{editingProduct ? "تحديث" : "إضافة"}</button>
            </form>
          </div>

          {/* قائمة المنتجات */}
          <div className="bg-zinc-800 p-6 rounded-xl border border-zinc-700">
            <h2 className="text-xl mb-4 font-bold">المنتجات ({products.length})</h2>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {products.map((p) => (
                <div key={p.id} className="flex justify-between items-center bg-zinc-900 p-2 rounded-lg border border-zinc-700 text-sm">
                  <div className="flex items-center gap-2">
                    {p.image_url && <img src={p.image_url} alt={p.name} className="w-8 h-8 rounded object-cover" />}
                    <span>{p.name}</span>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleEditProduct(p)} className="text-[#00d2ff]">تعديل</button>
                    <button onClick={() => handleDeleteProduct(p.id)} className="text-red-500">حذف</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* إدارة الأسئلة الشائعة */}
        <div className="bg-zinc-800 p-6 rounded-xl border border-[#00d2ff] mt-8">
          <h2 className="text-xl mb-4 font-bold text-[#00d2ff]">❓ الأسئلة الشائعة (البوت)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <form onSubmit={handleAddFaq} className="space-y-3">
              <input required type="text" placeholder="السؤال" value={faqQuestion} onChange={(e) => setFaqQuestion(e.target.value)} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2" />
              <textarea required placeholder="الجواب" value={faqAnswer} onChange={(e) => setFaqAnswer(e.target.value)} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2 h-20"></textarea>
              <button disabled={loading} type="submit" className="w-full bg-[#00d2ff] text-black font-bold p-2 rounded-lg">إضافة</button>
            </form>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {faqs.map((f) => (
                <div key={f.id} className="bg-zinc-900 p-3 rounded-lg border border-zinc-700 text-sm">
                  <div className="flex justify-between items-start">
                    <p className="font-bold text-[#00ff88] mb-1">س: {f.question}</p>
                    <button onClick={() => handleDeleteFaq(f.id)} className="text-red-500 text-xs hover:underline">حذف</button>
                  </div>
                  <p className="text-gray-400">ج: {f.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto w-full mt-12 mb-8 flex justify-center">
          <button onClick={handleLogout} className="bg-red-900/30 border border-red-900/50 text-red-400 px-12 py-3 rounded-xl hover:bg-red-500 hover:text-white transition font-bold w-full md:w-1/2 shadow-lg">
            تسجيل الخروج
          </button>
        </div>

      </div>
    </div>
  );
}
