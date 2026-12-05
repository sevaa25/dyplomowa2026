import { auth } from "@/auth";
import { NextResponse } from "next/server";

const protectedRoutes = ["/profile", "/admin", "/tests", "/faq", "/contact"];

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;
  const isAdmin = req.auth?.user?.rola === "ADMIN";
  const isProtected = pathname === "/" || protectedRoutes.some((route) => pathname.startsWith(route));

  if (isProtected && !isLoggedIn) {
    const loginUrl = new URL("/login", req.nextUrl);
    loginUrl.searchParams.set("callbackUrl", req.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }
  if (pathname === "/login" && isLoggedIn) return NextResponse.redirect(new URL("/", req.nextUrl));
  if (!isAdmin && pathname.startsWith("/admin")) return NextResponse.redirect(new URL("/", req.nextUrl));
  
  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|jfif)$).*)"],
};