import { NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("pasporin_token")?.value

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const secret = process.env.JWT_SECRET

    if (!secret) {
      throw new Error("JWT_SECRET belum dikonfigurasi")
    }

    const payload = jwt.verify(token, secret) as {
      id: string
      username: string
      role: string
    }

    return NextResponse.json({
      data: {
        id: payload.id,
        username: payload.username,
        role: payload.role,
      },
    })
  } catch {
    return NextResponse.json(
      { error: "Token tidak valid" },
      { status: 401 }
    )
  }
}
