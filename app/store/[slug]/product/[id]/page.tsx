"use client";
import ThemeToggle from "@/components/ThemeToggle";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowRight, Heart, Share2, MessageCircle, ImageIcon, Loader2, AlertCircle, ShoppingCart
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { normalizeWhatsApp } from "@/lib/phone";
import { useCart } from "@/components/CartProvider";

export default function ProductDetailsPage() {
  const params = useParams();
  const slug = params.slug as string;
  const id = params.id as string;

  const [store, setStore] = useState<any>(null);
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [visitorId, setVisitorId] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState("");
  const { addItem } = useCart();

  useEffect(() => {
    let vId = localStorage.getItem("haedr_visitor_id");
    if (!vId) {
      vId = "visitor_" + Math.random().toString(36).slice(2, 9);
      localStorage.setItem("haedr_visitor_id", vId);
    }
    setVisitorId(vId);

    const fetchData = async () => {
      try {
        const { data: s } = await supabase
          .from("stores")
          .select("id, slug, name, description, logo_url, owner_whatsapp, primary_color, secondary_color, background_color, facebook_url, telegram_url, whatsapp_channel_url, total_visitors")
          .eq("slug", slug)
          .maybeSingle();

        if (s) {
          setStore(s);

          const { data: p } = await supabase
            .from("products")
            .select("*")
            .eq("id", id)
            .eq("store_id", s.id)
            .maybeSingle();

          if (p) {
            setProduct(p);
            document.title = `${p.name} | ${s.name}`;

            const { data: wish } = await supabase
              .from("wishlists")
              .select("id")
              .eq("store_id", s.id)
              .eq("product_id", p.id)
              .eq("visitor_id", vId)
              .maybeSingle();

            if (wish) setIsWishlisted(true);
          }
        }
      } catch (err) {
        console.error("Fetch error:", err);
        setErrorMsg("حدث خطأ أثناء تحميل المنتج. حاول مرة أخرى.");
      } finally {
        setLoading(false);
      }
    };

    if (slug && id) fetchData();
  }, [slug, id]);

  const handleWishlist = async () => {
    if (!product || !store || !visitorId) return;
    const previousState = isWishlisted;
    setIsWishlisted(!isWishlisted);
    setErrorMsg("");

    if (previousState) {
      const { error } = await supabase
        .from("wishlists")
        .delete()
        .eq("store_id", store.id)
        .eq("product_id", product.id)
        .eq("visitor_id", visitorId);
      if (error) {
        setIsWishlisted(true);
        setErrorMsg("خطأ: " + error.message);
      }
    } else {
      const { error } = await supabase
        .from("wishlists")
        .insert({
          store_id: store.id,
          product_id: product.id,
          visitor_id: visitorId,
        })
        .select()
        .maybeSingle();
      if (error) {
        setIsWishlisted(false);
        setErrorMsg("خطأ: " + error.message);
      }
    }
  };

  const handleShare = () => {
    if (!product || !store) return;
    const shareUrl = window.location.href;
    const shareText = `أنصحك بهذا المنتج من متجر ${store.name}: ${product.name}\n${shareUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, "_blank");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col items-center justify-center gap-3 font-sans" dir="rtl">
        <Loader2 className="w-8 h-8 text-sky-400 animate-spin" />
        <p className="text-zinc-400 text-sm">جاري تحميل المنتج...</p>
      </div>
    );
  }

  if (!product || !store) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col items-center justify-center p-6 text-center font-sans" dir="rtl">
        <AlertCircle className="w-12 h-12 text-rose-400 mb-3" />
        <p className="text-zinc-300">المنتج المطلوب غير موجود أو تم حذفه.</p>
        <Link href="/stores" className="mt-4 text-sky-400 hover:underline text-sm">
          العودة للمتاجر
        </Link>
      </div>
    );
  }

  const primaryColor = store.primary_color || "#38bdf8";
  const secondaryColor = store.secondary_color || "#34d399";
  const backgroundColor = store.background_color || "#09090b";

  const waLink = `https://wa.me/${normalizeWhatsApp(store.owner_whatsapp)}?text=${encodeURIComponent(`أرغب بشراء هذا المنتج:\n• ${product.name}${product.price_syp > 0 ? ` — ${product.price_syp} ل.س` : ""}\n${product.image_url ? product.image_url + "\n" : ""}/store/${slug}/product/${product.id}`)}`;

  return (
    <div className="min-h-screen text-zinc-50 font-sans pb-32" dir="rtl" data-store-root style={{ backgroundColor, "--store-primary-raw": primaryColor, "--store-secondary-raw": secondaryColor } as any}>
      {/* Top bar */}
      <div className="p-4 max-w-3xl mx-auto flex justify-between items-start gap-3">
        <Link
          href={`/store/${slug}`}
          className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors text-sm"
        >
          <ArrowRight className="w-4 h-4" />
          العودة للمتجر
        </Link>
        <ThemeToggle />
      </div>

      {/* Product Image */}
      <div className="w-full max-w-3xl mx-auto px-4">
        <div className="w-full h-80 md:h-[450px] bg-zinc-900/70 relative rounded-2xl overflow-hidden border border-zinc-800 flex items-center justify-center">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-zinc-600">
              <ImageIcon className="w-12 h-12" />
              <span className="text-sm">لا توجد صورة</span>
            </div>
          )}
        </div>
      </div>

      {/* Product Info */}
      <div className="max-w-3xl mx-auto p-6 space-y-6">
        <div className="flex justify-between items-start gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl md:text-4xl font-bold mb-3 leading-tight">
              {product.name}
            </h1>
            <div className="flex items-center gap-4 flex-wrap">
              {product.price_syp > 0 ? (
                <span className="text-2xl font-bold font-mono text-emerald-400">
                  {product.price_syp} ل.س
                </span>
              ) : (
                <span className="text-zinc-400 text-sm font-mono">
                  السعر عند الطلب
                </span>
              )}
            </div>
          </div>

          <div className="flex gap-2 shrink-0">
            <button
              onClick={handleWishlist}
              className={`p-2.5 rounded-full border transition-colors ${
                isWishlisted
                  ? "bg-rose-500/20 border-rose-500 text-rose-400"
                  : "bg-zinc-900 border-zinc-700 text-zinc-400 hover:text-rose-400 hover:border-rose-500"
              }`}
              aria-label="أضف للمفضلة"
            >
              <Heart className={`w-5 h-5 ${isWishlisted ? "fill-rose-400" : ""}`} />
            </button>
            <button
              onClick={handleShare}
              className="p-2.5 rounded-full border border-zinc-700 bg-zinc-900 text-zinc-400 hover:text-white hover:border-white transition-colors"
              aria-label="مشاركة"
            >
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-rose-950/40 border border-rose-900/50 text-rose-400 p-3 rounded-lg text-sm">
            {errorMsg}
          </div>
        )}

        <div className="border-t border-zinc-800/70 pt-6">
          <h3 className="text-lg font-semibold mb-3">الوصف</h3>
          <p className="text-zinc-300 leading-relaxed whitespace-pre-wrap">
            {product.description || "لا يوجد وصف لهذا المنتج."}
          </p>
        </div>
      </div>

      {/* Sticky bottom bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 border-t border-zinc-800/80 shadow-2xl z-50" style={{ backgroundColor: "var(--surface-0)", paddingBottom: "calc(1rem + env(safe-area-inset-bottom))" }}>
        <div className="max-w-3xl mx-auto flex justify-between items-center gap-4">
          <div className="hidden md:block">
            <p className="text-xs text-zinc-400">السعر الإجمالي</p>
            <p className="text-lg font-bold font-mono text-emerald-400">
              {product.price_syp > 0 ? `${product.price_syp} ل.س` : "السعر عند الطلب"}
            </p>
          </div>
          <button
            onClick={() => addItem({
              id: product.id,
              name: product.name,
              price_syp: product.price_syp || 0,
              image_url: product.image_url,
            })}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 store-secondary-bg font-bold text-base px-6 py-3.5 rounded-xl hover:opacity-90 transition shadow-lg"
          >
            <ShoppingCart className="w-5 h-5" />
            أضف للسلة
          </button>
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 md:flex-none flex items-center justify-center gap-2 store-primary-bg font-bold text-base px-8 py-3.5 rounded-xl hover:opacity-90 transition shadow-lg"
          >
            <MessageCircle className="w-5 h-5" />
            تواصل عبر واتساب
          </a>
        </div>
      </div>
    </div>
  );
}
