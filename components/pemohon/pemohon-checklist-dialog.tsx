"use client"

import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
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
import {
  computeStatusKeseluruhan,
  STATUS_META,
  type BerkasStatus,
  type ChecklistItem,
  type Pemohon,
} from "@/lib/pemohon"

interface PemohonChecklistDialogProps {
  target: Pemohon | null
  onClose: () => void
  onSaved: () => Promise<void>
  grantEdit: boolean
}

const STATUS_OPTIONS: Array<{ id: BerkasStatus; label: string; activeClass: string }> = [
  { id: "belum_diterima", label: "Belum", activeClass: "bg-white/15 text-white" },
  { id: "lengkap", label: "Lengkap", activeClass: "bg-emerald-500/20 text-emerald-300" },
  { id: "perlu_revisi", label: "Revisi", activeClass: "bg-sky-500/20 text-sky-300" },
]

export function PemohonChecklistDialog({
  target,
  onClose,
  onSaved,
  grantEdit
}: PemohonChecklistDialogProps) {
  const [draft, setDraft] = useState<ChecklistItem[]>([])
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!target) return
    (() => {
      setDraft(target.checklist.map((c) => ({ ...c })))
      setError("")
    })()
  }, [target])

  const updateItem = (idx: number, patch: Partial<ChecklistItem>) => {
    setDraft((prev) => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)))
  }

  const handleSave = async () => {
    if (!target) return
    const missingNote = draft.find(
      (c) => c.status === "perlu_revisi" && !c.catatan.trim()
    )
    if (missingNote) {
      setError(`Catatan revisi wajib diisi untuk berkas "${missingNote.nama}".`)
      return
    }

    setError("")
    setSaving(true)
    try {
      const res = await fetch(`/api/pemohon/${target.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ checklist: draft }),
      })
      const json = await res.json()
      if (!res.ok) {
        setError(json.error || "Gagal menyimpan checklist")
        return
      }
      onClose()
      await onSaved()
    } catch {
      setError("Terjadi kesalahan jaringan")
    } finally {
      setSaving(false)
    }
  }

  const liveStatus = target
    ? STATUS_META[computeStatusKeseluruhan(draft, target.batas_waktu)]
    : null

  return (
    <Dialog open={Boolean(target)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="border-white/15 bg-[#111111] text-white sm:max-w-xl">
        {target && liveStatus && (
          <>
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2 pr-6">
                <DialogTitle>{target.nama}</DialogTitle>
                <Badge variant={liveStatus.variant}>{liveStatus.label}</Badge>
              </div>
              <DialogDescription className="font-mono text-xs text-neutral-400">
                {target.no_registrasi} · Batas waktu: {target.batas_waktu}
              </DialogDescription>
            </DialogHeader>

            {error && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                {error}
              </div>
            )}

            <div className="max-h-[55vh] space-y-3 overflow-y-auto pr-1">
              {draft.map((item, idx) => (
                <div
                  key={item.id}
                  className="space-y-2.5 rounded-lg border border-white/10 bg-[#0a0a0a] p-3"
                >
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <span className="text-sm font-medium text-white">{item.nama}</span>
                    <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#111111] p-0.5">
                      {STATUS_OPTIONS.map((opt) => (
                        <button
                          disabled={!grantEdit}
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            updateItem(idx, {
                              status: opt.id,
                              catatan: opt.id === "perlu_revisi" ? item.catatan : "",
                            })
                          }
                          className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                            item.status === opt.id
                              ? opt.activeClass
                              : "text-neutral-400 hover:text-white"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {item.status === "perlu_revisi" && (
                    <Input
                      value={item.catatan}
                      disabled={!grantEdit}
                      onChange={(e) => updateItem(idx, { catatan: e.target.value })}
                      placeholder="Wajib isi catatan revisi (contoh: fotokopi buram)..."
                      className="border-sky-500/40 bg-[#111111] text-xs"
                    />
                  )}
                </div>
              ))}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="border-white/15 bg-transparent text-neutral-300 hover:bg-white/5"
              >
                Tutup
              </Button>
              {grantEdit && (<Button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="bg-white text-black hover:bg-neutral-200"
              >
                {saving ? "Menyimpan..." : "Simpan Checklist"}
              </Button>)}
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
