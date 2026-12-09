"use client";
import { useState } from "react";
import Link from "next/link";

export default function ProductList({ products, categories, whatsapp, primaryColor, secondaryColor, storeSlug }: { products: any[], categories: any[], whatsapp: string, primaryColor: string, secondaryColor: string, storeSlug: string }) {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const filteredProducts = activeCategory === "all" 
    ? products 
    : products.filter(p => p.category_id === activeCategory);

  return (
    <div>
      {/* أزرار الأقسام */}
      {categories.length > 0 && (
        <div className="flex overflow-x-auto gap-2 mb-6 pb-2 scrollbar-hide" dir="rtl">
          <button
            onClick={() => setActiveCategory("all")}
            className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-bold transition border ${activeCategory === "all" ? "text-black border-transparent" : "bg-zinc-900 text-gray-400 border-zinc-700 hover:text-white"}`}
            style={{ backgroundColor: activeCategory === "all" ? primaryColor : "transparent" }}
          >
            الكل
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-bold transition border ${activeCategory === cat.id ? "text-black border-transparent" : "bg-zinc-900 text-gray-400 border-zinc-700 hover:text-white"}`}
              style={{ backgroundColor: activeCategory === cat.id ? primaryColor : "transparent" }}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {/* أزرار التبديل */}
      <div className="flex justify-end mb-4 gap-2">
        <button onClick={() => setViewMode("grid")} className={`p-2 rounded-lg border transition ${viewMode === "grid" ? "text-black border-transparent" : "bg-zinc-900 text-gray-400 border-zinc-700 hover:text-white"}`} style={{ backgroundColor: viewMode === "grid" ? primaryColor : "transparent" }}>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
        </button>
        <button onClick={() => setViewMode("list")} className={`p-2 rounded-lg border transition ${viewMode === "list" ? "text-black border-transparent" : "bg-zinc-900 text-gray-400 border-zinc-700 hover:text-white"}`} style={{ backgroundColor: viewMode === "list" ? primaryColor : "transparent" }}>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="text-center text-gray-500 py-10 bg-zinc-900/50 rounded-xl border border-zinc-800">لا توجد منتجات في هذا القسم حالياً.</div>
      ) : (
        <div className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "flex flex-col gap-4"}>
          {filteredProducts.map((product) => {
            const waMessage = encodeURIComponent(`مرحباً، أود الاستفسار عن المنتج: ${product.name}`);
            const waLink = `https://wa.me/${whatsapp}?text=${waMessage}`;
            const productLink = `/store/${storeSlug}/product/${product.id}`;

            const renderPrice = () => (
              <div className="flex flex-col">
                {product.price > 0 && <span className="font-bold text-xl" style={{ color: secondaryColor }}>${product.price}</span>}
                {product.price_syp > 0 && <span className="text-gray-400 text-sm">{product.price_syp} ل.س</span>}
              </div>
            );

            if (viewMode === "grid") {
              return (
                <div key={product.id} className="bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 hover:border-zinc-600 transition-all group flex flex-col">
                  <Link href={productLink} className="h-64 overflow-hidden bg-zinc-800 relative block">
                    {product.image_url ? <img src={product.image_url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" /> : <div className="flex items-center justify-center h-full text-gray-500">لا توجد صورة</div>}
                  </Link>
                  <div className="p-5 flex flex-col flex-grow">
                    <Link href={productLink}>
                      <h3 className="text-xl font-bold mb-2 hover:text-[#00d2ff] transition">{product.name}</h3>
                    </Link>
                    <p className="text-gray-400 text-sm mb-4 line-clamp-2 flex-grow">{product.description}</p>
                    <div className="flex justify-between items-end mt-4">
                      {renderPrice()}
                      <a href={waLink} target="_blank" rel="noopener noreferrer" className="text-black px-4 py-2 rounded-lg transition text-sm font-bold flex items-center gap-2 hover:opacity-80" style={{ backgroundColor: primaryColor }}>💬 استفسار</a>
                    </div>
                  </div>
                </div>
              );
            } else {
              return (
                <div key={product.id} className="bg-zinc-900 rounded-xl overflow-hidden border border-zinc-800 hover:border-zinc-600 transition-all flex flex-row h-36 md:h-48">
                  <Link href={productLink} className="w-32 md:w-56 lg:w-64 bg-zinc-800 shrink-0 relative block">
                    {product.image_url ? <img src={product.image_url} alt={product.name} className="absolute inset-0 w-full h-full object-cover" /> : <div className="flex items-center justify-center h-full text-gray-500 text-xs">لا توجد صورة</div>}
                  </Link>
                  <div className="p-3 md:p-5 flex flex-col justify-between flex-grow">
                    <div>
                      <Link href={productLink}>
                        <h3 className="text-base md:text-xl font-bold mb-1 md:mb-2 hover:text-[#00d2ff] transition">{product.name}</h3>
                      </Link>
                      <p className="text-gray-400 text-xs md:text-sm line-clamp-2">{product.description}</p>
                    </div>
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mt-2 md:mt-4 pt-2 border-t border-zinc-800">
                      {renderPrice()}
                      <a href={waLink} target="_blank" rel="noopener noreferrer" className="text-black px-4 py-1.5 md:px-6 md:py-2 rounded-lg transition text-xs md:text-sm font-bold w-full md:w-auto text-center hover:opacity-80" style={{ backgroundColor: primaryColor }}>💬 استفسار</a>
                    </div>
                  </div>
                </div>
              );
            }
          })}
        </div>
      )}
    </div>
  );
}
