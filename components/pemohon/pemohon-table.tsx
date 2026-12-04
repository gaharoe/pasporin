"use client"

import { ClipboardCheck, MessageSquare, Pencil, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  computeStatusKeseluruhan,
  getDaysRemaining,
  JENIS_PERMOHONAN_LABELS,
  STATUS_META,
  type Pemohon,
} from "@/lib/pemohon"

interface PemohonTableProps {
  items: Pemohon[]
  loading: boolean
  onChecklist: (item: Pemohon) => void
  onRemind: (item: Pemohon) => void
  onEdit: (item: Pemohon) => void
  onDelete: (item: Pemohon) => void
  grantEdit: boolean
}

function getDeadlineText(daysLeft: number, isComplete: boolean) {
  if (isComplete) return { text: "Selesai", tone: "text-emerald-400" }
  if (daysLeft < 0)
    return { text: `Terlambat ${Math.abs(daysLeft)} hari`, tone: "text-red-400" }
  if (daysLeft === 0) return { text: "Hari ini", tone: "text-amber-400" }
  if (daysLeft <= 3) return { text: `Sisa ${daysLeft} hari`, tone: "text-amber-400" }
  return { text: `Sisa ${daysLeft} hari`, tone: "text-neutral-500" }
}

export function PemohonTable({
  items,
  loading,
  onChecklist,
  onRemind,
  onEdit,
  onDelete,
  grantEdit,
}: PemohonTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111111]">
      <Table>
        <TableHeader>
          <TableRow className="border-white/10 hover:bg-transparent">
            <TableHead className="text-neutral-400">Pemohon</TableHead>
            <TableHead className="text-neutral-400">Permohonan</TableHead>
            <TableHead className="text-neutral-400">Kelengkapan</TableHead>
            <TableHead className="text-neutral-400">Batas Waktu</TableHead>
            <TableHead className="text-neutral-400">Status</TableHead>
            <TableHead className="text-right text-neutral-400">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={6} className="py-12 text-center text-neutral-500">
                Memuat data pemohon dari Supabase...
              </TableCell>
            </TableRow>
          ) : items.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="py-12 text-center text-neutral-500">
                Tidak ada data pemohon yang sesuai filter.
              </TableCell>
            </TableRow>
          ) : (
            items.map((item) => {
              const status = computeStatusKeseluruhan(item.checklist, item.batas_waktu)
              const meta = STATUS_META[status]
              const doneCount = item.checklist.filter((c) => c.status === "lengkap").length
              const totalCount = item.checklist.length
              const isComplete = status === "lengkap"
              const deadlineInfo = getDeadlineText(
                getDaysRemaining(item.batas_waktu),
                isComplete
              )
              const progressPct =
                totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0

              return (
                <TableRow
                  key={item.id}
                  className="border-white/10 hover:bg-white/3"
                >
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium text-white">{item.nama}</span>
                      <span className="font-mono text-xs text-neutral-500">
                        {item.no_registrasi} · NIK {item.nik}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-col">
                      <span className="text-sm text-neutral-200">
                        {JENIS_PERMOHONAN_LABELS[item.jenis_permohonan] ??
                          item.jenis_permohonan}
                      </span>
                      <span className="text-xs text-neutral-500">{item.kontak}</span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/10">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isComplete ? "bg-emerald-400" : "bg-white"
                          }`}
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs text-neutral-400">
                        {doneCount}/{totalCount}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-mono text-xs text-neutral-200">
                        {item.batas_waktu}
                      </span>
                      <span className={`text-xs ${deadlineInfo.tone}`}>
                        {deadlineInfo.text}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <Badge variant={meta.variant}>{meta.label}</Badge>
                  </TableCell>

                  <TableCell className="text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() => onChecklist(item)}
                        className="border-white/15 bg-transparent text-neutral-200 hover:bg-white/10 hover:text-white"
                      >
                        <ClipboardCheck className="size-3.5" />
                        Checklist
                      </Button>

                      {grantEdit && (
                        <>
                          <Button
                            size="xs"
                            variant="outline"
                            disabled={isComplete}
                            onClick={() => onRemind(item)}
                            className="border-white/15 bg-transparent text-neutral-200 hover:bg-white/10 hover:text-white disabled:opacity-40"
                          >
                            <MessageSquare className="size-3.5" />
                            Ingatkan
                          </Button>
                          <Button
                            size="icon-xs"
                            variant="ghost"
                            aria-label="Edit pemohon"
                            onClick={() => onEdit(item)}
                            className="text-neutral-400 hover:bg-white/10 hover:text-white"
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button
                            size="icon-xs"
                            variant="ghost"
                            aria-label="Hapus pemohon"
                            onClick={() => onDelete(item)}
                            className="text-neutral-400 hover:bg-red-500/15 hover:text-red-400"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </>
                      )}

                    </div>
                  </TableCell>
                </TableRow>
              )
            })
          )}
        </TableBody>
      </Table>
    </div>
  )
}
