"use client"

import { useState, Suspense } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Download, Search, Filter, Calendar, Loader2, Menu } from "lucide-react"
import useSWR from "swr"
import { useSidebar } from "@/components/ui/sidebar"

const fetcher = (url: string) => fetch(url).then((res) => res.json())
const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbwzRi_dC6yNcbANrHo5TWF05UE7jNBUT-RqqlQS-CIiWecYCaPdd_Z51Xt6fthVDQm2/exec"

function ReportContent() {
  const [searchTerm, setSearchTerm] = useState("")
  const { data: rawData, isLoading } = useSWR(SCRIPT_URL, fetcher)
  const { state, toggleSidebar } = useSidebar()

  const filteredData =
    rawData
      ?.filter(
        (item: any) =>
          item.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.rawMaterial.toLowerCase().includes(searchTerm.toLowerCase()),
      )
      .reverse() || []

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 space-y-8 bg-background min-h-screen">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4">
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
              <div className="w-2.5 h-2.5 rounded-full bg-primary shadow-[0_0_8px_rgba(var(--primary),0.6)]" />
              <span className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">Historical Audit</span>
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground leading-none">Archive</h1>
          <p className="text-muted-foreground font-medium text-sm md:text-base">
            Full historical audit logs and production metrics
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            className="rounded-2xl h-14 md:h-16 px-8 font-black text-[10px] uppercase tracking-widest bg-card border border-border/20 shadow-xl"
          >
            <Calendar className="w-4 h-4 mr-2 text-primary" />
            History
          </Button>
          <Button className="rounded-2xl h-14 md:h-16 px-8 font-black text-[10px] uppercase tracking-widest shadow-2xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </header>

      <Card className="border-border/50 bg-card shadow-2xl shadow-slate-200/50 overflow-hidden rounded-[2rem]">
        <CardHeader className="border-b border-border/40 p-8 bg-slate-50/50">
          <div className="flex flex-col md:flex-row gap-4 justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search registry..."
                className="pl-12 h-14 bg-muted/20 border-border/20 rounded-2xl text-base font-bold placeholder:text-muted-foreground/50"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="rounded-2xl h-14 w-14 hover:bg-primary/10 hover:text-primary transition-colors border border-transparent hover:border-primary/20"
              >
                <Filter className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/10">
                <TableRow className="hover:bg-transparent border-b border-border/20">
                  <TableHead className="py-6 px-8 text-[10px] font-black uppercase tracking-widest text-primary">
                    Timestamp
                  </TableHead>
                  <TableHead className="py-6 px-8 text-[10px] font-black uppercase tracking-widest text-primary">
                    Asset / Product
                  </TableHead>
                  <TableHead className="py-6 px-8 text-[10px] font-black uppercase tracking-widest text-primary">
                    Batch Material
                  </TableHead>
                  <TableHead className="py-6 px-8 text-[10px] font-black uppercase tracking-widest text-primary text-right">
                    Yield (T)
                  </TableHead>
                  <TableHead className="py-6 px-8 text-[10px] font-black uppercase tracking-widest text-primary text-right">
                    Load (kWh)
                  </TableHead>
                  <TableHead className="py-6 px-8 text-[10px] font-black uppercase tracking-widest text-primary text-right">
                    Fuel (L)
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredData.map((row: any, i: number) => (
                  <TableRow
                    key={i}
                    className="border-border/10 hover:bg-primary/[0.02] transition-colors group cursor-default"
                  >
                    <TableCell className="px-8 py-6 font-bold text-muted-foreground text-sm">
                      {new Date(row.date).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="px-8 py-6 font-black text-base tracking-tight">{row.productName}</TableCell>
                    <TableCell className="px-8 py-6">
                      <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black rounded-full uppercase tracking-widest border border-primary/20">
                        {row.rawMaterial}
                      </span>
                    </TableCell>
                    <TableCell className="px-8 py-6 text-right font-black text-lg text-primary">
                      {row.totalProduction}
                    </TableCell>
                    <TableCell className="px-8 py-6 text-right font-bold text-muted-foreground">
                      {row.totalPowerConsumption}
                    </TableCell>
                    <TableCell className="px-8 py-6 text-right font-bold text-muted-foreground">
                      {row.totalOilConsumption}
                    </TableCell>
                  </TableRow>
                ))}
                {filteredData.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="h-60 text-center text-muted-foreground font-bold italic">
                      No records found in the industrial archives.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function ReportsPage() {
  return (
    <Suspense fallback={null}>
      <ReportContent />
    </Suspense>
  )
}
