"use client";
import ThemeToggle from "@/components/ThemeToggle";
import { useUI } from "@/components/UIProvider";
import { validateImageFile } from "@/lib/validateImage";
import { DAY_KEYS, DAY_LABELS, defaultWorkingHours, normalizeWorkingHours, formatTime12, type WorkingHours, type DayKey, type DayHours } from "@/lib/hours";
import { normalizeWhatsApp } from "@/lib/phone";
import { ClipboardList, User, Phone, MapPin, StickyNote, ChevronDown , Clock } from "lucide-react";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Eye, Heart, Settings, Package, Tags, HelpCircle, LogOut,
  Pencil, Trash2, X, ImageIcon, AlertCircle, Loader2, ExternalLink
} from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function StoreAdminPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [user, setUser] = useState<any>(null);
  const [store, setStore] = useState<any>(null);
  const [loadingPage, setLoadingPage] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [authError, setAuthError] = useState<"" | "not_found" | "unauthorized">("");

  const [topWishlisted, setTopWishlisted] = useState<any[]>([]);
  const [wishlistError, setWishlistError] = useState("");

  const [storeName, setStoreName] = useState("");
  const [storeDesc, setStoreDesc] = useState("");
  const [storeWhatsapp, setStoreWhatsapp] = useState("");
  const [storeFb, setStoreFb] = useState("");
  const [storeTg, setStoreTg] = useState("");
  const [storeWaChannel, setStoreWaChannel] = useState("");
  const [settingsMessage, setSettingsMessage] = useState("");
  const [loadingSettings, setLoadingSettings] = useState(false);

  const [name, setName] = useState("");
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
  const ui = useUI();
  const [hoursEnabled, setHoursEnabled] = useState(false);
  const [workingHours, setWorkingHours] = useState<WorkingHours>(defaultWorkingHours());
  const [loadingHours, setLoadingHours] = useState(false);
  const [hoursMessage, setHoursMessage] = useState("");

  const updateDay = (dk: DayKey, patch: Partial<DayHours>) => {
    setWorkingHours((prev) => ({
      ...prev,
      [dk]: { ...(prev[dk] || { open: false, from: "09:00", to: "17:00" }), ...patch },
    }));
  };

  const handleSaveHours = async () => {
    if (!store) return;
    setLoadingHours(true);
    setHoursMessage("");
    try {
      const { error } = await supabase.from("stores").update({
        working_hours: workingHours,
        working_hours_enabled: hoursEnabled,
      }).eq("id", store.id);
      if (error) throw error;
      setHoursMessage("✅ تم حفظ ساعات العمل");
    } catch (e: any) {
      setHoursMessage("❌ " + (e?.message || "فشل حفظ ساعات العمل"));
    } finally {
      setLoadingHours(false);
    }
  };

  const [orders, setOrders] = useState<any[]>([]);
  const [ordersError, setOrdersError] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [expandedOrders, setExpandedOrders] = useState<Record<string, boolean>>({});
  const toggleOrder = (id: string) => setExpandedOrders((prev) => ({ ...prev, [id]: !prev[id] }));
  const ORDER_STATUS: Record<string, { label: string; cls: string }> = {
    new: { label: "جديد", cls: "bg-sky-500/10 text-sky-400 border-sky-500/40" },
    processing: { label: "قيد التجهيز", cls: "bg-amber-500/10 text-amber-400 border-amber-500/40" },
    delivered: { label: "تم التسليم", cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/40" },
    cancelled: { label: "ملغي", cls: "bg-rose-500/10 text-rose-400 border-rose-500/40" },
  };
  const filteredOrders = orderStatusFilter === "all" ? orders : orders.filter((o: any) => o.status === orderStatusFilter);

  // 🎨 White-label colors
  const primaryColor = store?.primary_color || "#38bdf8";
  const secondaryColor = store?.secondary_color || "#34d399";
  const backgroundColor = store?.background_color || "#09090b";

  const getDaysLeft = (dateStr: string | null | undefined): number | null => {
    if (!dateStr) return null;
    const end = new Date(dateStr + "T23:59:59");
    const now = new Date();
    return Math.floor((end.getTime() - now.getTime()) / 86400000);
  };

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

      const { data: o } = await supabase
        .from("orders")
        .select("*")
        .eq("store_id", sId)
        .order("created_at", { ascending: false });
      setOrders(o || []);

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
    const check = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user || !user.email) {
          window.location.replace("/login");
          return;
        }
        setUser(user);

        const { data: storeData } = await supabase
          .from("stores")
          .select("*")
          .eq("slug", slug)
          .maybeSingle();

        if (!storeData) {
          setAuthError("not_found");
          setErrorMessage("المتجر المطلوب غير موجود.");
          setLoadingPage(false);
          return;
        }

        const emailMatches = !!storeData.owner_email && storeData.owner_email.toLowerCase() === user.email.toLowerCase();
        const idMatches = !!storeData.owner_user_id && storeData.owner_user_id === user.id;
        const isOwner = idMatches || emailMatches;
        let isSuperAdmin = false;
        if (!isOwner) {
          try {
            const { data: roleData } = await supabase.from("user_roles").select("role").eq("user_id", user.id).maybeSingle();
            isSuperAdmin = roleData?.role === "super_admin";
          } catch {}
        }
        if (!isOwner && !isSuperAdmin) {
          setAuthError("unauthorized");
          setErrorMessage("غير مصرح لك بالوصول إلى لوحة تحكم هذا المتجر.");
          setLoadingPage(false);
          return;
        }

        setStore(storeData);
        setHoursEnabled(!!storeData.working_hours_enabled);
        setWorkingHours(normalizeWorkingHours(storeData.working_hours));
        setStoreName(storeData.name || "");
        setStoreDesc(storeData.description || "");
        setStoreWhatsapp(storeData.owner_whatsapp || "");
        setStoreFb(storeData.facebook_url || "");
        setStoreTg(storeData.telegram_url || "");
        setStoreWaChannel(storeData.whatsapp_channel_url || "");

        await fetchData(storeData.id);
      } catch (err) {
        console.error("Auth error:", err);
        setErrorMessage("حدث خطأ أثناء التحقق من الحساب.");
        setLoadingPage(false);
      }
    };
    if (slug) check();
  }, [slug]);

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    setOrdersError("");
    const prev = orders;
    setOrders((os: any[]) => os.map((o) => (o.id === orderId ? { ...o, status } : o)));
    const { error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", orderId)
      .eq("store_id", store?.id);
    if (error) {
      setOrders(prev);
      setOrdersError("فشل تحديث حالة الطلب: " + error.message);
    }
  };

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
    setPriceSyp("");
    setDescription("");
    setImageFile(null);
    setSelectedCategory("");
    setMessage("");
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!store) return;
    if (!priceSyp) {
      setMessage("يجب إدخال السعر على الأقل.");
      return;
    }

    setLoading(true);
    setMessage("");
    let imageUrl = editingProduct ? editingProduct.image_url : "";

    if (imageFile) {
      const imgErr = validateImageFile(imageFile);
      if (imgErr) {
        ui.error(imgErr);
        setMessage(imgErr);
        setLoading(false);
        return;
      }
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
      price: 0,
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
    setPriceSyp(p.price_syp ? p.price_syp.toString() : "");
    setDescription(p.description || "");
    setSelectedCategory(p.category_id || "");
    setMessage("");
    window.scrollTo(0, 0);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!(await ui.confirm({ message: "هل أنت متأكد من الحذف؟", danger: true, confirmText: "حذف" })) || !store) return;
    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id)
      .eq("store_id", store.id);
    if (error) ui.error("خطأ: " + error.message);
    await fetchData(store.id);
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!store || !newCategoryName.trim()) return;
    setLoading(true);
    const { error } = await supabase
      .from("categories")
      .insert({ store_id: store.id, name: newCategoryName.trim() });
    if (error) ui.error("خطأ: " + error.message);
    else {
      setNewCategoryName("");
      await fetchData(store.id);
    }
    setLoading(false);
  };

  const handleDeleteCategory = async (id: string) => {
    if (!(await ui.confirm({ message: "هل أنت متأكد من الحذف؟", danger: true, confirmText: "حذف" })) || !store) return;
    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", id)
      .eq("store_id", store.id);
    if (error) ui.error("خطأ: " + error.message);
    await fetchData(store.id);
  };

  const handleAddFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!store) return;
    setLoading(true);
    const { error } = await supabase
      .from("faqs")
      .insert({ store_id: store.id, question: faqQuestion, answer: faqAnswer });
    if (error) ui.error("خطأ: " + error.message);
    else {
      setFaqQuestion("");
      setFaqAnswer("");
      await fetchData(store.id);
    }
    setLoading(false);
  };

  const handleDeleteFaq = async (id: string) => {
    if (!(await ui.confirm({ message: "هل أنت متأكد من الحذف؟", danger: true, confirmText: "حذف" })) || !store) return;
    const { error } = await supabase
      .from("faqs")
      .delete()
      .eq("id", id)
      .eq("store_id", store.id);
    if (error) ui.error("خطأ: " + error.message);
    await fetchData(store.id);
  };

  if (loadingPage) {
    return (
      <div data-store-root
        className="min-h-screen flex flex-col items-center justify-center gap-3 font-sans"
        dir="rtl"
        style={{ backgroundColor }}
      >
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: primaryColor }} />
        <p className="text-zinc-400 text-sm">جاري تحميل لوحة التحكم...</p>
      </div>
    );
  }

  if (authError === "not_found") {
    return (
      <div data-store-root
        className="min-h-screen text-zinc-50 flex flex-col items-center justify-center p-6 text-center font-sans"
        dir="rtl"
        style={{ backgroundColor }}
      >
        <div className="bg-rose-950/30 border border-rose-900/50 p-8 rounded-2xl max-w-md w-full space-y-4">
          <AlertCircle className="w-12 h-12 text-rose-400 mx-auto" />
          <h1 className="text-xl font-bold text-rose-400">المتجر غير موجود</h1>
          <p className="text-zinc-300 text-sm">{errorMessage}</p>
          <Link href="/" className="text-sky-400 hover:underline text-sm">
            العودة للرئيسية
          </Link>
        </div>
      </div>
    );
  }

  if (authError === "unauthorized") {
    return (
      <div data-store-root
        className="min-h-screen text-zinc-50 flex flex-col items-center justify-center p-6 text-center font-sans"
        dir="rtl"
        style={{ backgroundColor: "#09090b" }}
      >
        <div className="bg-rose-950/30 border border-rose-900/50 p-8 rounded-2xl max-w-md w-full space-y-4">
          <AlertCircle className="w-12 h-12 text-rose-400 mx-auto" />
          <h1 className="text-xl font-bold text-rose-400">غير مصرح</h1>
          <p className="text-zinc-300 text-sm">{errorMessage}</p>
          <Link href={`/store/${slug}`} className="text-sky-400 hover:underline text-sm">
            زيارة واجهة المتجر
          </Link>
        </div>
      </div>
    );
  }

  if (!store) return null;

  return (
    <div data-store-root
      className="min-h-screen text-zinc-50 p-4 md:p-8 font-sans"
      dir="rtl"
      style={{ backgroundColor }}
    >
      <div className="max-w-5xl mx-auto space-y-8">
        {(() => {
          const daysLeft = getDaysLeft(store.subscription_end);
          const isSuspended = store.subscription_status === "suspended";
          if (isSuspended) {
            return (
              <div className="bg-rose-950/40 border border-rose-500/50 rounded-2xl p-4 text-sm text-rose-200 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-rose-300">اشتراكك موقوف حالياً</p>
                  <p className="text-xs text-rose-200/80 mt-1">تم إيقاف المتجر مؤقتاً — يرجى التواصل مع إدارة منصة HAEDR لتجديد الاشتراك وإعادة التفعيل.</p>
                </div>
              </div>
            );
          }
          if (daysLeft !== null && daysLeft < 0) {
            return (
              <div className="bg-rose-950/40 border border-rose-500/50 rounded-2xl p-4 text-sm text-rose-200 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-rose-300">انتهى اشتراك المتجر</p>
                  <p className="text-xs text-rose-200/80 mt-1">انتهى الاشتراك بتاريخ {store.subscription_end} — يرجى التجديد لضمان استمرار عمل المتجر واستقبال الطلبات.</p>
                </div>
              </div>
            );
          }
          if (daysLeft !== null && daysLeft <= 3) {
            return (
              <div className="bg-amber-950/40 border border-amber-500/50 rounded-2xl p-4 text-sm text-amber-200 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-amber-300">تنبيه: اشتراكك ينتهي قريباً</p>
                  <p className="text-xs text-amber-200/80 mt-1">متبقي {daysLeft === 0 ? "أقل من يوم" : daysLeft + " يوم"} على انتهاء الاشتراك ({store.subscription_end}) — يرجى التجديد لتجنب إيقاف المتجر.</p>
                </div>
              </div>
            );
          }
          return null;
        })()}

        {/* 🎨 Header — White-label */}
        <div className="bg-zinc-900/80 backdrop-blur p-5 rounded-2xl border border-zinc-800 flex justify-between items-center gap-3 flex-wrap">
          <div className="flex items-center gap-3 min-w-0">
            {store.logo_url ? (
              <img
                src={store.logo_url}
                alt={store.name}
                className="w-12 h-12 rounded-full object-cover shrink-0"
                style={{ border: `2px solid ${primaryColor}` }}
              />
            ) : (
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 text-zinc-950 font-bold text-lg"
                style={{ backgroundColor: primaryColor }}
              >
                {store.name?.charAt(0) || "S"}
              </div>
            )}
            <div className="min-w-0">
              <h1
                className="text-xl md:text-2xl font-bold truncate"
                style={{ color: primaryColor }}
              >
                {store.name}
              </h1>
              <p className="text-zinc-400 text-xs truncate">لوحة تحكم المتجر</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />
<Link
              href={`/store/${slug}`}
              target="_blank"
              className="p-2.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-300 hover:bg-zinc-700 transition"
              title="معاينة المتجر"
            >
              <ExternalLink className="w-4 h-4" />
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-zinc-800 hover:bg-rose-950/60 hover:text-rose-400 border border-zinc-700 hover:border-rose-900/50 text-zinc-300 px-3 py-2 rounded-lg text-sm font-medium transition"
            >
              <LogOut className="w-4 h-4" />
              خروج
            </button>
          </div>
        </div>

        {/* 📊 Stats — White-label */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-zinc-900/80 p-6 rounded-2xl border border-zinc-800 flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: `${primaryColor}20`,
                border: `1px solid ${primaryColor}40`,
                color: primaryColor,
              }}
            >
              <Eye className="w-7 h-7" />
            </div>
            <div>
              <p className="text-zinc-400 text-sm">إجمالي الزوار</p>
              <p
                className="text-3xl font-bold font-mono mt-0.5"
                style={{ color: primaryColor }}
              >
                {(store.total_visitors || 0).toLocaleString()}
              </p>
            </div>
          </div>

          <div className="bg-zinc-900/80 p-6 rounded-2xl border border-zinc-800">
            <h2
              className="text-base font-semibold mb-3 flex items-center gap-2"
              style={{ color: secondaryColor }}
            >
              <Heart className="w-5 h-5" style={{ fill: secondaryColor }} />
              المنتجات الأكثر إعجاباً
            </h2>
            {wishlistError && (
              <p className="text-rose-400 text-xs mb-2">
                خطأ في الإعجابات: {wishlistError}
              </p>
            )}
            {topWishlisted.length > 0 ? (
              <ul className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {topWishlisted.map((p, idx) => (
                  <li
                    key={p.id}
                    className="flex justify-between items-center text-sm bg-zinc-950/50 px-3 py-1.5 rounded-lg border border-zinc-800/60"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className="text-zinc-500 font-mono text-xs">
                        {idx + 1}.
                      </span>
                      <span className="truncate">{p.name}</span>
                    </span>
                    <span
                      className="px-2 py-0.5 rounded-md text-xs shrink-0 font-mono"
                      style={{
                        backgroundColor: `${secondaryColor}20`,
                        color: secondaryColor,
                        border: `1px solid ${secondaryColor}40`,
                      }}
                    >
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

        {/* 🛒 Orders */}
        <div className="bg-zinc-900/80 p-6 rounded-2xl border border-zinc-800">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: primaryColor }}>
            <ClipboardList className="w-5 h-5" />
            الطلبات ({orders.length})
          </h2>

          <div className="flex flex-wrap gap-2 mb-4">
            {["all", "new", "processing", "delivered", "cancelled"].map((st) => (
              <button
                key={st}
                onClick={() => setOrderStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${orderStatusFilter === st ? "bg-emerald-400/10 border-emerald-400 text-emerald-400" : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-600"}`}
              >
                {st === "all" ? `الكل (${orders.length})` : `${ORDER_STATUS[st].label} (${orders.filter((o: any) => o.status === st).length})`}
              </button>
            ))}
          </div>

          {ordersError && (
            <p className="text-rose-400 text-xs mb-2">{ordersError}</p>
          )}

                    {filteredOrders.length === 0 ? (
            <p className="text-zinc-500 text-sm">
              {orderStatusFilter === "all" ? "لا توجد طلبات بعد." : "لا توجد طلبات بهذه الحالة."}
            </p>
          ) : (
            <div className="space-y-2.5">
              {filteredOrders.map((o: any) => {
                const isOpen = !!expandedOrders[o.id];
                const st = ORDER_STATUS[o.status] || { label: o.status, cls: "" };
                return (
                  <div key={o.id} className="bg-zinc-950/60 border border-zinc-800 rounded-xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => toggleOrder(o.id)}
                      className="w-full flex items-center justify-between gap-2 p-3.5 text-right hover:bg-zinc-900/60 transition"
                    >
                      <div className="flex items-center gap-2 flex-wrap min-w-0">
                        <span className="font-mono font-bold" style={{ color: primaryColor }}>#{o.order_number}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-md border ${st.cls}`}>
                          {st.label}
                        </span>
                        <span className="text-zinc-300 text-sm truncate">{o.customer_name}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-emerald-400 font-mono font-bold text-sm">{o.total_syp} ل.س</span>
                        <ChevronDown className={`w-4 h-4 text-zinc-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                      </div>
                    </button>

                    {isOpen && (
                      <div className="p-4 pt-2 space-y-3 border-t border-zinc-800/80">
                        <div className="text-xs text-zinc-500">
                          {new Date(o.created_at).toLocaleString("ar-SY")}
                        </div>

                        <div className="text-sm text-zinc-300 space-y-1">
                          <p className="flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-zinc-500 shrink-0" /> {o.customer_name}</p>
                          <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-zinc-500 shrink-0" /> <a href={`tel:${o.customer_phone}`} dir="ltr" className="hover:text-sky-400">{o.customer_phone}</a></p>
                          {o.customer_address && <p className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-zinc-500 shrink-0" /> {o.customer_address}</p>}
                          {o.notes && <p className="flex items-center gap-1.5 text-zinc-400"><StickyNote className="w-3.5 h-3.5 text-zinc-500 shrink-0" /> {o.notes}</p>}
                        </div>

                        <ul className="text-sm bg-zinc-900/60 rounded-lg p-3 space-y-2">
                          {(o.items || []).map((it: any, idx: number) => {
                            const pr = products.find((x: any) => x.id === it.product_id);
                            return (
                              <li key={idx} className="flex items-center justify-between gap-2 text-zinc-300">
                                <div className="flex items-center gap-2 min-w-0">
                                  {pr?.image_url ? (
                                    <img src={pr.image_url} alt={it.name} className="w-9 h-9 rounded object-cover border border-zinc-800 shrink-0" />
                                  ) : (
                                    <div className="w-9 h-9 rounded bg-zinc-800 shrink-0" />
                                  )}
                                  <a
                                    href={`/store/${slug}/product/${it.product_id}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="truncate hover:text-sky-400 underline decoration-zinc-700"
                                  >
                                    {it.name} × {it.quantity}
                                  </a>
                                </div>
                                <span className="font-mono text-zinc-400 shrink-0">{it.total_syp} ل.س</span>
                              </li>
                            );
                          })}
                        </ul>

                        <div className="flex flex-wrap gap-2">
                          {["new", "processing", "delivered", "cancelled"].filter((s) => s !== o.status).map((s) => (
                            <button
                              key={s}
                              onClick={() => handleUpdateOrderStatus(o.id, s)}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 border border-zinc-700 text-zinc-300 hover:border-emerald-400 hover:text-emerald-400 transition"
                            >
                              {ORDER_STATUS[s].label}
                            </button>
                          ))}
                          <a
                            href={`https://wa.me/${normalizeWhatsApp(o.customer_phone)}?text=${encodeURIComponent(
                              `مرحباً ${o.customer_name}، بخصوص طلبك #${o.order_number} من ${store?.name || ""}:\n` +
                              (o.items || []).map((it: any) => `• ${it.name} × ${it.quantity} = ${it.total_syp} ل.س`).join("\n") +
                              `\nالإجمالي: ${o.total_syp} ل.س`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-zinc-950 hover:opacity-90 transition"
                            style={{ backgroundColor: secondaryColor }}
                          >
                            واتساب الزبون
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ⚙️ Store Settings */}
        <div className="bg-zinc-900/80 p-6 rounded-2xl border border-zinc-800">
          <h2
            className="text-lg font-semibold mb-4 flex items-center gap-2"
            style={{ color: primaryColor }}
          >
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
                <label className="block text-sm text-zinc-300 mb-1.5 font-medium">
                  اسم المتجر
                </label>
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-50 focus:outline-none focus:border-sky-400"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-300 mb-1.5 font-medium">
                  رقم الواتساب
                </label>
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
              <label className="block text-sm text-zinc-300 mb-1.5 font-medium">
                وصف المتجر
              </label>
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
              className="w-full text-zinc-950 font-bold p-2.5 rounded-lg hover:opacity-90 transition disabled:opacity-50"
              style={{ backgroundColor: primaryColor }}
            >
              {loadingSettings ? "جاري الحفظ..." : "حفظ الإعدادات"}
            </button>
          </form>
        </div>

        {/* 🏷️ Categories */}
        <div className="bg-zinc-900/80 p-6 rounded-2xl border border-zinc-800">
          <h2
            className="text-lg font-semibold mb-4 flex items-center gap-2"
            style={{ color: primaryColor }}
          >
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
              className="flex-1 min-w-0 bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-50 focus:outline-none focus:border-sky-400"
            />
            <button
              disabled={loading}
              type="submit"
              className="shrink-0 whitespace-nowrap text-zinc-950 font-bold px-5 py-2.5 rounded-lg hover:opacity-90 transition disabled:opacity-50"
              style={{ backgroundColor: primaryColor }}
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
                  className="text-zinc-500 hover:text-rose-400 transition"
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

        {/* 📦 Products & FAQs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Product Form */}
          <div className="bg-zinc-900/80 p-6 rounded-2xl border border-zinc-800 h-fit space-y-4">
            <div className="flex justify-between items-center">
              <h2
                className="text-lg font-semibold flex items-center gap-2"
                style={{ color: primaryColor }}
              >
                <Package className="w-5 h-5" />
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
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="text-xs text-zinc-400 mb-1 block">
                    السعر (ل.س)
                  </label>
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
                  className="w-full text-sm text-zinc-400 file:bg-zinc-800 file:text-zinc-200 file:border file:border-zinc-700 file:rounded-lg file:px-4 file:py-1.5 file:text-xs hover:file:bg-zinc-700 cursor-pointer"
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
                className="w-full text-zinc-950 font-bold p-2.5 rounded-lg hover:opacity-90 transition disabled:opacity-50"
                style={{ backgroundColor: primaryColor }}
              >
                {editingProduct ? "تحديث المنتج" : "إضافة المنتج"}
              </button>
            </form>
          </div>

          {/* Products List */}
          <div className="bg-zinc-900/80 p-6 rounded-2xl border border-zinc-800 h-fit">
            <h2
              className="text-lg font-semibold mb-4 flex items-center gap-2"
              style={{ color: primaryColor }}
            >
              <Package className="w-5 h-5" />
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
                <p className="text-zinc-500 text-sm text-center py-6">
                  لا توجد منتجات بعد.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ❓ FAQs */}
        <div className="bg-zinc-900/80 p-6 rounded-2xl border border-zinc-800">
          <h2
            className="text-lg font-semibold mb-4 flex items-center gap-2"
            style={{ color: primaryColor }}
          >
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
                className="w-full text-zinc-950 font-bold p-2.5 rounded-lg hover:opacity-90 transition disabled:opacity-50"
                style={{ backgroundColor: primaryColor }}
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
                    <p className="font-semibold" style={{ color: primaryColor }}>
                      س: {f.question}
                    </p>
                    <button
                      onClick={() => handleDeleteFaq(f.id)}
                      className="text-zinc-500 hover:text-rose-400 transition shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-zinc-300 text-xs leading-relaxed">
                    ج: {f.answer}
                  </p>
                </div>
              ))}
              {faqs.length === 0 && (
                <p className="text-zinc-500 text-sm text-center py-6">
                  لا توجد أسئلة مضافة بعد.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Working Hours */}
        <div className="bg-zinc-900/80 p-6 rounded-2xl border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h2 className="text-lg font-semibold flex items-center gap-2" style={{ color: primaryColor }}>
              <Clock className="w-5 h-5" />
              ساعات العمل
            </h2>
            <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={hoursEnabled}
                onChange={(e) => setHoursEnabled(e.target.checked)}
                className="accent-sky-400 w-4 h-4"
              />
              تفعيل عرض ساعات العمل للزبائن
            </label>
          </div>

          <div className="space-y-2">
            {DAY_KEYS.map((dk) => {
              const d = workingHours[dk] || { open: false, from: "09:00", to: "17:00" };
              return (
                <div key={dk} className="flex items-center gap-2 flex-wrap bg-zinc-950/60 border border-zinc-800 rounded-lg p-2">
                  <span className="w-16 text-sm text-zinc-300 shrink-0">{DAY_LABELS[dk]}</span>
                  <label className="flex items-center gap-1.5 text-xs text-zinc-400 shrink-0 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={d.open}
                      onChange={(e) => updateDay(dk, { open: e.target.checked })}
                      className="accent-emerald-400"
                    />
                    مفتوح
                  </label>
                  <input
                    type="time"
                    value={d.from}
                    disabled={!d.open}
                    onChange={(e) => updateDay(dk, { from: e.target.value })}
                    className="bg-zinc-900 border border-zinc-800 rounded-md px-2 py-1 text-xs text-zinc-100 disabled:opacity-40"
                  />
                  <span className="text-zinc-500 text-xs">إلى</span>
                  <input
                    type="time"
                    value={d.to}
                    disabled={!d.open}
                    onChange={(e) => updateDay(dk, { to: e.target.value })}
                    className="bg-zinc-900 border border-zinc-800 rounded-md px-2 py-1 text-xs text-zinc-100 disabled:opacity-40"
                  />
                  {d.open && (
                    <span className="text-[10px] text-zinc-500 font-mono" dir="ltr">({formatTime12(d.from)} — {formatTime12(d.to)})</span>
                  )}
                </div>
              );
            })}
          </div>

          {hoursMessage && (
            <p className={`text-sm ${hoursMessage.includes("✅") ? "text-emerald-400" : "text-rose-400"}`}>
              {hoursMessage}
            </p>
          )}

          <button
            type="button"
            onClick={handleSaveHours}
            disabled={loadingHours}
            className="w-full py-2.5 rounded-lg font-bold text-zinc-950 hover:opacity-90 transition disabled:opacity-50"
            style={{ backgroundColor: primaryColor }}
          >
            {loadingHours ? "جاري حفظ ساعات العمل..." : "حفظ ساعات العمل"}
          </button>
        </div>


        {/* 🦶 Footer — White-label */}
        <footer className="text-center py-6 text-zinc-500 text-xs border-t border-zinc-800">
          متجر {store.name} © {new Date().getFullYear()}
        </footer>
      </div>
    </div>
  );
}
