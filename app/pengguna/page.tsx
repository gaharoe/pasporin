"use client"

import { useCallback, useEffect, useState } from "react"
import {
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  Users,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { LoggedUser, PemohonHeader } from "@/components/pemohon/pemohon-header"
import { redirect } from "next/navigation"

type UserRole = "admin" | "interviewer" | "information"

interface User {
  id: number
  username: string
  nama: string
  email: string
  role: UserRole
}

interface UserForm {
  username: string
  password: string
  nama: string
  email: string
  role: UserRole
}

const initialForm: UserForm = {
  username: "",
  password: "",
  nama: "",
  email: "",
  role: "interviewer",
}

const roleLabels: Record<UserRole, string> = {
  admin: "Administrator",
  interviewer: "Pewawancara",
  information: "Petugas Informasi",
}

const roleStyles: Record<UserRole, string> = {
  admin: "border-purple-500/30 bg-purple-500/10 text-purple-300",
  interviewer: "border-blue-500/30 bg-blue-500/10 text-blue-300",
  information: "border-amber-500/30 bg-amber-500/10 text-amber-300",
}

export default function PenggunaPage() {
  const [users, setUsers] = useState<User[]>([])
  const [user, setUser] = useState<LoggedUser>({
    id: 0,
    nama: "anon",
    username: "anon",
    role: "anon"
  })
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState("")
  const [successMsg, setSuccessMsg] = useState("")

  const [search, setSearch] = useState("")
  const [modalOpen, setModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [form, setForm] = useState<UserForm>(initialForm)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)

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

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    setErrorMsg("")

    try {
      const res = await fetch("/api/users", {
        cache: "no-store",
      })

      const json = await res.json()

      if (!res.ok) {
        throw new Error(json.error || "Gagal mengambil data pengguna")
      }

      setUsers(json.data ?? [])
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "Gagal terhubung ke server"
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    (() => {
      fetchUsers()
    })()
  }, [fetchUsers])

  const filteredUsers = users.filter((user) => {
    const keyword = search.toLowerCase()

    return (
      user.nama.toLowerCase().includes(keyword) ||
      user.username.toLowerCase().includes(keyword) ||
      user.email.toLowerCase().includes(keyword) ||
      roleLabels[user.role].toLowerCase().includes(keyword)
    )
  })

  const openCreateModal = () => {
    setEditingUser(null)
    setForm(initialForm)
    setModalOpen(true)
  }

  const openEditModal = (user: User) => {
    setEditingUser(user)

    setForm({
      username: user.username,
      password: "",
      nama: user.nama,
      email: user.email,
      role: user.role,
    })

    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setErrorMsg("")
    setSuccessMsg("")

    try {
      const url = editingUser
        ? `/api/users/${editingUser.id}`
        : "/api/users"

      const method = editingUser ? "PATCH" : "POST"

      const payload = { ...form }

      // Password hanya dikirim jika pengguna mengisinya.
      if (editingUser && !payload.password) {
        delete (payload as Partial<UserForm>).password
      }

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      const json = await res.json()

      if (!res.ok) {
        throw new Error(json.error || "Gagal menyimpan pengguna")
      }

      setModalOpen(false)
      setSuccessMsg(
        editingUser
          ? "Data pengguna berhasil diperbarui"
          : "Pengguna berhasil ditambahkan"
      )

      await fetchUsers()
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan"
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (user: User) => {
    const confirmed = window.confirm(
      `Yakin ingin menghapus akun ${user.nama}?`
    )

    if (!confirmed) return

    setDeletingId(user.id)
    setErrorMsg("")
    setSuccessMsg("")

    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: "DELETE",
      })

      const json = await res.json()

      if (!res.ok) {
        throw new Error(json.error || "Gagal menghapus pengguna")
      }

      setSuccessMsg("Pengguna berhasil dihapus")
      await fetchUsers()
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "Gagal menghapus pengguna"
      )
    } finally {
      setDeletingId(null)
    }
  }

  const adminCount = users.filter((u) => u.role === "admin").length
  const interviewerCount = users.filter(
    (u) => u.role === "interviewer"
  ).length
  const informationCount = users.filter(
    (u) => u.role === "information"
  ).length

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

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">
              Kelola Pengguna
            </h1>
            <p className="mt-1 text-sm text-neutral-400">
              Kelola akun pengguna dan hak akses sistem Pasporin.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchUsers}
              disabled={loading}
              className="border-white/15 bg-transparent text-neutral-300 hover:bg-white/5"
            >
              <RefreshCw
                className={`size-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Muat Ulang
            </Button>

            <Button
              size="sm"
              onClick={openCreateModal}
              className="bg-white text-black hover:bg-neutral-200"
            >
              <Plus className="size-4" />
              Tambah Pengguna
            </Button>
          </div>
        </div>

        {/* Notifications */}
        {errorMsg && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
            {successMsg}
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatCard
            label="Administrator"
            value={adminCount}
            icon={<ShieldCheck className="size-5" />}
          />

          <StatCard
            label="Pewawancara"
            value={interviewerCount}
            icon={<UserRound className="size-5" />}
          />

          <StatCard
            label="Petugas Informasi"
            value={informationCount}
            icon={<Users className="size-5" />}
          />
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111111]">

          <div className="flex flex-col gap-3 border-b border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-medium text-white">
                Daftar Pengguna
              </h2>
              <p className="mt-1 text-xs text-neutral-500">
                {users.length} akun terdaftar
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-500" />

              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari pengguna..."
                className="h-9 border-white/10 bg-[#0a0a0a] pl-9 text-sm text-white"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-white/2 text-xs text-neutral-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Pengguna</th>
                  <th className="px-5 py-3 font-medium">Username</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Role</th>
                  <th className="px-5 py-3 text-right font-medium">Aksi</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-neutral-500">
                      Memuat data pengguna...
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-neutral-500">
                      Tidak ada pengguna ditemukan.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="transition-colors hover:bg-white/2"
                    >
                      <td className="px-5 py-4">
                        <div className="font-medium text-white">
                          {user.nama}
                        </div>
                        <div className="mt-1 text-xs text-neutral-500">
                          ID #{user.id}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-neutral-300">
                        {user.username}
                      </td>

                      <td className="px-5 py-4 text-neutral-400">
                        {user.email || "-"}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-md border px-2.5 py-1 text-xs font-medium ${roleStyles[user.role]}`}
                        >
                          {roleLabels[user.role]}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditModal(user)}
                            className="size-8 text-neutral-400 hover:bg-white/10 hover:text-white"
                            title="Edit pengguna"
                          >
                            <Pencil className="size-4" />
                          </Button>

                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={deletingId === user.id}
                            onClick={() => handleDelete(user)}
                            className="size-8 text-neutral-400 hover:bg-red-500/10 hover:text-red-400"
                            title="Hapus pengguna"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Form Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-xl border border-white/10 bg-[#141414] shadow-2xl">

            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <h2 className="font-semibold text-white">
                  {editingUser ? "Edit Pengguna" : "Tambah Pengguna"}
                </h2>
                <p className="mt-1 text-xs text-neutral-500">
                  Lengkapi informasi akun pengguna.
                </p>
              </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => setModalOpen(false)}
                className="size-8 text-neutral-400"
              >
                <X className="size-4" />
              </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-neutral-300">
                  Nama Lengkap
                </label>
                <Input
                  required
                  value={form.nama}
                  onChange={(e) =>
                    setForm({ ...form, nama: e.target.value })
                  }
                  placeholder="Masukkan nama lengkap"
                  className="border-white/10 bg-[#0a0a0a] text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-neutral-300">
                  Username
                </label>
                <Input
                  required
                  value={form.username}
                  onChange={(e) =>
                    setForm({ ...form, username: e.target.value })
                  }
                  placeholder="Masukkan username"
                  className="border-white/10 bg-[#0a0a0a] text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-neutral-300">
                  Email
                </label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  placeholder="nama@email.com"
                  className="border-white/10 bg-[#0a0a0a] text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-neutral-300">
                  Password {editingUser && "(Opsional)"}
                </label>
                <Input
                  type="password"
                  required={!editingUser}
                  minLength={8}
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder={
                    editingUser
                      ? "Kosongkan jika tidak ingin mengganti"
                      : "Minimal 8 karakter"
                  }
                  className="border-white/10 bg-[#0a0a0a] text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-neutral-300">
                  Role Pengguna
                </label>

                <select
                  value={form.role}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      role: e.target.value as UserRole,
                    })
                  }
                  className="h-10 w-full rounded-md border border-white/10 bg-[#0a0a0a] px-3 text-sm text-white outline-none focus:border-white/30"
                >
                  <option value="admin">Administrator</option>
                  <option value="interviewer">Pewawancara</option>
                  <option value="information">Petugas Informasi</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 border-t border-white/10 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                  className="border-white/10 bg-transparent text-neutral-300"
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
                    : editingUser
                      ? "Simpan Perubahan"
                      : "Buat Pengguna"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string
  value: number
  icon: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#111111] p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm text-neutral-400">{label}</span>
        <span className="text-neutral-500">{icon}</span>
      </div>

      <div className="mt-3 text-2xl font-semibold text-white">
        {value}
      </div>
    </div>
  )
}
