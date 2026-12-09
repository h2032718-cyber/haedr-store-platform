"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function AdminPage() {
  const [user, setUser] = useState<any>(null);
  const [storeId, setStoreId] = useState<string | null>(null);
  const [loadingPage, setLoadingPage] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [priceSyp, setPriceSyp] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  const [categories, setCategories] = useState<any[]>([]);
  const [newCategoryName, setNewCategoryName] = useState("");

  const [faqs, setFaqs] = useState<any[]>([]);
  const [faqQuestion, setFaqQuestion] = useState("");
  const [faqAnswer, setFaqAnswer] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const fetchData = async (sId: string) => {
    const { data: p } = await supabase.from("products").select("*").eq("store_id", sId).order("created_at", { ascending: false });
    const { data: f } = await supabase.from("faqs").select("*").eq("store_id", sId).order("created_at", { ascending: false });
    const { data: c } = await supabase.from("categories").select("*").eq("store_id", sId).order("created_at", { ascending: true });
    if (p) setProducts(p);
    if (f) setFaqs(f);
    if (c) setCategories(c);
    setLoadingPage(false);
  };

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { window.location.replace("/login"); return; }
      setUser(session.user);
      const { data: store } = await supabase.from("stores").select("id").eq("owner_email", session.user.email).maybeSingle();
      if (store) { setStoreId(store.id); fetchData(store.id); } 
      else { setErrorMessage(`عذراً، لا يوجد متجر مرتبط بحسابك.`); setLoadingPage(false); }
    };
    checkUser();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.replace("/login");
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeId) return;
    
    // التحقق من وجود سعر واحد على الأقل
    if (!price && !priceSyp) {
      setMessage("خطأ: يجب إدخال سعر بالدولار أو بالليرة السورية على الأقل.");
      return;
    }

    setLoading(true); setMessage("");
    let imageUrl = editingProduct ? editingProduct.image_url : "";

    if (imageFile) {
      const fileName = `${Date.now()}-${imageFile.name}`;
      const { error: uploadError } = await supabase.storage.from("products").upload(fileName, imageFile);
      if (uploadError) { setMessage("خطأ في رفع الصورة: " + uploadError.message); setLoading(false); return; }
      const { data: urlData } = supabase.storage.from("products").getPublicUrl(fileName);
      imageUrl = urlData.publicUrl;
    }

    // معالجة الأسعار: إذا كانت فارغة نضعها 0
    const productData = { 
      name, 
      price: price ? parseFloat(price) : 0, 
      price_syp: priceSyp ? parseFloat(priceSyp) : 0, 
      description, 
      image_url: imageUrl,
      category_id: selectedCategory || null 
    };

    let error;
    if (editingProduct) {
      const { error: updateError } = await supabase.from("products").update(productData).eq("id", editingProduct.id);
      error = updateError;
    } else {
      const { error: insertError } = await supabase.from("products").insert({ ...productData, store_id: storeId });
      error = insertError;
    }

    if (error) setMessage("حدث خطأ: " + error.message);
    else {
      setMessage(editingProduct ? "✅ تم تعديل المنتج!" : "✅ تم إضافة المنتج!");
      setEditingProduct(null); setName(""); setPrice(""); setPriceSyp(""); setDescription(""); setImageFile(null); setSelectedCategory("");
      fetchData(storeId);
    }
    setLoading(false);
  };

  const handleEditProduct = (p: any) => {
    setEditingProduct(p); 
    setName(p.name); 
    setPrice(p.price > 0 ? p.price.toString() : ""); 
    setPriceSyp(p.price_syp > 0 ? p.price_syp.toString() : ""); 
    setDescription(p.description || ""); 
    setImageFile(null); 
    setSelectedCategory(p.category_id || "");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("حذف المنتج؟") || !storeId) return;
    await supabase.from("products").delete().eq("id", id);
    fetchData(storeId);
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeId || !newCategoryName.trim()) return;
    setLoading(true);
    const { error } = await supabase.from("categories").insert({ store_id: storeId, name: newCategoryName.trim() });
    if (error) alert("خطأ: " + error.message);
    else { setNewCategoryName(""); fetchData(storeId); }
    setLoading(false);
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm("حذف هذا القسم؟") || !storeId) return;
    await supabase.from("categories").delete().eq("id", id);
    fetchData(storeId);
  };

  const handleAddFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeId) return;
    setLoading(true);
    const { error } = await supabase.from("faqs").insert({ store_id: storeId, question: faqQuestion, answer: faqAnswer });
    if (error) alert("خطأ: " + error.message);
    else { setFaqQuestion(""); setFaqAnswer(""); fetchData(storeId); }
    setLoading(false);
  };

  const handleDeleteFaq = async (id: string) => {
    if (!confirm("حذف هذا السؤال؟") || !storeId) return;
    await supabase.from("faqs").delete().eq("id", id);
    fetchData(storeId);
  };

  if (loadingPage) return <div className="min-h-screen bg-black text-white flex items-center justify-center">جاري التحقق...</div>;
  
  if (!storeId) return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-8 text-center" dir="rtl">
      <div className="bg-red-900/20 border border-red-500/50 p-8 rounded-2xl max-w-md w-full">
        <h1 className="text-2xl text-red-500 mb-4">⛔ غير مصرح بالدخول</h1>
        <p className="text-gray-300 mb-6">{errorMessage}</p>
        <button onClick={handleLogout} className="bg-red-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-red-500 w-full transition">تسجيل خروج</button>
      </div>
    </div>
  );
  
  return (
    <div className="min-h-screen bg-zinc-900 text-white p-4 md:p-8 flex flex-col" dir="rtl">
      <div className="max-w-5xl mx-auto w-full flex-grow space-y-8">
        
        <div className="bg-zinc-800 p-4 rounded-xl mb-6 border border-zinc-700">
          <h1 className="text-2xl font-bold text-[#00d2ff]">لوحة تحكم المتجر</h1>
          <p className="text-gray-400 text-sm mt-1" dir="ltr">{user?.email}</p>
        </div>

        <div className="bg-zinc-800 p-6 rounded-xl border border-zinc-700">
          <h2 className="text-xl mb-4 font-bold text-[#00ff88]">📑 إدارة أقسام المتجر</h2>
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
          <div className="bg-zinc-800 p-6 rounded-xl border border-zinc-700 h-fit">
            <h2 className="text-xl mb-4 font-bold">{editingProduct ? "تعديل المنتج" : "إضافة منتج"}</h2>
            {message && <div className="p-3 mb-4 rounded bg-red-900/50 text-red-300 text-sm">{message}</div>}
            <form onSubmit={handleSaveProduct} className="space-y-3">
              <input required type="text" placeholder="اسم المنتج" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2" />
              
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">السعر ($) - اختياري</label>
                  <input type="number" step="0.01" placeholder="مثال: 10" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">السعر (ل.س) - اختياري</label>
                  <input type="number" placeholder="مثال: 15000" value={priceSyp} onChange={(e) => setPriceSyp(e.target.value)} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2" />
                </div>
              </div>

              <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-white">
                <option value="">-- بدون قسم --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>

              <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="w-full text-sm file:bg-[#00d2ff] file:text-black file:rounded-full file:px-4 file:py-1 file:border-0" />
              <textarea placeholder="الوصف" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2 h-16"></textarea>
              <button disabled={loading} type="submit" className="w-full bg-[#00d2ff] text-black font-bold p-2 rounded-lg">{editingProduct ? "حفظ التعديلات" : "إضافة"}</button>
            </form>
          </div>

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
        
        <div className="bg-zinc-800 p-6 rounded-xl border border-[#00d2ff] mt-8">
          <h2 className="text-xl mb-4 font-bold text-[#00d2ff]">🤖 إدارة ذكاء البوت (الأسئلة والأجوبة)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <form onSubmit={handleAddFaq} className="space-y-3">
              <input required type="text" placeholder="السؤال" value={faqQuestion} onChange={(e) => setFaqQuestion(e.target.value)} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2" />
              <textarea required placeholder="الجواب" value={faqAnswer} onChange={(e) => setFaqAnswer(e.target.value)} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2 h-20"></textarea>
              <button disabled={loading} type="submit" className="w-full bg-[#00d2ff] text-black font-bold p-2 rounded-lg">إضافة للسجل</button>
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
      </div>

      <div className="max-w-5xl mx-auto w-full mt-12 mb-8 flex justify-center">
        <button onClick={handleLogout} className="bg-red-900/30 border border-red-900/50 text-red-400 px-12 py-3 rounded-xl hover:bg-red-500 hover:text-white transition font-bold w-full md:w-1/2 shadow-lg">
          تسجيل الخروج بأمان
        </button>
      </div>
    </div>
  );
}
