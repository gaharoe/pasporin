"use client"

import { LogOut, UserCheck } from "lucide-react"
import { Button } from "@/components/ui/button"

export interface LoggedUser {
  id: number
  nama: string
  username: string
  role: string
}

interface PemohonHeaderProps {
  user: LoggedUser | null
  onLogout: () => void
}

export function PemohonHeader({ user, onLogout }: PemohonHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0a0a0a]/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 font-semibold tracking-tight text-white">
            <span className="inline-flex size-5 items-center justify-center rounded-sm bg-white rotate-25" />
            <span>Pasporin</span>
          </div>
          <span className="text-white/25">/</span>
          <span className="text-sm text-neutral-400">Monitoring Berkas</span>
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/4 px-3 py-1 text-xs text-neutral-300 sm:flex">
              <UserCheck className="size-3.5 text-emerald-400" />
              <span>{
                user.role == "admin" ? "Administrator" : user.role == "interviewer" ? "Pewawancara" : user.role == "information" ? "Petugas Informasi" : "Guest"
                }</span>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={onLogout}
            className="text-neutral-400 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="size-3.5" />
            <span className="hidden sm:inline">Keluar</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
