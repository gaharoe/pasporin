import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase-admin"
import type { ChecklistItem } from "@/lib/pemohon"

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params
    const numericId = Number(id)
    if (!Number.isFinite(numericId)) {
      return NextResponse.json({ error: "ID pemohon tidak valid" }, { status: 400 })
    }

    const { data, error } = await supabaseAdmin
      .from("pemohon")
      .select("*")
      .eq("id", numericId)
      .maybeSingle()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    if (!data) {
      return NextResponse.json({ error: "Pemohon tidak ditemukan" }, { status: 404 })
    }

    return NextResponse.json({ data }, { status: 200 })
  } catch {
    return NextResponse.json(
      { error: "Gagal mengambil detail pemohon" },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params
    const numericId = Number(id)
    if (!Number.isFinite(numericId)) {
      return NextResponse.json({ error: "ID pemohon tidak valid" }, { status: 400 })
    }

    const body = await request.json()
    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    }

    if (body.nama !== undefined) updates.nama = String(body.nama).trim()
    if (body.nik !== undefined) {
      const cleanNik = String(body.nik).replace(/\D/g, "")
      if (cleanNik.length !== 16) {
        return NextResponse.json(
          { error: "NIK harus terdiri dari tepat 16 digit angka." },
          { status: 400 }
        )
      }
      updates.nik = cleanNik
    }
    if (body.kontak !== undefined) updates.kontak = String(body.kontak).trim()
    if (body.jenis_permohonan !== undefined)
      updates.jenis_permohonan = body.jenis_permohonan
    if (body.tanggal_wawancara !== undefined)
      updates.tanggal_wawancara = body.tanggal_wawancara
    if (body.batas_waktu !== undefined) updates.batas_waktu = body.batas_waktu
    if (body.last_reminded_at !== undefined)
      updates.last_reminded_at = body.last_reminded_at

    if (body.checklist !== undefined) {
      const checklist = body.checklist as ChecklistItem[]
      const invalidRevision = checklist.find(
        (item) => item.status === "perlu_revisi" && !item.catatan?.trim()
      )
      if (invalidRevision) {
        return NextResponse.json(
          {
            error: `Catatan revisi wajib diisi untuk berkas "${invalidRevision.nama}".`,
          },
          { status: 400 }
        )
      }
      updates.checklist = checklist
    }

    const { data, error } = await supabaseAdmin
      .from("pemohon")
      .update(updates)
      .eq("id", numericId)
      .select()
      .maybeSingle()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    if (!data) {
      return NextResponse.json({ error: "Pemohon tidak ditemukan" }, { status: 404 })
    }

    return NextResponse.json({ data }, { status: 200 })
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui data pemohon" },
      { status: 400 }
    )
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params
    const numericId = Number(id)
    if (!Number.isFinite(numericId)) {
      return NextResponse.json({ error: "ID pemohon tidak valid" }, { status: 400 })
    }

    const { error } = await supabaseAdmin
      .from("pemohon")
      .delete()
      .eq("id", numericId)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ message: "Pemohon berhasil dihapus" }, { status: 200 })
  } catch {
    return NextResponse.json(
      { error: "Gagal menghapus pemohon" },
      { status: 500 }
    )
  }
}
