"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { normalizeWhatsApp } from "@/lib/phone";
import { ShoppingCart, X, Plus, Minus, Trash2, Send, CheckCircle2, Loader2, Image as ImageIcon } from "lucide-react";

type CartItem = {
  product_id: string;
  name: string;
  price_syp: number;
  image_url?: string | null;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  addItem: (p: { id: string; name: string; price_syp: number; image_url?: string | null }) => void;
  updateQty: (id: string, qty: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  totalSyp: number;
  totalCount: number;
  openCart: () => void;
  closeCart: () => void;
  isOpen: boolean;
};

const CartContext = createContext<CartContextValue | null>(null);

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

export default function CartProvider({
  children,
  storeSlug,
  storeName,
  whatsapp,
  primaryColor,
}: {
  children: ReactNode;
  storeSlug: string;
  storeName: string;
  whatsapp: string;
  primaryColor: string;
}) {
  const pathname = usePathname();
  const isAdmin = pathname?.includes("/admin") ?? false;
  const storageKey = `haedr_cart_${storeSlug}`;

  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [orderResult, setOrderResult] = useState<{ order_number: number; total_syp: number; items: any[] } | null>(null);
  const [shareBusy, setShareBusy] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {}
    setLoaded(true);
  }, [storageKey]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {}
  }, [items, loaded, storageKey]);

  const addItem = (p: { id: string; name: string; price_syp: number; image_url?: string | null }) => {
    setOrderResult(null);
    if (!p.price_syp || p.price_syp <= 0) {
      setError("هذا المنتج غير متوفر للطلب حالياً (السعر عند الطلب)");
      setIsOpen(true);
      return;
    }
    setItems((prev) => {
      const found = prev.find((i) => i.product_id === p.id);
      if (found) {
        return prev.map((i) => i.product_id === p.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { product_id: p.id, name: p.name, price_syp: p.price_syp, image_url: p.image_url ?? null, quantity: 1 }];
    });
    setError("");
  };

  const updateQty = (id: string, qty: number) => {
    setItems((prev) => prev.map((i) => i.product_id === id ? { ...i, quantity: Math.max(1, qty) } : i));
  };

  const removeItem = (id: string) => setItems((prev) => prev.filter((i) => i.product_id !== id));
  const clearCart = () => setItems([]);

  const totalSyp = useMemo(() => items.reduce((s, i) => s + i.price_syp * i.quantity, 0), [items]);
  const totalCount = useMemo(() => items.reduce((s, i) => s + i.quantity, 0), [items]);

  const openCart = () => { setOrderResult(null); setError(""); setIsOpen(true); };
  const closeCart = () => setIsOpen(false);

  const submitOrder = async () => {
    setError("");
    if (items.length === 0) { setError("السلة فارغة"); return; }
    if (!customerName.trim()) { setError("الاسم مطلوب"); return; }
    if (!customerPhone.trim()) { setError("رقم الهاتف مطلوب"); return; }
    setSubmitting(true);
    try {
      const { data, error: rpcError } = await supabase.rpc("create_order", {
        p_store_slug: storeSlug,
        p_items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
        p_customer_name: customerName.trim(),
        p_customer_phone: customerPhone.trim(),
        p_customer_address: customerAddress.trim() || null,
        p_notes: notes.trim() || null,
      });
      if (rpcError) throw rpcError;
      const imageMap: Record<string, string | null | undefined> = {};
      items.forEach((i) => { imageMap[i.product_id] = i.image_url; });
      const rpcData = data as { order_number: number; total_syp: number; items: any[] };
      setOrderResult({
        ...rpcData,
        items: (rpcData.items || []).map((it: any) => ({
          ...it,
          image_url: imageMap[it.product_id] ?? null,
        })),
      });
      clearCart();
    } catch (e: any) {
      const rawMsg = e?.message || "";
      if (rawMsg.includes("store_suspended")) {
        setError("هذا المتجر موقوف مؤقتاً ولا يمكن استقبال الطلبات حالياً.");
      } else {
        setError(rawMsg || "تعذر إرسال الطلب، حاول مرة أخرى");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const buildOrderText = () => {
    if (!orderResult) return "";
    const lines: string[] = [
      `طلب جديد #${orderResult.order_number}`,
      `المتجر: ${storeName}`,
      "",
    ];
    orderResult.items.forEach((i: any) => {
      lines.push(`• ${i.name} × ${i.quantity} = ${i.total_syp} ل.س`);
      if (i.image_url) lines.push(i.image_url);
    });
    lines.push("");
    lines.push(`الإجمالي: ${orderResult.total_syp} ل.س`);
    lines.push(`الاسم: ${customerName}`);
    lines.push(`الهاتف: ${customerPhone}`);
    if (customerAddress) lines.push(`العنوان: ${customerAddress}`);
    if (notes) lines.push(`ملاحظات: ${notes}`);
    return lines.join("\n");
  };

  const buildWhatsAppUrl = () => {
    if (!orderResult) return "#";
    const msg = encodeURIComponent(buildOrderText());
    const clean = normalizeWhatsApp(whatsapp);
    return `https://wa.me/${clean}?text=${msg}`;
  };

  const handleShareWithImages = async () => {
    if (!orderResult) return;
    try {
      setShareBusy(true);
      const text = buildOrderText();
      const title = `طلب #${orderResult.order_number}`;
      const urls: string[] = orderResult.items
        .map((i: any) => i.image_url)
        .filter((u: any): u is string => typeof u === "string" && u.length > 0)
        .slice(0, 5);
      const files: File[] = [];
      for (let idx = 0; idx < urls.length; idx++) {
        try {
          const res = await fetch(urls[idx]);
          const blob = await res.blob();
          const type = blob.type || "image/jpeg";
          const ext = type.includes("png") ? "png" : type.includes("webp") ? "webp" : "jpg";
          files.push(new File([blob], `product-${idx + 1}.${ext}`, { type }));
        } catch {}
      }
      const nav: any = typeof navigator !== "undefined" ? navigator : null;
      if (nav && nav.share) {
        const canFiles = nav.canShare ? nav.canShare({ files }) : files.length > 0;
        if (files.length > 0 && canFiles) {
          try {
            await nav.share({ files, text, title });
          } catch (err: any) {
            if (err && err.name === "AbortError") throw err;
            await nav.share({ text, title });
          }
        } else {
          await nav.share({ text, title });
        }
      } else {
        window.open(buildWhatsAppUrl(), "_blank");
      }
    } catch {}
    finally {
      setShareBusy(false);
    }
  };

  return (
    <CartContext.Provider value={{ items, addItem, updateQty, removeItem, clearCart, totalSyp, totalCount, openCart, closeCart, isOpen }}>
      {children}

      {!isAdmin && totalCount > 0 && !isOpen && (
        <button
          onClick={openCart}
          className="fixed bottom-24 left-4 z-[90] w-14 h-14 rounded-full shadow-2xl flex items-center justify-center text-zinc-950"
          style={{ backgroundColor: primaryColor }}
          aria-label="فتح السلة"
        >
          <ShoppingCart className="w-6 h-6" />
          <span className="absolute -top-1 -right-1 min-w-[24px] h-6 px-1 rounded-full bg-emerald-400 text-zinc-950 text-xs font-bold flex items-center justify-center">
            {totalCount}
          </span>
        </button>
      )}

      {!isAdmin && isOpen && (
        <div className="fixed inset-0 z-[100] flex" dir="rtl">
          <div className="absolute inset-0 bg-black/60" onClick={closeCart} />
          <div className="relative ms-auto w-full max-w-md h-full bg-zinc-950 border-l border-zinc-800 flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-zinc-800">
              <h2 className="text-lg font-bold">السلة ({totalCount})</h2>
              <button onClick={closeCart} className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {orderResult ? (
                <div className="text-center py-8 space-y-4">
                  <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto" />
                  <h3 className="text-xl font-bold">تم استلام طلبك #{orderResult.order_number}</h3>
                  <p className="text-zinc-400 text-sm">سيتم التواصل معك لتأكيد الطلب</p>
                  <p className="text-emerald-400 font-bold text-lg">{orderResult.total_syp} ل.س</p>
                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-zinc-950 font-bold w-full"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <Send className="w-4 h-4" /> إرسال تفاصيل الطلب عبر واتساب
                  </a>
                  <button
                    onClick={handleShareWithImages}
                    disabled={shareBusy}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-zinc-700 text-zinc-100 font-bold w-full hover:bg-zinc-900 transition disabled:opacity-60"
                  >
                    {shareBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
                    مشاركة الصور مع الطلب
                  </button>
                  <button onClick={() => { setOrderResult(null); setIsOpen(false); }} className="block mx-auto text-zinc-400 text-sm underline">إغلاق</button>
                </div>
              ) : items.length === 0 ? (
                <p className="text-center text-zinc-500 py-10">السلة فارغة</p>
              ) : (
                <>
                  {items.map((i) => (
                    <div key={i.product_id} className="flex items-center gap-3 bg-zinc-900 rounded-xl p-3">
                      {i.image_url ? <img src={i.image_url} alt={i.name} className="w-14 h-14 object-cover rounded-lg" /> : <div className="w-14 h-14 rounded-lg bg-zinc-800" />}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">{i.name}</p>
                        <p className="text-emerald-400 text-sm font-mono">{i.price_syp} ل.س</p>
                        <div className="flex items-center gap-2 mt-2">
                          <button onClick={() => updateQty(i.product_id, i.quantity - 1)} className="p-1 rounded bg-zinc-800 hover:bg-zinc-700"><Minus className="w-4 h-4" /></button>
                          <span className="w-6 text-center text-sm">{i.quantity}</span>
                          <button onClick={() => updateQty(i.product_id, i.quantity + 1)} className="p-1 rounded bg-zinc-800 hover:bg-zinc-700"><Plus className="w-4 h-4" /></button>
                          <button onClick={() => removeItem(i.product_id)} className="p-1 rounded text-rose-400 hover:bg-rose-950 ms-auto"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="border-t border-zinc-800 pt-4 space-y-3">
                    <div className="flex justify-between font-bold">
                      <span>الإجمالي</span>
                      <span className="text-emerald-400 font-mono">{totalSyp} ل.س</span>
                    </div>
                    <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="الاسم الكامل *" className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-sm" />
                    <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="رقم الهاتف *" dir="ltr" className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-sm" />
                    <input value={customerAddress} onChange={(e) => setCustomerAddress(e.target.value)} placeholder="العنوان (اختياري)" className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-sm" />
                    <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="ملاحظات (اختياري)" rows={2} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-sm" />
                    {error && <p className="text-rose-400 text-sm">{error}</p>}
                    <button onClick={submitOrder} disabled={submitting} className="w-full py-3 rounded-xl font-bold text-zinc-950 flex items-center justify-center gap-2 disabled:opacity-60" style={{ backgroundColor: primaryColor }}>
                      {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-4 h-4" />}
                      {submitting ? "جاري الإرسال..." : "تأكيد الطلب"}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </CartContext.Provider>
  );
}
