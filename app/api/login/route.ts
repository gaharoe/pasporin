import { NextResponse } from "next/server"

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

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { usr, password } = body

    if (usr || password) {
      return NextResponse.json(
        { error: "Name dan Username wajib diisi" },
        { status: 400 }
      )
    }

    // TODO: simpan ke database di sini

    return NextResponse.json(
      { message: "Login terbaru", data: { password, usr } },
      { status: 200 }
    )
  } catch {
    return NextResponse.json(
      { error: "Request body tidak valid" },
      { status: 400 }
    )
  }
}
