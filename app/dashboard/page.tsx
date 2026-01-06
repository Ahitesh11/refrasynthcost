"use client"

import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Zap, Droplets, Package, Loader2, Menu } from "lucide-react"
import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, CartesianGrid } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import useSWR from "swr"
import { useSidebar } from "@/components/ui/sidebar"

const fetcher = (url: string) => fetch(url).then((res) => res.json())
const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbwzRi_dC6yNcbANrHo5TWF05UE7jNBUT-RqqlQS-CIiWecYCaPdd_Z51Xt6fthVDQm2/exec"

export default function DashboardPage() {
  const { data: rawData, error, isLoading } = useSWR(SCRIPT_URL, fetcher, { refreshInterval: 30000 })
  const { state, toggleSidebar } = useSidebar()

  const processedData =
    rawData?.slice(-7).map((item: any) => ({
      name: new Date(item.date).toLocaleDateString("en-US", { weekday: "short" }),
      prod: Number(item.totalProduction) || 0,
      power: Number(item.totalPowerConsumption) || 0,
    })) || []

  const stats = {
    totalProduction: rawData?.reduce((acc: number, curr: any) => acc + (Number(curr.totalProduction) || 0), 0) || 0,
    avgPower:
      rawData?.length > 0
        ? rawData.reduce((acc: number, curr: any) => acc + (Number(curr.totalPowerConsumption) || 0), 0) /
          rawData.length
        : 0,
    totalOil: rawData?.reduce((acc: number, curr: any) => acc + (Number(curr.totalOilConsumption) || 0), 0) || 0,
  }

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
          <p className="text-sm font-black uppercase tracking-widest text-muted-foreground">
            Initializing Telemetry...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 space-y-8 bg-background/50 min-h-screen">
      <header className="flex flex-col gap-4">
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
            <span className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">Operational Telemetry</span>
          </div>
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground leading-none">Dashboard</h1>
        <p className="text-muted-foreground font-medium text-sm md:text-base">
          Real-time insights and plant production metrics
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <StatsCard
          title="Yield Log"
          value={stats.totalProduction.toLocaleString()}
          unit="Tons"
          icon={Package}
          trend="+8.2%"
        />
        <StatsCard title="Avg. Load" value={stats.avgPower.toFixed(1)} unit="kWh" icon={Zap} trend="-2.4%" />
        <StatsCard
          title="Fuel Burn"
          value={stats.totalOil.toLocaleString()}
          unit="Ltrs"
          icon={Droplets}
          trend="+1.5%"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2 border-border/50 bg-card shadow-xl shadow-slate-200/50 rounded-[2rem] overflow-hidden">
          <CardHeader className="p-8 pb-4">
            <CardTitle className="text-xl font-bold tracking-tight text-foreground/80">Production Throughput</CardTitle>
          </CardHeader>
          <CardContent className="h-[350px] md:h-[450px] p-4 pt-0">
            <ChartContainer
              config={{
                prod: { label: "Production", color: "hsl(var(--primary))" },
                power: { label: "Power Load", color: "hsl(var(--muted-foreground))" },
              }}
              className="h-full w-full"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={processedData} margin={{ top: 20, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="hsl(var(--border) / 0.5)" />
                  <XAxis
                    dataKey="name"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={11}
                    fontWeight={800}
                    tickLine={false}
                    axisLine={false}
                    dy={10}
                  />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={11}
                    fontWeight={800}
                    tickLine={false}
                    axisLine={false}
                  />
                  <ChartTooltip
                    cursor={{ fill: "hsl(var(--primary) / 0.02)" }}
                    content={<ChartTooltipContent hideLabel />}
                  />
                  <Bar
                    dataKey="prod"
                    fill="hsl(var(--primary))"
                    radius={[6, 6, 0, 0]}
                    barSize={window.innerWidth < 768 ? 16 : 32}
                  />
                  <Bar
                    dataKey="power"
                    fill="hsl(var(--muted-foreground) / 0.3)"
                    radius={[6, 6, 0, 0]}
                    barSize={window.innerWidth < 768 ? 16 : 32}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border-border/20 bg-card/40 backdrop-blur-xl shadow-2xl rounded-[2.5rem] p-4">
          <CardHeader>
            <CardTitle className="text-2xl font-black tracking-tight uppercase">Fixed Overheads</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <CostItem label="Human Capital" value="216,000" />
            <CostItem label="Finance & EMIs" value="163,500" />
            <CostItem label="Asset Lifecycle" value="1,000" />
            <div className="pt-8 border-t border-border/20">
              <div className="p-6 bg-primary/10 rounded-3xl border border-primary/20 space-y-1">
                <span className="text-[10px] font-black text-primary uppercase tracking-[0.4em]">Monthly Burn</span>
                <div className="flex justify-between items-baseline">
                  <span className="text-3xl font-black text-foreground tracking-tighter">₹380,500</span>
                  <span className="text-xs font-bold text-primary">Fixed</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function StatsCard({ title, value, unit, icon: Icon, trend }: any) {
  const isPositive = trend.startsWith("+")
  return (
    <Card className="bg-card/40 backdrop-blur-xl border-border/20 shadow-xl rounded-[2.5rem] group hover:scale-[1.02] transition-transform duration-500">
      <CardContent className="p-8">
        <div className="flex justify-between items-start mb-6">
          <div className="p-3 bg-primary/10 rounded-2xl text-primary border border-primary/20 group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-500">
            <Icon className="w-6 h-6" />
          </div>
          <div
            className={cn(
              "text-[10px] font-black px-3 py-1 rounded-full border uppercase tracking-widest",
              isPositive
                ? "bg-primary/5 text-primary border-primary/20"
                : "bg-destructive/5 text-destructive border-destructive/20",
            )}
          >
            {trend}
          </div>
        </div>
        <div className="space-y-1">
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">{title}</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-4xl font-black tracking-tighter">{value}</h3>
            <span className="text-xs text-muted-foreground font-black uppercase tracking-widest">{unit}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function CostItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center group">
      <span className="text-sm font-bold text-muted-foreground uppercase tracking-widest text-[10px] group-hover:text-foreground transition-colors">
        {label}
      </span>
      <span className="font-black text-lg tracking-tight">₹{value}</span>
    </div>
  )
}
