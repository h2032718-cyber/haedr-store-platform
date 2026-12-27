import { supabaseServer as supabase } from "@/lib/supabase-server";
import CartProvider from "@/components/CartProvider";

export const dynamic = "force-dynamic";

export default async function StoreLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const { data: store } = await supabase
    .from("stores")
    .select("slug, name, owner_whatsapp, primary_color")
    .eq("slug", slug)
    .maybeSingle();

  if (!store) {
    return <>{children}</>;
  }

  return (
    <CartProvider
      storeSlug={store.slug}
      storeName={store.name || store.slug}
      whatsapp={store.owner_whatsapp || ""}
      primaryColor={store.primary_color || "#38bdf8"}
    >
      {children}
    </CartProvider>
  );
}
