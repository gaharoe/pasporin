"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  JENIS_PERMOHONAN_LABELS,
  type JenisPermohonan,
  type Pemohon,
} from "@/lib/pemohon"
import type { LoggedUser } from "./pemohon-header"

interface PemohonFormDialogProps {
  open: boolean
  editingItem: Pemohon | null
  user: LoggedUser | null
  onOpenChange: (open: boolean) => void
  onSaved: () => Promise<void>
}

const getTodayISO = () => new Date().toISOString().slice(0, 10)
const addDaysISO = (base: string, days: number) => {
  const d = new Date(base + "T00:00:00")
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

export function PemohonFormDialog({
  open,
  editingItem,
  user,
  onOpenChange,
  onSaved,
}: PemohonFormDialogProps) {
  const [nama, setNama] = useState("")
  const [nik, setNik] = useState("")
  const [kontak, setKontak] = useState("")
  const [jenis, setJenis] = useState<JenisPermohonan>("baru")
  const [tglWawancara, setTglWawancara] = useState("")
  const [batasWaktu, setBatasWaktu] = useState("")
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setError("")
    if (editingItem) {
      setNama(editingItem.nama)
      setNik(editingItem.nik)
      setKontak(editingItem.kontak)
      setJenis(editingItem.jenis_permohonan)
      setTglWawancara(editingItem.tanggal_wawancara)
      setBatasWaktu(editingItem.batas_waktu)
    } else {
      const today = getTodayISO()
      setNama("")
      setNik("")
      setKontak("")
      setJenis("baru")
      setTglWawancara(today)
      setBatasWaktu(addDaysISO(today, 7))
    }
  }, [open, editingItem])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSaving(true)
    try {
      const url = editingItem ? `/api/pemohon/${editingItem.id}` : "/api/pemohon"
      const method = editingItem ? "PATCH" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama,
          nik,
          kontak,
          jenis_permohonan: jenis,
          tanggal_wawancara: tglWawancara,
          batas_waktu: batasWaktu,
          pewawancara_id: user?.id ?? null,
          pewawancara_nama: user?.nama ?? null,
        }),
      })
      const json = await res.json()
      if (!res.ok) {
        setError(json.error || "Gagal menyimpan data")
        return
      }
      onOpenChange(false)
      await onSaved()
    } catch {
      setError("Terjadi kesalahan jaringan")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-white/15 bg-[#111111] text-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {editingItem ? "Ubah Data Pemohon" : "Tambah Pemohon Baru"}
          </DialogTitle>
          <DialogDescription className="text-neutral-400">
            {editingItem
              ? "Perbarui identitas atau batas waktu kelengkapan berkas."
              : "Checklist berkas wajib dibuat otomatis sesuai jenis permohonan."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {error}
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="nama">Nama Lengkap</Label>
            <Input
              id="nama"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Rina Kusuma Wardani"
              className="border-white/15 bg-[#0a0a0a]"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="nik">NIK (16 Digit)</Label>
              <Input
                id="nik"
                value={nik}
                onChange={(e) => setNik(e.target.value.replace(/\D/g, "").slice(0, 16))}
                placeholder="3273014502950001"
                className="border-white/15 bg-[#0a0a0a] font-mono"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="kontak">Kontak WhatsApp</Label>
              <Input
                id="kontak"
                value={kontak}
                onChange={(e) => setKontak(e.target.value)}
                placeholder="081234567890"
                className="border-white/15 bg-[#0a0a0a]"
                required
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="jenis">Jenis Permohonan</Label>
            <select
              id="jenis"
              value={jenis}
              onChange={(e) => setJenis(e.target.value as JenisPermohonan)}
              className="h-8 w-full rounded-lg border border-white/15 bg-[#0a0a0a] px-2.5 text-sm text-white outline-none focus:border-white/40"
            >
              {Object.entries(JENIS_PERMOHONAN_LABELS).map(([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="tgl_wawancara">Tanggal Wawancara</Label>
              <Input
                id="tgl_wawancara"
                type="date"
                value={tglWawancara}
                onChange={(e) => {
                  const val = e.target.value
                  setTglWawancara(val)
                  if (!editingItem && val) {
                    setBatasWaktu(addDaysISO(val, 7))
                  }
                }}
                className="border-white/15 bg-[#0a0a0a]"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="batas_waktu">Batas Waktu Melengkapi</Label>
              <Input
                id="batas_waktu"
                type="date"
                value={batasWaktu}
                onChange={(e) => setBatasWaktu(e.target.value)}
                className="border-white/15 bg-[#0a0a0a]"
                required
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-white/15 bg-transparent text-neutral-300 hover:bg-white/5"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={saving}
              className="bg-white text-black hover:bg-neutral-200"
            >
              {saving
                ? "Menyimpan..."
                : editingItem
                  ? "Simpan Perubahan"
                  : "Simpan Pemohon"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
