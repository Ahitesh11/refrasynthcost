"use client"

import type React from "react"

import { useState } from "react"
import { useAuth } from "@/components/auth-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Lock, Package } from "lucide-react"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

export default function LoginPage() {
  const [password, setPassword] = useState("")
  const { login } = useAuth()
  const router = useRouter()

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (login(password)) {
      toast.success("Welcome back!")
      router.push("/")
    } else {
      toast.error("Invalid credentials")
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-md border-none shadow-2xl bg-card">
        <CardHeader className="text-center space-y-4 pb-8">
          <div className="mx-auto bg-primary/10 p-4 rounded-2xl w-fit">
            <Package className="w-10 h-10 text-primary" />
          </div>
          <div className="space-y-1">
            <CardTitle className="text-3xl font-bold tracking-tight">ProdTracker</CardTitle>
            <CardDescription className="text-muted-foreground">
              Enter your password to access the system
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="password"
                  placeholder="Enter Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-12 h-14 bg-muted/30 border-border/50 rounded-xl text-lg focus:ring-primary/20"
                  required
                />
              </div>
              <p className="text-[10px] text-muted-foreground text-center">Hint: admin123 (Admin) | user123 (Staff)</p>
            </div>
            <Button type="submit" className="w-full h-14 text-lg font-bold rounded-xl shadow-lg shadow-primary/20">
              Sign In
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
