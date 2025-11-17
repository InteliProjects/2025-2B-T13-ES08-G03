import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  const token = request.cookies.get("auth-token")?.value
  const isAuthPage = request.nextUrl.pathname.startsWith("/login")
  const isProtectedPage =
    request.nextUrl.pathname.startsWith("/portfolios") || request.nextUrl.pathname.startsWith("/projects")

  if (isProtectedPage && !token) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  if (isAuthPage && token) {
    return NextResponse.redirect(new URL("/portfolios", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
