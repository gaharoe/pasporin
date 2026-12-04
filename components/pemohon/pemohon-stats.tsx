"use client"

import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Pencil,
  Users,
} from "lucide-react"
import type { StatusKeseluruhan } from "@/lib/pemohon"

export type StatusFilter = StatusKeseluruhan | "all"

export interface PemohonSummary {
  total: number
  lewat_deadline: number
  mendekati_deadline: number
  perlu_revisi: number
  belum_lengkap: number
  lengkap: number
}

interface PemohonStatsProps {
  summary: PemohonSummary
  activeFilter: StatusFilter
  onSelectFilter: (filter: StatusFilter) => void
}

const STAT_CARDS = [
  { key: "all", label: "Total Aktif", icon: Users, accent: "text-white", field: "total" },
  { key: "lewat_deadline", label: "Lewat Deadline", icon: AlertTriangle, accent: "text-red-400", field: "lewat_deadline" },
  { key: "mendekati_deadline", label: "Mendekati (H-3)", icon: Clock, accent: "text-amber-400", field: "mendekati_deadline" },
  { key: "perlu_revisi", label: "Perlu Revisi", icon: Pencil, accent: "text-sky-400", field: "perlu_revisi" },
  { key: "belum_lengkap", label: "Belum Lengkap", icon: ClipboardCheck, accent: "text-neutral-300", field: "belum_lengkap" },
  { key: "lengkap", label: "Lengkap", icon: CheckCircle2, accent: "text-emerald-400", field: "lengkap" },
] as const

export function PemohonStats({
  summary,
  activeFilter,
  onSelectFilter,
}: PemohonStatsProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {STAT_CARDS.map(({ key, label, icon: Icon, accent, field }) => {
        const active = activeFilter === key
        return (
          <button
            key={key}
            type="button"
            onClick={() => onSelectFilter(key)}
            className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-all ${
              active
                ? "border-white/40 bg-white/[0.07]"
                : "border-white/10 bg-[#111111] hover:border-white/25"
            }`}
          >
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>{label}</span>
              <Icon className={`size-3.5 ${accent}`} />
            </div>
            <div className={`mt-2 font-mono text-2xl font-semibold ${accent}`}>
              {summary[field]}
            </div>
          </button>
        )
      })}
    </div>
  )
}
