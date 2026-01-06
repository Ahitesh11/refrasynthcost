"use client"

import * as React from "react"
import { useRouter, usePathname } from "next/navigation"

type Role = "admin" | "user" | null

interface AuthContextType {
  role: Role
  login: (password: string) => boolean
  logout: () => void
  isLoading: boolean
}

const AuthContext = React.createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = React.useState<Role>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const router = useRouter()
  const pathname = usePathname()

  React.useEffect(() => {
    // Check localStorage for session
    const savedRole = localStorage.getItem("prod-tracker-role") as Role
    if (savedRole) {
      setRole(savedRole)
    }
    setIsLoading(false)
  }, [])

  const login = (password: string) => {
    // Basic logic: 'admin123' for admin, 'user123' for user
    if (password === "admin123") {
      setRole("admin")
      localStorage.setItem("prod-tracker-role", "admin")
      return true
    } else if (password === "user123") {
      setRole("user")
      localStorage.setItem("prod-tracker-role", "user")
      return true
    }
    return false
  }

  const logout = () => {
    setRole(null)
    localStorage.removeItem("prod-tracker-role")
    router.push("/login")
  }

  // Simple route protection
  React.useEffect(() => {
    if (!isLoading && !role && pathname !== "/login") {
      router.push("/login")
    }
  }, [role, isLoading, pathname, router])

  return <AuthContext.Provider value={{ role, login, logout, isLoading }}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = React.useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
