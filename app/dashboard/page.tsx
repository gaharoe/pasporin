"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { redirect } from "next/navigation"
import { AlertTriangle, Plus, RefreshCw, Search } from "lucide-react"
import { PemohonChecklistDialog } from "@/components/pemohon/pemohon-checklist-dialog"
import { PemohonDeleteDialog } from "@/components/pemohon/pemohon-delete-dialog"
import { PemohonFormDialog } from "@/components/pemohon/pemohon-form-dialog"
import {
  PemohonHeader,
  type LoggedUser,
} from "@/components/pemohon/pemohon-header"
import { PemohonReminderDialog } from "@/components/pemohon/pemohon-reminder-dialog"
import {
  PemohonStats,
  type PemohonSummary,
  type StatusFilter,
} from "@/components/pemohon/pemohon-stats"
import { PemohonTable } from "@/components/pemohon/pemohon-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  computeStatusKeseluruhan,
  sortPemohonByPriority,
  type Pemohon,
} from "@/lib/pemohon"

export default function PemohonPage() {
  const [user, setUser] = useState<LoggedUser>({
    id: 0,
    nama: "anon",
    username: "anon",
    role: "anon"
  })
  const [items, setItems] = useState<Pemohon[]>([])
  const [loading, setLoading] = useState(true)
  const [tableMissing, setTableMissing] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [onlyMine, setOnlyMine] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Pemohon | null>(null)
  const [checklistTarget, setChecklistTarget] = useState<Pemohon | null>(null)
  const [reminderTarget, setReminderTarget] = useState<Pemohon | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Pemohon | null>(null)
  useEffect( () => {
      try {
        fetch("/api/me").then((res) => res.json()).then((account) => {
          if (account.data) {
            setUser(account.data)
          }
        })
      } catch {
        redirect("/")
      }
  }, [])

  const grantEdit = user.role == 'admin' || user.role == "interviewer" ? true : false
  const fetchPemohon = useCallback(async () => {
    setLoading(true)
    setErrorMsg("")
    try {
      const res = await fetch("/api/pemohon", { cache: "no-store" })
      const json = await res.json()
      if (json.code === "TABLE_MISSING") {
        setTableMissing(true)
        setItems([])
      } else if (!res.ok) {
        setErrorMsg(json.error || "Gagal memuat data pemohon")
      } else {
        setTableMissing(false)
        setItems(sortPemohonByPriority(json.data ?? []))
      }
    } catch {
      setErrorMsg("Gagal terhubung ke server")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    (() => {fetchPemohon()})()
  }, [fetchPemohon])

  const summary = useMemo<PemohonSummary>(() => {
    const counts: PemohonSummary = {
      total: items.length,
      lewat_deadline: 0,
      mendekati_deadline: 0,
      perlu_revisi: 0,
      belum_lengkap: 0,
      lengkap: 0,
    }
    for (const item of items) {
      counts[computeStatusKeseluruhan(item.checklist, item.batas_waktu)] += 1
    }
    return counts
  }, [items])

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return items.filter((item) => {
      if (onlyMine && user && item.pewawancara_id !== user.id) return false
      const st = computeStatusKeseluruhan(item.checklist, item.batas_waktu)
      if (statusFilter !== "all" && st !== statusFilter) return false
      if (!q) return true
      return `${item.nama} ${item.nik} ${item.no_registrasi} ${item.kontak}`
        .toLowerCase()
        .includes(q)
    })
  }, [items, searchQuery, statusFilter, onlyMine, user])

  const handleLogout = () => {
    fetch("/api/logout", {
      method: "POST"
    }).then(() => {redirect("/")})


    localStorage.removeItem("pasporin_user")
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#ededed]">
      <PemohonHeader user={user} onLogout={handleLogout} />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">
              Pemohon Paspor
            </h1>
            <p className="mt-1 text-sm text-neutral-400">
              Pantau kelengkapan berkas, perbarui checklist wawancara, dan kirim
              pengingat sebelum batas waktu berakhir.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchPemohon}
              disabled={loading}
              className="border-white/15 bg-transparent text-neutral-300 hover:bg-white/5 hover:text-white"
            >
              <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
              Muat Ulang
            </Button>
            {grantEdit && (<Button
              size="sm"
              onClick={() => {
                setEditingItem(null)
                setFormOpen(true)
              }}
              className="bg-white text-black hover:bg-neutral-200"
            >
              <Plus className="size-4" />
              Tambah Pemohon
            </Button>)}
          </div>
        </div>

        {tableMissing && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-400" />
              <div className="space-y-1">
                <p className="font-medium text-amber-100">
                  Tabel <code className="font-mono">pemohon</code> tidak tersedia
                </p>
                <p className="text-amber-200/80">
                  Hubungi administrator
                </p>
              </div>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {errorMsg}
          </div>
        )}

        <PemohonStats
          summary={summary}
          activeFilter={statusFilter}
          onSelectFilter={setStatusFilter}
        />

        <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#111111] p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-500" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, NIK, no. registrasi, atau nomor WA..."
              className="h-9 border-white/10 bg-[#0a0a0a] pl-9 text-sm text-white placeholder:text-neutral-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {user && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setOnlyMine((prev) => !prev)}
                className={`border-white/15 text-xs ${
                  onlyMine
                    ? "bg-white text-black hover:bg-neutral-200 hover:text-black"
                    : "bg-transparent text-neutral-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                {onlyMine ? "Pemohon Saya" : "Semua Pewawancara"}
              </Button>
            )}
            {statusFilter !== "all" && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setStatusFilter("all")}
                className="text-xs text-neutral-400 hover:text-white"
              >
                Reset Filter
              </Button>
            )}
          </div>
        </div>

        <PemohonTable
          grantEdit={grantEdit}
          items={filteredItems}
          loading={loading}
          onChecklist={setChecklistTarget}
          onRemind={setReminderTarget}
          onEdit={(item) => {
            setEditingItem(item)
            setFormOpen(true)
          }}
          onDelete={setDeleteTarget}
        />
      </main>

      <PemohonChecklistDialog
        grantEdit={grantEdit}
        target={checklistTarget}
        onClose={() => setChecklistTarget(null)}
        onSaved={fetchPemohon}
      />

      {grantEdit && (
        <>
          <PemohonFormDialog
            open={formOpen}
            editingItem={editingItem}
            user={user}
            onOpenChange={setFormOpen}
            onSaved={fetchPemohon}
          />


          <PemohonReminderDialog
            target={reminderTarget}
            onClose={() => setReminderTarget(null)}
            onConfirmed={fetchPemohon}
          />

          <PemohonDeleteDialog
            target={deleteTarget}
            onClose={() => setDeleteTarget(null)}
            onDeleted={fetchPemohon}
          />
        </>
      )}
    </div>
  )
}
