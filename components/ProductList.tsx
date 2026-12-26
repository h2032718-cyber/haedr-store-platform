"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  LayoutGrid, ShoppingCart, List, Share2, Heart, MessageCircle, Image as ImageIcon, Package
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { normalizeWhatsApp } from "@/lib/phone";
import { useCart } from "@/components/CartProvider";

export default function ProductList({
  products,
  categories,
  whatsapp,
  primaryColor,
  secondaryColor,
  storeSlug,
  storeId,
  activeCategory,
  currentPage,
  totalPages,
}: {
  products: any[];
  categories: any[];
  whatsapp: string;
  primaryColor: string;
  secondaryColor: string;
  storeSlug: string;
  storeId: string;
  activeCategory: string;
  currentPage: number;
  totalPages: number;
}) {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [visitorId, setVisitorId] = useState<string>("");
  const [wishlistedIds, setWishlistedIds] = useState<string[]>([]);
  const [actionError, setActionError] = useState<string>("");
  const { addItem } = useCart();

  const primary = primaryColor || "#38bdf8";
  const secondary = secondaryColor || "#34d399";

  useEffect(() => {
    let vId = localStorage.getItem("haedr_visitor_id");
    if (!vId) {
      vId = "visitor_" + Math.random().toString(36).slice(2, 9);
      localStorage.setItem("haedr_visitor_id", vId);
    }
    setVisitorId(vId);

    const fetchWishlists = async () => {
      try {
        const { data, error } = await supabase
          .from("wishlists")
          .select("product_id")
          .eq("visitor_id", vId)
          .eq("store_id", storeId);

        if (!error && data) {
          setWishlistedIds(data.map((w) => w.product_id));
        }
      } catch (err) {
        console.error("Wishlist fetch error:", err);
      }
    };
    fetchWishlists();
  }, [storeId]);

  const handleWishlist = async (e: React.MouseEvent, productId: string) => {
    e.preventDefault();
    if (!visitorId) return;
    setActionError("");

    const isWishlisted = wishlistedIds.includes(productId);

    if (isWishlisted) {
      setWishlistedIds((prev) => prev.filter((id) => id !== productId));
    } else {
      setWishlistedIds((prev) => [...prev, productId]);
    }

    try {
      if (isWishlisted) {
        const { error } = await supabase
          .from("wishlists")
          .delete()
          .eq("product_id", productId)
          .eq("visitor_id", visitorId)
          .eq("store_id", storeId);

        if (error) {
          setWishlistedIds((prev) => [...prev, productId]);
          setActionError("خطأ: " + error.message);
        }
      } else {
        const { error } = await supabase
          .from("wishlists")
          .insert({
            store_id: storeId,
            product_id: productId,
            visitor_id: visitorId,
          })
          .select()
          .maybeSingle();

        if (error) {
          setWishlistedIds((prev) => prev.filter((id) => id !== productId));
          setActionError("خطأ: " + error.message);
        }
      }
    } catch (err) {
      console.error("Wishlist action error:", err);
      setActionError("حدث خطأ، حاول مرة أخرى");
    }
  };

  const handleShare = (e: React.MouseEvent, productName: string, productId: string) => {
    e.preventDefault();
    const shareUrl = `${window.location.origin}/store/${storeSlug}/product/${productId}`;
    const shareText = `أنصحك بهذا المنتج: ${productName}\n${shareUrl}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    window.open(whatsappUrl, "_blank");
  };

  const buildUrl = (page: number, category?: string) => {
    const params = new URLSearchParams();
    if (category && category !== "all") params.set("category", category);
    params.set("page", String(page));
    return `/store/${storeSlug}?${params.toString()}`;
  };

  return (
    <div>
      {actionError && (
        <div className="mb-4 p-3 rounded-lg bg-rose-950/40 border border-rose-900/50 text-rose-400 text-sm">
          {actionError}
        </div>
      )}

      {categories.length > 0 && (
        <div className="flex overflow-x-auto gap-2 mb-6 pb-2 scrollbar-hide" dir="rtl">
          <Link
            href={buildUrl(1)}
            className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition border ${
              activeCategory === "all"
                ? "text-zinc-950 border-transparent"
                : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white hover:border-zinc-700"
            }`}
            style={{
              backgroundColor: activeCategory === "all" ? primary : "transparent",
            }}
          >
            الكل
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={buildUrl(1, cat.id)}
              className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition border ${
                activeCategory === cat.id
                  ? "text-zinc-950 border-transparent"
                  : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white hover:border-zinc-700"
              }`}
              style={{
                backgroundColor: activeCategory === cat.id ? primary : "transparent",
              }}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      )}

      <div className="flex justify-end mb-4 gap-2">
        <button
          onClick={() => setViewMode("grid")}
          className={`p-2 rounded-lg border transition ${
            viewMode === "grid"
              ? "text-zinc-950 border-transparent"
              : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white"
          }`}
          style={{ backgroundColor: viewMode === "grid" ? primary : "transparent" }}
          aria-label="عرض شبكي"
        >
          <LayoutGrid className="w-5 h-5" />
        </button>
        <button
          onClick={() => setViewMode("list")}
          className={`p-2 rounded-lg border transition ${
            viewMode === "list"
              ? "text-zinc-950 border-transparent"
              : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white"
          }`}
          style={{ backgroundColor: viewMode === "list" ? primary : "transparent" }}
          aria-label="عرض قائمة"
        >
          <List className="w-5 h-5" />
        </button>
      </div>

      {products.length === 0 ? (
        <div className="text-center text-zinc-400 py-12 bg-zinc-900/40 rounded-2xl border border-zinc-800 flex flex-col items-center gap-2">
          <Package className="w-10 h-10 text-zinc-600" />
          <p>لا توجد منتجات في هذا القسم.</p>
        </div>
      ) : (
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              : "flex flex-col gap-4"
          }
        >
          {products.map((product) => {
            const waMessage = encodeURIComponent(
        `أرغب بشراء هذا المنتج:\n• ${product.name}${product.price_syp > 0 ? ` — ${product.price_syp} ل.س` : ""}\n${product.image_url ? product.image_url + "\n" : ""}/store/${storeSlug}/product/${product.id}`
      );
      const waLink = whatsapp
        ? `https://wa.me/${normalizeWhatsApp(whatsapp)}?text=${waMessage}`
        : "#";
            const productLink = `/store/${storeSlug}/product/${product.id}`;
            const isWishlisted = wishlistedIds.includes(product.id);

            const renderPrice = () => (
              <div className="flex flex-col">
                {product.price_syp > 0 ? (
                  <span className="font-bold text-xl font-mono text-emerald-400">
                    {product.price_syp} ل.س
                  </span>
                ) : (
                  <span className="text-zinc-400 text-xs font-mono">
                    السعر عند الطلب
                  </span>
                )}
              </div>
            );

            const renderActions = () => (
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => handleShare(e, product.name, product.id)}
                  className="p-2 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-600 transition"
                  aria-label="مشاركة"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  onClick={(e) => handleWishlist(e, product.id)}
                  className={`p-2 rounded-lg border transition ${
                    isWishlisted
                      ? "bg-rose-500/20 border-rose-500 text-rose-400"
                      : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-rose-400 hover:border-rose-500"
                  }`}
                  aria-label="أضف للمفضلة"
                >
                  <Heart
                    className={`w-4 h-4 ${isWishlisted ? "fill-rose-400" : ""}`}
                  />
                </button>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    addItem({
                      id: product.id,
                      name: product.name,
                      price_syp: product.price_syp || 0,
                      image_url: product.image_url,
                    });
                  }}
                  className="p-2 rounded-lg text-zinc-950 hover:opacity-90 transition"
                  style={{ backgroundColor: primary }}
                  aria-label="أضف إلى السلة"
                  title="أضف إلى السلة"
                >
                  <ShoppingCart className="w-4 h-4" />
                </button>
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-zinc-950 px-3 py-2 rounded-lg transition text-xs font-bold hover:opacity-90"
                  style={{ backgroundColor: primary }}
                >
                  <MessageCircle className="w-4 h-4" />
                  استفسار
                </a>
              </div>
            );

            if (viewMode === "grid") {
              return (
                <div
                  key={product.id}
                  className="bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 hover:border-zinc-700 transition-all group flex flex-col"
                >
                  <Link
                    href={productLink}
                    className="h-56 overflow-hidden bg-zinc-950 relative block"
                  >
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-zinc-600 gap-1">
                        <ImageIcon className="w-8 h-8" />
                        <span className="text-xs">لا توجد صورة</span>
                      </div>
                    )}
                  </Link>
                  <div className="p-4 flex flex-col flex-grow">
                    <Link href={productLink}>
                      <h3 className="text-lg font-bold mb-1.5 hover:text-sky-400 transition line-clamp-1">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="text-zinc-400 text-sm mb-4 line-clamp-2 flex-grow">
                      {product.description}
                    </p>
                    <div className="flex justify-between items-end mt-2">
                      {renderPrice()}
                      {renderActions()}
                    </div>
                  </div>
                </div>
              );
            } else {
              return (
                <div
                  key={product.id}
                  className="bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 hover:border-zinc-700 transition-all flex flex-row h-36 md:h-44"
                >
                  <Link
                    href={productLink}
                    className="w-32 md:w-48 bg-zinc-950 shrink-0 relative block"
                  >
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-zinc-600 gap-1">
                        <ImageIcon className="w-6 h-6" />
                      </div>
                    )}
                  </Link>
                  <div className="p-3 md:p-4 flex flex-col justify-between flex-grow min-w-0">
                    <div>
                      <Link href={productLink}>
                        <h3 className="text-base md:text-lg font-bold mb-1 hover:text-sky-400 transition line-clamp-1">
                          {product.name}
                        </h3>
                      </Link>
                      <p className="text-zinc-400 text-xs md:text-sm line-clamp-2">
                        {product.description}
                      </p>
                    </div>
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mt-2 pt-2 border-t border-zinc-800 gap-2">
                      {renderPrice()}
                      {renderActions()}
                    </div>
                  </div>
                </div>
              );
            }
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-8 flex-wrap" dir="rtl">
          {currentPage > 1 && (
            <Link
              href={buildUrl(currentPage - 1, activeCategory)}
              className="px-4 py-2 rounded-lg border bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800 transition text-sm"
            >
              السابق
            </Link>
          )}
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
            <Link
              key={pageNum}
              href={buildUrl(pageNum, activeCategory)}
              className={`min-w-[40px] px-3 py-2 rounded-lg border text-center font-bold text-sm transition ${
                pageNum === currentPage
                  ? "text-zinc-950 border-transparent"
                  : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800"
              }`}
              style={{
                backgroundColor: pageNum === currentPage ? primary : undefined,
              }}
            >
              {pageNum}
            </Link>
          ))}
          {currentPage < totalPages && (
            <Link
              href={buildUrl(currentPage + 1, activeCategory)}
              className="px-4 py-2 rounded-lg border bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800 transition text-sm"
            >
              التالي
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
