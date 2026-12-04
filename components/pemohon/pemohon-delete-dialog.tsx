"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Pemohon } from "@/lib/pemohon"

interface PemohonDeleteDialogProps {
  target: Pemohon | null
  onClose: () => void
  onDeleted: () => Promise<void>
}

export function PemohonDeleteDialog({
  target,
  onClose,
  onDeleted,
}: PemohonDeleteDialogProps) {
  const [saving, setSaving] = useState(false)

  const handleDelete = async () => {
    if (!target) return
    setSaving(true)
    try {
      const res = await fetch(`/api/pemohon/${target.id}`, { method: "DELETE" })
      if (res.ok) {
        onClose()
        await onDeleted()
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={Boolean(target)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="border-white/15 bg-[#111111] text-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Hapus Data Pemohon?</DialogTitle>
          <DialogDescription className="text-neutral-400">
            Data <span className="font-medium text-white">{target?.nama}</span> (
            {target?.no_registrasi}) akan dihapus permanen dari Supabase.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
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
            variant="destructive"
            onClick={handleDelete}
            disabled={saving}
          >
            {saving ? "Menghapus..." : "Ya, Hapus"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
