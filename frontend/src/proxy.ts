import { NextResponse, type NextRequest } from "next/server";
import { loginPath } from "@/lib/login-redirect";

export function proxy(request: NextRequest) {
  if (!request.cookies.has("__Host-sid")) {
    const { pathname } = request.nextUrl;
    return NextResponse.redirect(new URL(loginPath(pathname), request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/events/:path*", "/check-in/:path*"],
};
