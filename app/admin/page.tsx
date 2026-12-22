"use client";
import { useState, useEffect } from "react";
import {
  Eye, Heart, Settings, Package, Tags, HelpCircle, LogOut,
  Pencil, Trash2, X, ImageIcon, AlertCircle, Loader2
} from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function AdminPage() {
  const [user, setUser] = useState<any>(null);
  const [store, setStore] = useState<any>(null);
  const [loadingPage, setLoadingPage] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // الإحصائيات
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

  // المنتجات
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [priceSyp, setPriceSyp] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  // الأقسام
  const [categories, setCategories] = useState<any[]>([]);
  const [newCategoryName, setNewCategoryName] = useState("");

  // الأسئلة الشائعة
  const [faqs, setFaqs] = useState<any[]>([]);
  const [faqQuestion, setFaqQuestion] = useState("");
  const [faqAnswer, setFaqAnswer] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const fetchData = async (sId: string) => {
    try {
      const { data: p } = await supabase
        .from("products")
        .select("*")
        .eq("store_id", sId)
        .order("created_at", { ascending: false });
      const { data: f } = await supabase
        .from("faqs")
        .select("*")
        .eq("store_id", sId)
        .order("created_at", { ascending: false });
      const { data: c } = await supabase
        .from("categories")
        .select("*")
        .eq("store_id", sId)
        .order("created_at", { ascending: true });

      const { data: w, error: wError } = await supabase
        .from("wishlists")
        .select("product_id")
        .eq("store_id", sId);

      if (wError) {
        console.error("خطأ في جلب الإعجابات:", wError.message);
        setWishlistError(wError.message);
      } else {
        setWishlistError("");
      }

      if (p) {
        setProducts(p);
        if (w && p.length > 0) {
          const counts: Record<string, number> = {};
          w.forEach((item) => {
            counts[item.product_id] = (counts[item.product_id] || 0) + 1;
          });

          const sortedProducts = p
            .map((prod) => ({ ...prod, likes: counts[prod.id] || 0 }))
            .filter((prod) => prod.likes > 0)
            .sort((a, b) => b.likes - a.likes);

          setTopWishlisted(sortedProducts);
        } else {
          setTopWishlisted([]);
        }
      }
      if (f) setFaqs(f);
      if (c) setCategories(c);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoadingPage(false);
    }
  };

  useEffect(() => {
    const checkUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          window.location.replace("/login");
          return;
        }
        setUser(user);

        const { data: storeData } = await supabase
          .from("stores")
          .select("*")
          .eq("owner_email", user.email)
          .maybeSingle();

        if (storeData) {
          setStore(storeData);
          setStoreName(storeData.name || "");
          setStoreDesc(storeData.description || "");
          setStoreWhatsapp(storeData.owner_whatsapp || "");
          setStoreFb(storeData.facebook_url || "");
          setStoreTg(storeData.telegram_url || "");
          setStoreWaChannel(storeData.whatsapp_channel_url || "");
          await fetchData(storeData.id);
        } else {
          setErrorMessage("لم يتم العثور على متجر مرتبط بحسابك. تواصل مع الإدارة.");
          setLoadingPage(false);
        }
      } catch (err) {
        console.error("Auth error:", err);
        setErrorMessage("حدث خطأ أثناء التحقق من الحساب. حاول تحديث الصفحة.");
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
    setLoadingSettings(true);
    setSettingsMessage("");

    const { error } = await supabase
      .from("stores")
      .update({
        name: storeName,
        description: storeDesc,
        owner_whatsapp: storeWhatsapp,
        facebook_url: storeFb || null,
        telegram_url: storeTg || null,
        whatsapp_channel_url: storeWaChannel || null,
      })
      .eq("id", store.id);

    if (error) setSettingsMessage("خطأ: " + error.message);
    else setSettingsMessage("✅ تم حفظ الإعدادات بنجاح");
    setLoadingSettings(false);
  };

  const resetProductForm = () => {
    setEditingProduct(null);
    setName("");
    setPrice("");
    setPriceSyp("");
    setDescription("");
    setImageFile(null);
    setSelectedCategory("");
    setMessage("");
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!store) return;
    if (!price && !priceSyp) {
      setMessage("يجب إدخال السعر على الأقل.");
      return;
    }

    setLoading(true);
    setMessage("");
    let imageUrl = editingProduct ? editingProduct.image_url : "";

    if (imageFile) {
      const fileExt = imageFile.name.split(".").pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from("products")
        .upload(fileName, imageFile);
      if (uploadError) {
        setMessage("خطأ في رفع الصورة: " + uploadError.message);
        setLoading(false);
        return;
      }
      const { data: urlData } = supabase.storage
        .from("products")
        .getPublicUrl(fileName);
      imageUrl = urlData.publicUrl;
    }

    const productData = {
      name,
      price: price ? parseFloat(price) : 0,
      price_syp: priceSyp ? parseFloat(priceSyp) : 0,
      description,
      image_url: imageUrl,
      category_id: selectedCategory || null,
    };

    let error;
    if (editingProduct) {
      const { error: updateError } = await supabase
        .from("products")
        .update(productData)
        .eq("id", editingProduct.id)
        .eq("store_id", store.id);
      error = updateError;
    } else {
      const { error: insertError } = await supabase
        .from("products")
        .insert({ ...productData, store_id: store.id });
      error = insertError;
    }

    if (error) {
      setMessage("خطأ: " + error.message);
    } else {
      setMessage("✅ تم الحفظ بنجاح");
      resetProductForm();
      await fetchData(store.id);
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
    setMessage("");
    window.scrollTo(0, 0);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("هل أنت متأكد من الحذف؟") || !store) return;
    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id)
      .eq("store_id", store.id);
    if (error) alert("خطأ: " + error.message);
    await fetchData(store.id);
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!store || !newCategoryName.trim()) return;
    setLoading(true);
    const { error } = await supabase
      .from("categories")
      .insert({ store_id: store.id, name: newCategoryName.trim() });
    if (error) alert("خطأ: " + error.message);
    else {
      setNewCategoryName("");
      await fetchData(store.id);
    }
    setLoading(false);
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm("هل أنت متأكد من الحذف؟") || !store) return;
    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", id)
      .eq("store_id", store.id);
    if (error) alert("خطأ: " + error.message);
    await fetchData(store.id);
  };

  const handleAddFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!store) return;
    setLoading(true);
    const { error } = await supabase
      .from("faqs")
      .insert({ store_id: store.id, question: faqQuestion, answer: faqAnswer });
    if (error) alert("خطأ: " + error.message);
    else {
      setFaqQuestion("");
      setFaqAnswer("");
      await fetchData(store.id);
    }
    setLoading(false);
  };

  const handleDeleteFaq = async (id: string) => {
    if (!confirm("هل أنت متأكد من الحذف؟") || !store) return;
    const { error } = await supabase
      .from("faqs")
      .delete()
      .eq("id", id)
      .eq("store_id", store.id);
    if (error) alert("خطأ: " + error.message);
    await fetchData(store.id);
  };

  if (loadingPage) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col items-center justify-center gap-3 font-sans" dir="rtl">
        <Loader2 className="w-8 h-8 text-sky-400 animate-spin" />
        <p className="text-zinc-400 text-sm">جاري تحميل لوحة التحكم...</p>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col items-center justify-center p-6 text-center font-sans" dir="rtl">
        <div className="bg-rose-950/30 border border-rose-900/50 p-8 rounded-2xl max-w-md w-full space-y-4">
          <AlertCircle className="w-12 h-12 text-rose-400 mx-auto" />
          <h1 className="text-xl font-bold text-rose-400">خطأ</h1>
          <p className="text-zinc-300 text-sm">{errorMessage}</p>
          <button
            onClick={handleLogout}
            className="bg-rose-600 hover:bg-rose-500 text-white px-6 py-2.5 rounded-lg font-bold w-full transition-colors text-sm"
          >
            تسجيل الخروج
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 p-4 md:p-8 font-sans" dir="rtl">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">لوحة تحكم التاجر</h1>
            <p className="text-zinc-400 text-sm mt-1" dir="ltr">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-zinc-800 hover:bg-rose-950/60 hover:text-rose-400 border border-zinc-700 hover:border-rose-900/50 text-zinc-300 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <LogOut className="w-4 h-4" />
            خروج
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-sky-400/10 border border-sky-400/20 flex items-center justify-center text-sky-400 shrink-0">
              <Eye className="w-7 h-7" />
            </div>
            <div>
              <p className="text-zinc-400 text-sm">إجمالي الزوار</p>
              <p className="text-3xl font-bold text-sky-400 font-mono mt-0.5">
                {(store.total_visitors || 0).toLocaleString()}
              </p>
            </div>
          </div>

          <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
            <h2 className="text-base font-semibold text-rose-400 mb-3 flex items-center gap-2">
              <Heart className="w-5 h-5 fill-rose-400" />
              المنتجات الأكثر إعجاباً
            </h2>
            {wishlistError && (
              <p className="text-rose-400 text-xs mb-2">خطأ في الإعجابات: {wishlistError}</p>
            )}
            {topWishlisted.length > 0 ? (
              <ul className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {topWishlisted.map((p, idx) => (
                  <li key={p.id} className="flex justify-between items-center text-sm bg-zinc-950/50 px-3 py-1.5 rounded-lg border border-zinc-800/60">
                    <span className="flex items-center gap-2 truncate">
                      <span className="text-zinc-500 font-mono text-xs">{idx + 1}.</span>
                      <span className="truncate">{p.name}</span>
                    </span>
                    <span className="bg-rose-950/60 text-rose-400 border border-rose-900/50 px-2 py-0.5 rounded-md text-xs shrink-0 font-mono">
                      {p.likes} ♥
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-zinc-500 text-sm">
                لا توجد إعجابات بعد على منتجات المتجر.
              </p>
            )}
          </div>
        </div>

        {/* Store Settings */}
        <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-amber-400">
            <Settings className="w-5 h-5" />
            إعدادات المتجر
          </h2>
          {settingsMessage && (
            <div
              className={`p-3 mb-4 rounded-lg text-sm border ${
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
                <label className="block text-sm text-zinc-300 mb-1.5 font-medium">اسم المتجر</label>
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-50 focus:outline-none focus:border-sky-400"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-300 mb-1.5 font-medium">رقم الواتساب</label>
                <input
                  type="text"
                  dir="ltr"
                  value={storeWhatsapp}
                  onChange={(e) => setStoreWhatsapp(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-50 focus:outline-none focus:border-sky-400"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm text-zinc-300 mb-1.5 font-medium">وصف المتجر</label>
              <textarea
                value={storeDesc}
                onChange={(e) => setStoreDesc(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 h-20 text-zinc-50 focus:outline-none focus:border-sky-400"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <input
                type="url"
                dir="ltr"
                value={storeFb}
                onChange={(e) => setStoreFb(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-zinc-50 focus:outline-none focus:border-sky-400"
                placeholder="رابط فيسبوك"
              />
              <input
                type="url"
                dir="ltr"
                value={storeTg}
                onChange={(e) => setStoreTg(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-zinc-50 focus:outline-none focus:border-sky-400"
                placeholder="رابط تيليغرام"
              />
              <input
                type="url"
                dir="ltr"
                value={storeWaChannel}
                onChange={(e) => setStoreWaChannel(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-zinc-50 focus:outline-none focus:border-sky-400"
                placeholder="رابط قناة واتساب"
              />
            </div>
            <button
              disabled={loadingSettings}
              type="submit"
              className="w-full bg-amber-400 text-zinc-950 font-bold p-2.5 rounded-lg hover:bg-amber-300 transition-colors disabled:opacity-50"
            >
              {loadingSettings ? "جاري الحفظ..." : "حفظ الإعدادات"}
            </button>
          </form>
        </div>

        {/* Categories */}
        <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-sky-400">
            <Tags className="w-5 h-5" />
            إدارة الأقسام
          </h2>
          <form onSubmit={handleAddCategory} className="flex gap-2 mb-4">
            <input
              required
              type="text"
              placeholder="اسم القسم الجديد..."
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              className="flex-grow bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-50 focus:outline-none focus:border-sky-400"
            />
            <button
              disabled={loading}
              type="submit"
              className="bg-sky-400 text-zinc-950 font-bold px-6 py-2.5 rounded-lg hover:bg-sky-300 transition-colors disabled:opacity-50"
            >
              إضافة
            </button>
          </form>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="bg-zinc-950 border border-zinc-800 px-3 py-1.5 rounded-lg flex items-center gap-2 text-sm"
              >
                <span>{cat.name}</span>
                <button
                  onClick={() => handleDeleteCategory(cat.id)}
                  className="text-zinc-500 hover:text-rose-400 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            {categories.length === 0 && (
              <p className="text-zinc-500 text-sm">لم تتم إضافة أقسام بعد.</p>
            )}
          </div>
        </div>

        {/* Products & FAQs grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Product Form */}
          <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 h-fit space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Package className="w-5 h-5 text-sky-400" />
                {editingProduct ? "تعديل المنتج" : "إضافة منتج جديد"}
              </h2>
              {editingProduct && (
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="text-xs text-rose-400 hover:underline"
                >
                  إلغاء التعديل
                </button>
              )}
            </div>

            {message && (
              <div
                className={`p-3 rounded-lg text-sm border ${
                  message.includes("✅")
                    ? "bg-emerald-950/40 border-emerald-900/50 text-emerald-400"
                    : "bg-rose-950/40 border-rose-900/50 text-rose-400"
                }`}
              >
                {message}
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="space-y-3">
              <input
                required
                type="text"
                placeholder="اسم المنتج"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-50 focus:outline-none focus:border-sky-400"
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-400 mb-1 block">السعر ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    dir="ltr"
                    placeholder="مثال: 10"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-50 focus:outline-none focus:border-sky-400"
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400 mb-1 block">السعر (ل.س)</label>
                  <input
                    type="number"
                    dir="ltr"
                    placeholder="مثال: 15000"
                    value={priceSyp}
                    onChange={(e) => setPriceSyp(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-50 focus:outline-none focus:border-sky-400"
                  />
                </div>
              </div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-50 focus:outline-none focus:border-sky-400"
              >
                <option value="">-- بدون قسم --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <div>
                <label className="text-xs text-zinc-400 mb-1.5 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5" />
                  صورة المنتج
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="w-full text-sm text-zinc-400 file:bg-sky-400/10 file:text-sky-400 file:border file:border-sky-400/20 file:rounded-lg file:px-4 file:py-1.5 file:text-xs hover:file:bg-sky-400/20 cursor-pointer"
                />
              </div>
              <textarea
                placeholder="وصف المنتج..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 h-20 text-zinc-50 focus:outline-none focus:border-sky-400"
              />
              <button
                disabled={loading}
                type="submit"
                className="w-full bg-sky-400 text-zinc-950 font-bold p-2.5 rounded-lg hover:bg-sky-300 transition-colors disabled:opacity-50"
              >
                {editingProduct ? "تحديث المنتج" : "إضافة المنتج"}
              </button>
            </form>
          </div>

          {/* Products List */}
          <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 h-fit">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Package className="w-5 h-5 text-sky-400" />
              المنتجات الحالية
              <span className="text-xs bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full font-mono">
                {products.length}
              </span>
            </h2>
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="flex justify-between items-center bg-zinc-950 p-2.5 rounded-lg border border-zinc-800 text-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {p.image_url ? (
                      <img
                        src={p.image_url}
                        alt={p.name}
                        className="w-9 h-9 rounded-lg object-cover shrink-0 border border-zinc-800"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
                        <ImageIcon className="w-4 h-4 text-zinc-600" />
                      </div>
                    )}
                    <span className="truncate font-medium">{p.name}</span>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => handleEditProduct(p)}
                      className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-sky-400 hover:border-sky-400/50 transition-colors"
                      title="تعديل"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(p.id)}
                      className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-rose-400 hover:border-rose-400/50 transition-colors"
                      title="حذف"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              {products.length === 0 && (
                <p className="text-zinc-500 text-sm text-center py-6">لا توجد منتجات بعد.</p>
              )}
            </div>
          </div>
        </div>

        {/* FAQs */}
        <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-sky-400">
            <HelpCircle className="w-5 h-5" />
            الأسئلة الشائعة (البوت الذكي)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <form onSubmit={handleAddFaq} className="space-y-3">
              <input
                required
                type="text"
                placeholder="السؤال"
                value={faqQuestion}
                onChange={(e) => setFaqQuestion(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-50 focus:outline-none focus:border-sky-400"
              />
              <textarea
                required
                placeholder="الجواب"
                value={faqAnswer}
                onChange={(e) => setFaqAnswer(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 h-20 text-zinc-50 focus:outline-none focus:border-sky-400"
              />
              <button
                disabled={loading}
                type="submit"
                className="w-full bg-sky-400 text-zinc-950 font-bold p-2.5 rounded-lg hover:bg-sky-300 transition-colors disabled:opacity-50"
              >
                إضافة السؤال
              </button>
            </form>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {faqs.map((f) => (
                <div
                  key={f.id}
                  className="bg-zinc-950 p-3 rounded-lg border border-zinc-800 text-sm space-y-1.5"
                >
                  <div className="flex justify-between items-start gap-2">
                    <p className="font-semibold text-sky-400">س: {f.question}</p>
                    <button
                      onClick={() => handleDeleteFaq(f.id)}
                      className="text-zinc-500 hover:text-rose-400 transition-colors shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-zinc-300 text-xs leading-relaxed">ج: {f.answer}</p>
                </div>
              ))}
              {faqs.length === 0 && (
                <p className="text-zinc-500 text-sm text-center py-6">لا توجد أسئلة مضافة بعد.</p>
              )}
            </div>
          </div>
        </div>

        {/* Logout bottom */}
        <div className="flex justify-center pt-2">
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
