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

interface RouteContext {
  params: Promise<{ id: string }>
}

// PATCH: Mengubah pengguna
export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  const auth = await authorizeAdmin(request)

  if (!auth.user) return auth.response

  try {
    const { id } = await context.params
    const userId = Number(id)

    if (!Number.isInteger(userId) || userId <= 0) {
      return NextResponse.json(
        { error: "ID pengguna tidak valid." },
        { status: 400 }
      )
    }

    const body = await request.json()

    const {
      username,
      password,
      nama,
      email,
      role,
    } = body

    const updates: Record<string, unknown> = {}

    if (username !== undefined) {
      if (typeof username !== "string" || !username.trim()) {
        return NextResponse.json(
          { error: "Username tidak boleh kosong." },
          { status: 400 }
        )
      }

      updates.username = username.trim()
    }

    if (nama !== undefined) {
      if (typeof nama !== "string" || !nama.trim()) {
        return NextResponse.json(
          { error: "Nama tidak boleh kosong." },
          { status: 400 }
        )
      }

      updates.nama = nama.trim()
    }

    if (email !== undefined) {
      if (typeof email !== "string") {
        return NextResponse.json(
          { error: "Email tidak valid." },
          { status: 400 }
        )
      }

      updates.email = email.trim() || null
    }

    if (role !== undefined) {
      if (typeof role !== "string" || !isValidRole(role)) {
        return NextResponse.json(
          { error: "Role pengguna tidak valid." },
          { status: 400 }
        )
      }

      updates.role = role
    }

    if (password !== undefined && password !== "") {
      if (typeof password !== "string" || password.length < 8) {
        return NextResponse.json(
          { error: "Password minimal 8 karakter." },
          { status: 400 }
        )
      }

      // updates.password = await bcrypt.hash(password, 12)
      updates.password = password

    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "Tidak ada data yang diubah." },
        { status: 400 }
      )
    }

    // Pastikan pengguna yang akan diubah memang ada.
    const { data: target, error: findError } = await supabaseAdmin
      .from("users")
      .select("id, role")
      .eq("id", userId)
      .maybeSingle()

    if (findError) {
      return NextResponse.json(
        { error: findError.message },
        { status: 500 }
      )
    }

    if (!target) {
      return NextResponse.json(
        { error: "Pengguna tidak ditemukan." },
        { status: 404 }
      )
    }

    // Jangan sampai sistem kehilangan satu-satunya admin.
    if (target.role === "admin" && updates.role && updates.role !== "admin") {
      const { count, error: countError } = await supabaseAdmin
        .from("users")
        .select("id", { count: "exact", head: true })
        .eq("role", "admin")

      if (countError) {
        return NextResponse.json(
          { error: countError.message },
          { status: 500 }
        )
      }

      if ((count ?? 0) <= 1) {
        return NextResponse.json(
          { error: "Tidak bisa mengubah role satu-satunya administrator." },
          { status: 409 }
        )
      }
    }

    const { data, error } = await supabaseAdmin
      .from("users")
      .update(updates)
      .eq("id", userId)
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
        message: "Pengguna berhasil diperbarui.",
        data,
      },
      { status: 200 }
    )
  } catch {
    return NextResponse.json(
      { error: "Request body tidak valid." },
      { status: 400 }
    )
  }
}

// DELETE: Menghapus pengguna
export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  const auth = await authorizeAdmin(request)

  if (!auth.user) return auth.response

  try {
    const { id } = await context.params
    const userId = Number(id)

    if (!Number.isInteger(userId) || userId <= 0) {
      return NextResponse.json(
        { error: "ID pengguna tidak valid." },
        { status: 400 }
      )
    }

    // Admin tidak boleh menghapus akunnya sendiri.
    if (Number(auth.user.id) === userId) {
      return NextResponse.json(
        { error: "Kamu tidak bisa menghapus akun sendiri." },
        { status: 403 }
      )
    }

    const { data: target, error: findError } = await supabaseAdmin
      .from("users")
      .select("id, role")
      .eq("id", userId)
      .maybeSingle()

    if (findError) {
      return NextResponse.json(
        { error: findError.message },
        { status: 500 }
      )
    }

    if (!target) {
      return NextResponse.json(
        { error: "Pengguna tidak ditemukan." },
        { status: 404 }
      )
    }

    if (target.role === "admin") {
      const { count, error: countError } = await supabaseAdmin
        .from("users")
        .select("id", { count: "exact", head: true })
        .eq("role", "admin")

      if (countError) {
        return NextResponse.json(
          { error: countError.message },
          { status: 500 }
        )
      }

      if ((count ?? 0) <= 1) {
        return NextResponse.json(
          { error: "Tidak bisa menghapus satu-satunya administrator." },
          { status: 409 }
        )
      }
    }

    const { error } = await supabaseAdmin
      .from("users")
      .delete()
      .eq("id", userId)

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { message: "Pengguna berhasil dihapus." },
      { status: 200 }
    )
  } catch {
    return NextResponse.json(
      { error: "Gagal menghapus pengguna." },
      { status: 500 }
    )
  }
}
