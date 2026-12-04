import { supabaseAdmin } from "@/lib/supabase-admin"
import { NextResponse } from "next/server"
import jwt from "jsonwebtoken"

// export async function GET(request: Request) {
//   // Contoh ambil query param: /api/users?role=admin
//   const { searchParams } = new URL(request.url)
//   const role = searchParams.get("role")

//   const users = [
//     { id: 1, name: "Budi", role: "admin" },
//     { id: 2, name: "Siti", role: "user" },
//   ]

//   const result = role ? users.filter((u) => u.role === role) : users

//   return NextResponse.json({ data: result }, { status: 200 })
// }

// export async function POST(request: Request) {
//   try {
//     const body = await request.json()
//     const { usr, password } = body
//     if (!usr || !password) {
//       return NextResponse.json(
//         { error: "Name dan Username wajib diisi" },
//         { status: 400 }
//       )
//     }

//     const { data, error } = await supabaseAdmin
//       .from("users")
//       .select()
//       .eq("username", usr)
//       .eq("password", password)
//       .maybeSingle()

//     if (error) {
//       return NextResponse.json({ error: error.message }, { status: 500 })
//     }

//     if (!data) {
//       return NextResponse.json(
//         { error: "Username atau password salah" },
//       )
//     }

//     return NextResponse.json(
//       { message: "Login terbaru", data },
//       { status: 200 }
//     )
//   } catch {
//     return NextResponse.json(
//       { error: "Request body tidak valid" },
//       { status: 400 }
//     )
//   }
// }


// import { NextResponse } from "next/server"
// import { supabaseAdmin } from "@/lib/supabase/admin"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { usr, password } = body

    if (!usr || !password) {
      return NextResponse.json(
        { error: "Username dan password wajib diisi" },
        { status: 400 }
      )
    }

    const { data, error } = await supabaseAdmin
      .from("users")
      .select("id, username, nama, email, role")
      .eq("username", usr)
      .eq("password", password)
      .maybeSingle()

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    if (!data) {
      return NextResponse.json(
        { error: "Username atau password salah" },
        { status: 401 }
      )
    }

    const secret = process.env.JWT_SECRET

    if (!secret) {
      throw new Error("JWT_SECRET belum dikonfigurasi")
    }

    const token = jwt.sign(
      {
        id: data.id,
        username: data.username,
        role: data.role,
      },
      secret,
      {
        expiresIn: "1d",
      }
    )

    const response = NextResponse.json(
      {
        message: "Login berhasil",
        data,
      },
      { status: 200 }
    )

    response.cookies.set("pasporin_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    })

    return response

  } catch (error) {
    console.error("Login error:", error)

    return NextResponse.json(
      { error: "Terjadi kesalahan pada server" },
      { status: 500 }
    )
  }
}
