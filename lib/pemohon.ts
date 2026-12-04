export type BerkasStatus = "belum_diterima" | "lengkap" | "perlu_revisi"

export type JenisPermohonan = "baru" | "perpanjangan" | "anak" | "hilang_rusak"

export type StatusKeseluruhan =
  | "lewat_deadline"
  | "mendekati_deadline"
  | "perlu_revisi"
  | "belum_lengkap"
  | "lengkap"

export interface ChecklistItem {
  id: string
  nama: string
  wajib: boolean
  status: BerkasStatus
  catatan: string
}

export interface Pemohon {
  id: number
  no_registrasi: string
  nama: string
  nik: string
  kontak: string
  jenis_permohonan: JenisPermohonan
  tanggal_wawancara: string
  batas_waktu: string
  pewawancara_id: number | null
  pewawancara_nama: string | null
  checklist: ChecklistItem[]
  last_reminded_at: string | null
  created_at: string
  updated_at: string
}

export const JENIS_PERMOHONAN_LABELS: Record<JenisPermohonan, string> = {
  baru: "Paspor Baru",
  perpanjangan: "Perpanjangan",
  anak: "Anak di Bawah Umur",
  hilang_rusak: "Penggantian Hilang / Rusak",
}

export const DEFAULT_CHECKLIST_BY_JENIS: Record<
  JenisPermohonan,
  Array<{ id: string; nama: string; wajib: boolean }>
> = {
  baru: [
    { id: "ktp", nama: "e-KTP Asli & Fotokopi", wajib: true },
    { id: "kk", nama: "Kartu Keluarga (KK)", wajib: true },
    { id: "akta", nama: "Akta Kelahiran / Ijazah / Buku Nikah", wajib: true },
  ],
  perpanjangan: [
    { id: "ktp", nama: "e-KTP Asli & Fotokopi", wajib: true },
    { id: "paspor_lama", nama: "Paspor Lama Asli", wajib: true },
    { id: "kk", nama: "Kartu Keluarga (KK)", wajib: true },
  ],
  anak: [
    { id: "kk", nama: "Kartu Keluarga (KK)", wajib: true },
    { id: "akta_anak", nama: "Akta Kelahiran Anak", wajib: true },
    { id: "ktp_ortu", nama: "e-KTP Kedua Orang Tua", wajib: true },
    { id: "surat_izin", nama: "Surat Pernyataan Izin Orang Tua", wajib: true },
  ],
  hilang_rusak: [
    { id: "ktp", nama: "e-KTP Asli & Fotokopi", wajib: true },
    { id: "kk", nama: "Kartu Keluarga (KK)", wajib: true },
    { id: "surat_ket", nama: "Surat Keterangan Kehilangan Kepolisian / BAP", wajib: true },
  ],
}

export function createInitialChecklist(jenis: JenisPermohonan): ChecklistItem[] {
  const templates = DEFAULT_CHECKLIST_BY_JENIS[jenis] ?? DEFAULT_CHECKLIST_BY_JENIS.baru
  return templates.map((item) => ({
    ...item,
    status: "belum_diterima",
    catatan: "",
  }))
}

export function getDaysRemaining(batasWaktu: string): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const deadline = new Date(batasWaktu + "T00:00:00")
  deadline.setHours(0, 0, 0, 0)
  return Math.round((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

export function computeStatusKeseluruhan(
  checklist: ChecklistItem[],
  batasWaktu: string,
  nearDays = 3
): StatusKeseluruhan {
  const required = checklist.filter((c) => c.wajib)
  const target = required.length > 0 ? required : checklist

  if (target.length > 0 && target.every((c) => c.status === "lengkap")) {
    return "lengkap"
  }

  const daysLeft = getDaysRemaining(batasWaktu)
  if (daysLeft < 0) {
    return "lewat_deadline"
  }
  if (daysLeft <= nearDays) {
    return "mendekati_deadline"
  }

  if (target.some((c) => c.status === "perlu_revisi")) {
    return "perlu_revisi"
  }

  return "belum_lengkap"
}

export const STATUS_META: Record<
  StatusKeseluruhan,
  {
    label: string
    priority: number
    variant: "destructive" | "warning" | "info" | "secondary" | "success"
  }
> = {
  lewat_deadline: { label: "Lewat Deadline", priority: 1, variant: "destructive" },
  mendekati_deadline: { label: "Mendekati Deadline", priority: 2, variant: "warning" },
  perlu_revisi: { label: "Perlu Revisi", priority: 3, variant: "info" },
  belum_lengkap: { label: "Belum Lengkap", priority: 4, variant: "secondary" },
  lengkap: { label: "Lengkap", priority: 5, variant: "success" },
}

export function sortPemohonByPriority(items: Pemohon[]): Pemohon[] {
  return [...items].sort((a, b) => {
    const statusA = computeStatusKeseluruhan(a.checklist, a.batas_waktu)
    const statusB = computeStatusKeseluruhan(b.checklist, b.batas_waktu)
    const prioDiff = STATUS_META[statusA].priority - STATUS_META[statusB].priority
    if (prioDiff !== 0) return prioDiff
    return a.batas_waktu.localeCompare(b.batas_waktu)
  })
}

export function buildReminderMessage(pemohon: Pemohon): string {
  const kurang = pemohon.checklist.filter((c) => c.status !== "lengkap")
  const daftar = kurang
    .map((c, idx) => {
      const statusLabel = c.status === "perlu_revisi" ? "Perlu Revisi" : "Belum Diterima"
      const note = c.catatan.trim() ? ` (${c.catatan.trim()})` : ""
      return `${idx + 1}. ${c.nama} - ${statusLabel}${note}`
    })
    .join("\n")

  const formattedDeadline = new Date(pemohon.batas_waktu + "T00:00:00").toLocaleDateString(
    "id-ID",
    { day: "numeric", month: "long", year: "numeric" }
  )

  return [
    `Yth. Bapak/Ibu ${pemohon.nama} (${pemohon.no_registrasi}),`,
    ``,
    `Kami dari bagian wawancara pengurusan paspor mengingatkan bahwa berkas permohonan Anda masih memerlukan kelengkapan berikut:`,
    daftar || "-",
    ``,
    `Mohon untuk segera melengkapi/memperbaiki berkas tersebut paling lambat pada tanggal ${formattedDeadline}.`,
    `Terima kasih.`,
  ].join("\n")
}

export function buildWhatsAppUrl(kontak: string, message: string): string | null {
  const digits = kontak.replace(/\D/g, "")
  if (!digits || digits.length < 8) return null
  const normalized = digits.startsWith("0") ? "62" + digits.slice(1) : digits
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`
}

export function generateNoRegistrasi(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, "0")
  const d = String(now.getDate()).padStart(2, "0")
  const rand = String(Math.floor(100 + Math.random() * 900))
  return `REG-${y}${m}${d}-${rand}`
}
