import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase-admin"
import {
  createInitialChecklist,
  generateNoRegistrasi,
  type JenisPermohonan,
} from "@/lib/pemohon"

function isMissingTableError(message: string): boolean {
  return (
    message.includes("does not exist") ||
    message.includes("Could not find the table") ||
    message.includes("PGRST205")
  )
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const q = searchParams.get("q")?.trim()
    const pewawancaraId = searchParams.get("pewawancara_id")

    let query = supabaseAdmin
      .from("pemohon")
      .select("*")
      .order("batas_waktu", { ascending: true })

    if (pewawancaraId) {
      query = query.eq("pewawancara_id", Number(pewawancaraId))
    }

    if (q) {
      query = query.or(
        `nama.ilike.%${q}%,nik.ilike.%${q}%,no_registrasi.ilike.%${q}%,kontak.ilike.%${q}%`
      )
    }

    const { data, error } = await query

    if (error) {
      if (isMissingTableError(error.message)) {
        return NextResponse.json(
          {
            error:
              "Tabel 'pemohon' belum tersedia di Supabase. Jalankan supabase/schema.sql di SQL Editor Supabase.",
            code: "TABLE_MISSING",
            data: [],
          },
          { status: 503 }
        )
      }
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: data ?? [] }, { status: 200 })
  } catch {
    return NextResponse.json(
      { error: "Gagal mengambil data pemohon" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const {
      nama,
      nik,
      kontak,
      jenis_permohonan = "baru",
      tanggal_wawancara,
      batas_waktu,
      pewawancara_id = null,
      pewawancara_nama = null,
    } = body

    if (!nama?.trim() || !nik?.trim() || !kontak?.trim() || !tanggal_wawancara || !batas_waktu) {
      return NextResponse.json(
        { error: "Nama, NIK, kontak, tanggal wawancara, dan batas waktu wajib diisi." },
        { status: 400 }
      )
    }

    const cleanNik = String(nik).replace(/\D/g, "")
    if (cleanNik.length !== 16) {
      return NextResponse.json(
        { error: "NIK harus terdiri dari tepat 16 digit angka." },
        { status: 400 }
      )
    }

    const { data: existing, error: checkError } = await supabaseAdmin
      .from("pemohon")
      .select("id, nama, no_registrasi")
      .eq("nik", cleanNik)
      .maybeSingle()

    if (checkError) {
      if (isMissingTableError(checkError.message)) {
        return NextResponse.json(
          {
            error: "Tabel 'pemohon' belum tersedia di Supabase.",
            code: "TABLE_MISSING",
          },
          { status: 503 }
        )
      }
      return NextResponse.json({ error: checkError.message }, { status: 500 })
    }

    if (existing) {
      return NextResponse.json(
        {
          error: `NIK sudah terdaftar atas nama ${existing.nama} (${existing.no_registrasi}).`,
          duplicateId: existing.id,
        },
        { status: 409 }
      )
    }

    const checklist = createInitialChecklist(jenis_permohonan as JenisPermohonan)
    const no_registrasi = generateNoRegistrasi()

    const { data, error } = await supabaseAdmin
      .from("pemohon")
      .insert({
        no_registrasi,
        nama: String(nama).trim(),
        nik: cleanNik,
        kontak: String(kontak).trim(),
        jenis_permohonan,
        tanggal_wawancara,
        batas_waktu,
        pewawancara_id: pewawancara_id ? Number(pewawancara_id) : null,
        pewawancara_nama: pewawancara_nama ? String(pewawancara_nama) : null,
        checklist,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch {
    return NextResponse.json(
      { error: "Request body tidak valid" },
      { status: 400 }
    )
  }
}
