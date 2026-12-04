import { NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET!

export function proxy(request: NextRequest) {
  const token = request.cookies.get("pasporin_token")?.value

  const loginUrl = new URL("/", request.url)
  const dashboardUrl = new URL("/dashboard", request.url)

  if (!token) {
    return NextResponse.redirect(loginUrl)
  }

  try {
    jwt.verify(token, JWT_SECRET)
  } catch {
    const response = NextResponse.redirect(loginUrl)

    response.cookies.delete("pasporin_token")

    return response
  }

  if (request.nextUrl.pathname === "/") {
    return NextResponse.redirect(dashboardUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    // "/dashboard/:path*",
    "/pemohon/:path*",
    // "/pengingat/:path*",
    // "/pengaturan/:path*",
    // "/login",
  ],
}
