import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const ROOT_DOMAIN = "haedrstore.com";

export async function middleware(request: NextRequest) {
  const host = (request.headers.get("host") || "").split(":")[0].toLowerCase();
  const isRootDomain = host === ROOT_DOMAIN || host === `www.${ROOT_DOMAIN}`;
  const isSubdomain = host.endsWith(`.${ROOT_DOMAIN}`) && !isRootDomain;
  const subdomain = isSubdomain ? host.slice(0, -(ROOT_DOMAIN.length + 1)) : null;

  const { pathname, search } = request.nextUrl;

  // /super-admin always lives on the main domain
  if (subdomain && (pathname === "/super-admin" || pathname.startsWith("/super-admin/"))) {
    const url = request.nextUrl.clone();
    url.host = ROOT_DOMAIN;
    url.protocol = "https";
    return NextResponse.redirect(url);
  }

  // Canonical: root domain storefront paths -> store subdomain (fix cart origin mismatch)
  if (isRootDomain) {
    const match = pathname.match(/^\/store\/([a-z0-9-]+)(\/.*)?$/i);
    if (match) {
      const slug = match[1].toLowerCase();
      const rest = match[2] || "";
      const isAdminPath = rest === "/admin" || rest.startsWith("/admin/");
      if (!isAdminPath) {
        const url = request.nextUrl.clone();
        url.host = `${slug}.${ROOT_DOMAIN}`;
        url.protocol = "https";
        url.pathname = rest === "" ? "/" : rest;
        url.search = search;
        return NextResponse.redirect(url, 308);
      }
    }
  }

  // Clean URLs on subdomains: /store/<slug>/... -> /...
  if (subdomain) {
    const prefix = `/store/${subdomain}`;
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
      const url = request.nextUrl.clone();
      const rest = pathname.slice(prefix.length);
      url.pathname = rest === "" ? "/" : rest;
      url.search = search;
      return NextResponse.redirect(url, 308);
    }
  }

  let rewriteUrl: URL | null = null;

  if (subdomain) {
    const isLogin = pathname === "/login" || pathname.startsWith("/login/");
    const alreadyPrefixed = pathname.startsWith(`/store/${subdomain}`);

    if (!isLogin && !alreadyPrefixed) {
      rewriteUrl = request.nextUrl.clone();
      if (pathname === "/") {
        rewriteUrl.pathname = `/store/${subdomain}`;
      } else {
        rewriteUrl.pathname = `/store/${subdomain}${pathname}`;
      }
    }
  }

  const effectivePathname = rewriteUrl ? rewriteUrl.pathname : pathname;
  const isAdminRoute =
    effectivePathname === "/super-admin" ||
    effectivePathname.startsWith("/super-admin/") ||
    effectivePathname === "/admin" ||
    effectivePathname.startsWith("/admin/") ||
    /^\/store\/[^/]+\/admin(\/.*)?$/.test(effectivePathname);

  // Public storefront: no auth required
  if (!isAdminRoute) {
    if (rewriteUrl) {
      return NextResponse.rewrite(rewriteUrl);
    }
    return NextResponse.next({ request });
  }

  // Admin routes: require authenticated user
  const buildResponse = () =>
    rewriteUrl
      ? NextResponse.rewrite(rewriteUrl, { request })
      : NextResponse.next({ request });

  let response = buildResponse();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = buildResponse();
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    const url = request.nextUrl.clone();
    const original = pathname + search;
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", original);
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
