"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { AlertCircle, Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function LoginPage() {
  const router = useRouter()
  const [usr, setUsr] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const req = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usr, password }),
      })

      const res = await req.json()
      if (res.error) {
        setError(res.error)
      } else if (res.data) {
        localStorage.setItem("pasporin_user", JSON.stringify(res.data))
        router.push("/dashboard")
      }
    } catch {
      setError("Gagal terhubung ke server")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Masuk ke Akun
          </h1>
          <p className="text-sm text-muted-foreground">
            Selamat datang di Pasporin,
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div
        		  role="alert"
        		  className="flex items-center gap-2 rounded-md border
        		  border-destructive/50 bg-destructive/10 px-3 py-2 text-sm
              text-destructive"
            >
        		  <AlertCircle className="size-4 shrink-0" />
        		  <span>{error}</span>
            </div>
          )}
          <div className="grid gap-2">
        		<Label htmlFor="username">Username</Label>
            <Input
        		  id="username"
        		  type="text"
        		  placeholder="Username"
        		  value={usr}
        		  onChange={(e) => setUsr(e.target.value)}
              required
            />
          </div>

          <div className="grid gap-2">
            <div className="flex items-center justify-between">
        		  <Label htmlFor="password">Password</Label>
              <a
                href="/forgot-password"
                className="text-xs text-muted-foreground
                hover:text-foreground underline-offset-4
                hover:underline"
              >
                Lupa password?
              </a>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword
                    ? "Sembunyikan password"
                    : "Tampilkan password"
                }
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Memverifikasi..." : "Masuk"}
          </Button>
        </form>
      </div>
    </main>
  )
}
