"use client"

import ProductionForm from "@/components/production-form"
import { CostSummary } from "@/components/cost-summary"
import { Package2, Menu } from "lucide-react"
import { useAuth } from "@/components/auth-provider"
import { useSidebar } from "@/components/ui/sidebar"

export default function ProductionPage() {
  const { role } = useAuth()
  const { state, toggleSidebar } = useSidebar()

  if (!role) return null

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-40">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {state === "collapsed" && (
              <button
                onClick={toggleSidebar}
                className="p-2 hover:bg-accent rounded-lg text-primary transition-colors animate-in zoom-in duration-300"
              >
                <Menu className="w-6 h-6" />
              </button>
            )}
            <div className="flex items-center gap-2">
              <div className="bg-primary p-1.5 rounded-lg text-primary-foreground shadow-sm">
                <Package2 className="w-5 h-5" />
              </div>
              <h1 className="font-bold text-lg tracking-tight hidden sm:block">Refrasynth Cost Sheet</h1>
            </div>
          </div>
          <div className="flex items-center gap-4 text-[10px] font-bold text-primary/60 uppercase tracking-widest">
            <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse" />
            Live Analytics
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <section className="mb-10">
          <h2 className="text-2xl font-bold mb-2">Daily Entry</h2>
          <p className="text-muted-foreground text-sm">
            {/* Fill in the raw material and consumption details for today's shift. */}
          </p>
        </section>

        <ProductionForm />

        {/* Hidden Cost Summary - Still accessible if needed for logic but not displayed in the entry flow */}
        <div className="mt-12 opacity-50">
          <CostSummary />
        </div>
      </main>
    </div>
  )
}
