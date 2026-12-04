"use client"

import { useEffect, useState } from "react"
import { ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import {
  buildReminderMessage,
  buildWhatsAppUrl,
  type Pemohon,
} from "@/lib/pemohon"

interface PemohonReminderDialogProps {
  target: Pemohon | null
  onClose: () => void
  onConfirmed: () => Promise<void>
}

export function PemohonReminderDialog({
  target,
  onClose,
  onConfirmed,
}: PemohonReminderDialogProps) {
  const [message, setMessage] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (target) setMessage(buildReminderMessage(target))
  }, [target])

  const handleConfirm = async () => {
    if (!target) return
    setSaving(true)
    try {
      await fetch(`/api/pemohon/${target.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ last_reminded_at: new Date().toISOString() }),
      })
      onClose()
      await onConfirmed()
    } finally {
      setSaving(false)
    }
  }

  const isRemindedToday = Boolean(
    target?.last_reminded_at &&
      target.last_reminded_at.slice(0, 10) === new Date().toISOString().slice(0, 10)
  )
  const waUrl = target ? buildWhatsAppUrl(target.kontak, message) : null

  return (
    <Dialog open={Boolean(target)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="border-white/15 bg-[#111111] text-white sm:max-w-lg">
        {target && (
          <>
            <DialogHeader>
              <DialogTitle>Kirim Pengingat ke {target.nama}</DialogTitle>
              <DialogDescription className="text-neutral-400">
                Periksa atau ubah draf pesan sebelum membuka WhatsApp.
              </DialogDescription>
            </DialogHeader>

            {isRemindedToday && (
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                Pemohon ini sudah diingatkan hari ini.
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="reminder-msg">Template Pesan</Label>
              <Textarea
                id="reminder-msg"
                rows={7}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="border-white/15 bg-[#0a0a0a] text-xs leading-relaxed"
              />
            </div>

            <Separator className="bg-white/10" />

            <DialogFooter className="sm:justify-between">
              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/25"
                >
                  <ExternalLink className="size-3.5" />
                  Buka WhatsApp ({target.kontak})
                </a>
              ) : (
                <span className="text-xs text-red-400">
                  Nomor WhatsApp belum valid
                </span>
              )}

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  className="border-white/15 bg-transparent text-neutral-300 hover:bg-white/5"
                >
                  Batal
                </Button>
                <Button
                  type="button"
                  onClick={handleConfirm}
                  disabled={saving}
                  className="bg-white text-black hover:bg-neutral-200"
                >
                  {saving ? "Mencatat..." : "Konfirmasi Terkirim"}
                </Button>
              </div>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
