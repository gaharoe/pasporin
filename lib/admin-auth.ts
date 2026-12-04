import { NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { supabaseAdmin } from "@/lib/supabase-admin"

interface JwtPayload {
  id: number
}

export async function authorizeAdmin(request: NextRequest) {
  const token = request.cookies.get("pasporin_token")?.value

  if (!token) {
    return {
      user: null,
      response: NextResponse.json(
        { error: "Silakan login terlebih dahulu." },
        { status: 401 }
      ),
    }
  }

  try {
    const secret = process.env.JWT_SECRET

    if (!secret) {
      throw new Error("JWT_SECRET belum dikonfigurasi")
    }

    const payload = jwt.verify(token, secret) as JwtPayload

    const { data: user, error } = await supabaseAdmin
      .from("users")
      .select("id, username, nama, email, role")
      .eq("id", payload.id)
      .maybeSingle()

    if (error || !user) {
      return {
        user: null,
        response: NextResponse.json(
          { error: "Akun tidak ditemukan atau sudah tidak aktif." },
          { status: 401 }
        ),
      }
    }

    if (user.role !== "admin") {
      return {
        user: null,
        response: NextResponse.json(
          { error: "Kamu tidak memiliki izin untuk mengakses fitur ini." },
          { status: 403 }
        ),
      }
    }

    return {
      user,
      response: null,
    }
  } catch {
    return {
      user: null,
      response: NextResponse.json(
        { error: "Token tidak valid atau sudah kedaluwarsa." },
        { status: 401 }
      ),
    }
  }
}
