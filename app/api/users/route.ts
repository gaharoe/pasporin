import { NextRequest, NextResponse } from "next/server"
// import bcrypt from "bcryptjs"
import { supabaseAdmin } from "@/lib/supabase-admin"
import { authorizeAdmin } from "@/lib/admin-auth"

const allowedRoles = [
  "admin",
  "interviewer",
  "information",
] as const

type UserRole = (typeof allowedRoles)[number]

function isValidRole(role: string): role is UserRole {
  return allowedRoles.includes(role as UserRole)
}

// GET: Mengambil semua pengguna
export async function GET(request: NextRequest) {
  const auth = await authorizeAdmin(request)

  if (!auth.user) return auth.response

  try {
    const { data, error } = await supabaseAdmin
      .from("users")
      .select("id, username, nama, email, role, created_at")
      .not("role", "eq", "admin")
      .order("created_at", { ascending: true })

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { data: data ?? [] },
      { status: 200 }
    )
  } catch {
    return NextResponse.json(
      { error: "Gagal mengambil data pengguna." },
      { status: 500 }
    )
  }
}

// POST: Membuat pengguna baru
export async function POST(request: NextRequest) {
  const auth = await authorizeAdmin(request)

  if (!auth.user) return auth.response

  try {
    const body = await request.json()

    const {
      username,
      password,
      nama,
      email,
      role,
    } = body

    if (
      typeof username !== "string" ||
      typeof password !== "string" ||
      typeof nama !== "string" ||
      !username.trim() ||
      !password ||
      !nama.trim() ||
      !role
    ) {
      return NextResponse.json(
        { error: "Username, password, nama, dan role wajib diisi." },
        { status: 400 }
      )
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password minimal 8 karakter." },
        { status: 400 }
      )
    }

    if (!isValidRole(role)) {
      return NextResponse.json(
        { error: "Role pengguna tidak valid." },
        { status: 400 }
      )
    }

    const cleanUsername = username.trim()

    // const passwordHash = await bcrypt.hash(password, 12)
    const passwordHash = password

    const { data, error } = await supabaseAdmin
      .from("users")
      .insert({
        username: cleanUsername,
        password: passwordHash,
        nama: nama.trim(),
        email: typeof email === "string" && email.trim()
          ? email.trim()
          : null,
        role,
      })
      .select("id, username, nama, email, role, created_at")
      .single()

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "Username sudah digunakan." },
          { status: 409 }
        )
      }

      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        message: "Pengguna berhasil dibuat.",
        data,
      },
      { status: 201 }
    )
  } catch {
    return NextResponse.json(
      { error: "Request body tidak valid." },
      { status: 400 }
    )
  }
}
