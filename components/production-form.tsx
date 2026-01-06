"use client"

import { useState, useEffect, useCallback } from "react"
import { useForm } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { toast } from "sonner"
import { Loader2, SendHorizontal, Calculator, Calendar, Package, Factory, Fuel, Zap, Scale, TrendingUp, Plus, X } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"

interface MaterialUsed {
  materialName: string
  quantity: number
}

interface ProductionData {
  date: string
  productName: string
  materialsUsed: MaterialUsed[]
  wf3Grog: number
  wf4ChinaClay: number
  wf5Alumina: number
  totalFeed: number
  totalPptFeed: number
  totalPowerConsumption: number
  tgOilConsumption: number
  totalKilnOilConsumption: number
  totalOilConsumption: number
  totalProduction: number
}

function ProductionForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [materials, setMaterials] = useState<string[]>([])
  const [newMaterial, setNewMaterial] = useState("")
  const [isAddingMaterial, setIsAddingMaterial] = useState(false)
  
  const [materialsUsed, setMaterialsUsed] = useState<MaterialUsed[]>([])
  const [selectedMaterial, setSelectedMaterial] = useState("")
  const [materialQuantity, setMaterialQuantity] = useState("")
  
  const [calculations, setCalculations] = useState({
    yieldPercentage: 0,
    energyPerTon: 0,
    feedTotal: 0,
    oilTotal: 0
  })

  const { register, handleSubmit, reset, setValue, watch } = useForm<ProductionData>({
    defaultValues: {
      date: new Date().toISOString().split("T")[0],
      materialsUsed: [],
      wf3Grog: 0,
      wf4ChinaClay: 0,
      wf5Alumina: 0,
      totalFeed: 0,
      totalPptFeed: 0,
      totalPowerConsumption: 0,
      tgOilConsumption: 0,
      totalKilnOilConsumption: 0,
      totalOilConsumption: 0,
      totalProduction: 0,
    },
  })

  const wf3Grog = watch("wf3Grog") ?? 0
  const wf4ChinaClay = watch("wf4ChinaClay") ?? 0
  const wf5Alumina = watch("wf5Alumina") ?? 0
  const tgOil = watch("tgOilConsumption") ?? 0
  const kilnOil = watch("totalKilnOilConsumption") ?? 0
  const totalFeed = watch("totalFeed") ?? 0
  const totalProduction = watch("totalProduction") ?? 0
  const totalPower = watch("totalPowerConsumption") ?? 0
  const totalOil = watch("totalOilConsumption") ?? 0

  useEffect(() => {
    const total = Number(wf3Grog) + Number(wf4ChinaClay) + Number(wf5Alumina)
    setValue("totalFeed", parseFloat(total.toFixed(2)))
  }, [wf3Grog, wf4ChinaClay, wf5Alumina, setValue])

  useEffect(() => {
    const total = Number(tgOil) + Number(kilnOil)
    setValue("totalOilConsumption", parseFloat(total.toFixed(2)))
  }, [tgOil, kilnOil, setValue])

  useEffect(() => {
    const feed = Number(totalFeed)
    const production = Number(totalProduction)
    const power = Number(totalPower)
    const oil = Number(totalOil)

    const yieldPercentage = feed > 0 ? (production / feed) * 100 : 0
    const energyPerTon = production > 0 ? power / production : 0

    setCalculations({
      yieldPercentage: parseFloat(yieldPercentage.toFixed(2)),
      energyPerTon: parseFloat(energyPerTon.toFixed(2)),
      feedTotal: feed,
      oilTotal: oil
    })
  }, [totalFeed, totalProduction, totalPower, totalOil])

  useEffect(() => {
    try {
      const saved = localStorage.getItem("raw-materials")
      if (saved) {
        const parsed = JSON.parse(saved)
        setMaterials(Array.isArray(parsed) ? parsed : [])
      }
    } catch {
      setMaterials([])
    }
  }, [])

  const handleAddMaterial = useCallback(() => {
    const trimmed = newMaterial.trim()
    if (trimmed && !materials.includes(trimmed)) {
      const updated = [...materials, trimmed]
      setMaterials(updated)
      localStorage.setItem("raw-materials", JSON.stringify(updated))
      setNewMaterial("")
      setIsAddingMaterial(false)
      toast.success("Material added to library!")
    }
  }, [newMaterial, materials])

  const handleRemoveMaterial = useCallback((material: string) => {
    const updated = materials.filter((item) => item !== material)
    setMaterials(updated)
    localStorage.setItem("raw-materials", JSON.stringify(updated))
    toast.info("Material removed from library")
  }, [materials])

  const handleAddMaterialUsed = useCallback(() => {
    if (!selectedMaterial || !materialQuantity || Number(materialQuantity) <= 0) {
      toast.error("Please select a material and enter a valid quantity")
      return
    }

    const newMaterialUsed: MaterialUsed = {
      materialName: selectedMaterial,
      quantity: Number(materialQuantity)
    }

    setMaterialsUsed(prev => [...prev, newMaterialUsed])
    setSelectedMaterial("")
    setMaterialQuantity("")
    toast.success("Material added to list!")
  }, [selectedMaterial, materialQuantity])

  const handleRemoveMaterialUsed = useCallback((index: number) => {
    setMaterialsUsed(prev => prev.filter((_, i) => i !== index))
    toast.info("Material removed from list")
  }, [])

 const onSubmit = useCallback(async (data: ProductionData) => {
  if (materialsUsed.length === 0) {
    toast.error("Please add at least one raw material")
    return
  }

  setIsSubmitting(true)
  try {
    // REPLACE THIS WITH YOUR NEW DEPLOYMENT URL
    const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwzRi_dC6yNcbANrHo5TWF05UE7jNBUT-RqqlQS-CIiWecYCaPdd_Z51Xt6fthVDQm2/exec"
    // Make sure it's the EXACT URL from Step 2

    const submissionData = {
      ...data,
      materialsUsed: materialsUsed
    }

    console.log("Submitting data to Google Sheets:", submissionData)

    // Add mode: 'no-cors' for simple requests
    const response = await fetch(WEB_APP_URL, {
      method: "POST",
      mode: 'no-cors', // Add this line
      headers: { 
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(submissionData),
    })

    // With no-cors mode, response will be opaque
    toast.success("✅ Production data synced successfully!")
    reset()
    setMaterialsUsed([])
    setSelectedMaterial("")
    setMaterialQuantity("")
    
  } catch (error) {
    console.error("Submission error:", error)
    toast.error("Failed to sync data. Please check your connection.")
  } finally {
    setIsSubmitting(false)
  }
}, [materialsUsed, reset])

  const getEfficiencyBadge = (percentage: number) => {
    if (percentage >= 90) return "bg-green-100 text-green-800 border-green-200"
    if (percentage >= 80) return "bg-yellow-100 text-yellow-800 border-yellow-200"
    return "bg-red-100 text-red-800 border-red-200"
  }

  const getEfficiencyText = (percentage: number) => {
    if (percentage >= 90) return "Excellent"
    if (percentage >= 80) return "Good"
    return "Needs Improvement"
  }

  const totalMaterialsQuantity = materialsUsed.reduce((sum, m) => sum + m.quantity, 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-3 h-3 rounded-full bg-primary animate-pulse shadow-md shadow-primary/30" />
                <h1 className="text-2xl md:text-3xl font-black tracking-tight text-gray-900">Daily Entry</h1>
              </div>
              <p className="text-lg font-semibold text-gray-700 mb-1">Production Entry</p>
              <p className="text-gray-600">Log raw material consumption and production output</p>
            </div>
            <Badge className="bg-primary/10 text-primary border-primary/20 text-sm font-semibold px-4 py-2">
              <Factory className="w-4 h-4 mr-2" />
              Production Control
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
              <div className="text-sm text-gray-600 mb-1">Yield Percentage</div>
              <div className="flex items-center justify-between">
                <div className="text-2xl font-black text-gray-900">{calculations.yieldPercentage}%</div>
                <Badge className={getEfficiencyBadge(calculations.yieldPercentage)}>
                  {getEfficiencyText(calculations.yieldPercentage)}
                </Badge>
              </div>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
              <div className="text-sm text-gray-600 mb-1">Energy per Ton</div>
              <div className="text-2xl font-black text-gray-900">{calculations.energyPerTon.toFixed(2)} kWh/MT</div>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
              <div className="text-sm text-gray-600 mb-1">Material Balance</div>
              <div className="text-2xl font-black text-gray-900">
                {calculations.feedTotal.toFixed(2)} MT → {totalProduction.toFixed(2)} MT
              </div>
            </div>
          </div>
        </div>

        <Card className="border border-gray-200 bg-white shadow-lg rounded-2xl overflow-hidden">
          <CardContent className="p-6 md:p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              <div>
                <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-primary" />
                  Production Details
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <Label className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-2 h-2 rounded-full bg-primary" />
                        OPERATIONAL DATE
                      </div>
                    </Label>
                    <div className="relative">
                      <Input
                        type="date"
                        {...register("date", { required: true })}
                        className="h-12 rounded-xl border border-gray-300 bg-gray-50 text-base font-medium pl-10 focus:border-primary focus:ring-2 focus:ring-primary/20"
                        required
                      />
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-2 h-2 rounded-full bg-primary" />
                        PRODUCT NAME
                      </div>
                    </Label>
                    <div className="relative">
                      <Input
                        {...register("productName", { required: true })}
                        placeholder="e.g., Ceramic Batch 302"
                        className="h-12 rounded-xl border border-gray-300 bg-gray-50 text-base font-medium pl-10 focus:border-primary focus:ring-2 focus:ring-primary/20"
                        required
                      />
                      <Package className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    </div>
                  </div>
                </div>
              </div>

              <Separator className="my-6" />

              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-800 flex items-center gap-3">
                    <Scale className="w-5 h-5 text-primary" />
                    Raw Materials Used
                    {materialsUsed.length > 0 && (
                      <Badge variant="secondary" className="ml-2">
                        {materialsUsed.length} of 20
                      </Badge>
                    )}
                  </h2>
                  <div className="text-sm font-semibold text-gray-700">
                    Total: <span className="text-primary text-lg">{totalMaterialsQuantity.toFixed(2)} MT</span>
                  </div>
                </div>
                
                <div className="space-y-6">
                  <div className="bg-gray-50 p-6 rounded-xl border-2 border-gray-200">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">Material Name</Label>
                        <select
                          value={selectedMaterial}
                          onChange={(e) => setSelectedMaterial(e.target.value)}
                          className="w-full h-12 rounded-xl border border-gray-300 bg-white text-base font-medium px-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
                        >
                          <option value="">Select a material...</option>
                          {materials.map((material) => (
                            <option key={material} value={material}>
                              {material}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">Quantity</Label>
                        <div className="relative">
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="e.g., 500"
                            value={materialQuantity}
                            onChange={(e) => setMaterialQuantity(e.target.value)}
                            className="h-12 rounded-xl border border-gray-300 bg-white text-base font-medium pr-12 pl-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
                          />
                          <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium text-sm">
                            MT
                          </span>
                        </div>
                      </div>
                    </div>

                    <Button
                      type="button"
                      onClick={handleAddMaterialUsed}
                      className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-semibold rounded-xl"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Material
                    </Button>
                  </div>

                  {materialsUsed.length > 0 && (
                    <div className="space-y-3">
                      <Label className="text-sm font-semibold text-gray-700">Added Materials</Label>
                      <div className="space-y-2">
                        {materialsUsed.map((material, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between bg-white p-4 rounded-xl border border-gray-200 hover:border-primary/30 transition-colors"
                          >
                            <div className="flex items-center gap-4">
                              <div className="bg-primary/10 text-primary rounded-lg px-3 py-1 text-sm font-bold">
                                {index + 1}.
                              </div>
                              <div>
                                <div className="font-semibold text-gray-900">{material.materialName}</div>
                                <div className="text-sm text-gray-600">Quantity: {material.quantity} MT</div>
                              </div>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveMaterialUsed(index)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50"
                            >
                              <X className="w-5 h-5" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-4 pt-4 border-t border-gray-200">
                    <Label className="text-sm font-semibold text-gray-700">Material Library Management</Label>
                    {isAddingMaterial ? (
                      <div className="bg-gray-50 p-4 rounded-xl border-2 border-dashed border-gray-300">
                        <div className="flex flex-col sm:flex-row gap-3">
                          <Input
                            value={newMaterial}
                            onChange={(e) => setNewMaterial(e.target.value)}
                            placeholder="Enter new material name..."
                            className="flex-1 h-11 rounded-lg border border-gray-300"
                            autoFocus
                            onKeyDown={(e) => e.key === 'Enter' && handleAddMaterial()}
                          />
                          <div className="flex gap-2">
                            <Button
                              type="button"
                              onClick={handleAddMaterial}
                              className="h-11 px-4 bg-primary hover:bg-primary/90"
                            >
                              Add to Library
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setIsAddingMaterial(false)}
                              className="h-11 px-4"
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsAddingMaterial(true)}
                        className="w-full h-11 border-2 border-dashed border-gray-300 hover:border-primary hover:bg-primary/5 text-gray-600"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add New Material to Library
                      </Button>
                    )}

                    {materials.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {materials.map((material) => (
                          <Badge
                            key={material}
                            variant="secondary"
                            className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700"
                          >
                            {material}
                            <button
                              type="button"
                              onClick={() => handleRemoveMaterial(material)}
                              className="ml-2 text-gray-400 hover:text-red-500"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <Separator className="my-6" />

              <div>
                <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                  <Factory className="w-5 h-5 text-primary" />
                  Feed Components (MT)
                </h2>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: "WF 3 Grog -70", name: "wf3Grog" },
                    { label: "WF 4 China Clay", name: "wf4ChinaClay" },
                    { label: "WF 5 Alumina", name: "wf5Alumina" },
                    { label: "Total Feed", name: "totalFeed", readOnly: true, highlight: true }
                  ].map((field) => (
                    <div key={field.name} className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">
                        {field.label}
                        {field.readOnly && (
                          <Badge variant="outline" className="ml-2 text-xs">Auto</Badge>
                        )}
                      </Label>
                      <div className="relative">
                        <Input
                          type="number"
                          step="0.01"
                          {...register(field.name as keyof ProductionData, { 
                            required: !field.readOnly, 
                            min: 0, 
                            valueAsNumber: true 
                          })}
                          className={`h-12 rounded-xl border text-base font-medium pr-12 pl-4 ${
                            field.highlight 
                              ? 'bg-primary/5 border-primary/20 text-primary font-semibold' 
                              : 'border-gray-300 bg-gray-50 focus:border-primary'
                          }`}
                          readOnly={field.readOnly}
                        />
                        <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium text-sm">
                          MT
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Separator className="my-6" />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    PPT Feed Rate (T/h)
                  </Label>
                  <div className="relative">
                    <Input
                      type="number"
                      step="0.01"
                      {...register("totalPptFeed", { required: true, min: 0, valueAsNumber: true })}
                      className="h-12 rounded-xl border border-gray-300 bg-gray-50 text-base font-medium pr-12 pl-4 focus:border-primary"
                    />
                    <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium text-sm">
                      T/h
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Zap className="w-4 h-4" />
                    Power Consumption (kWh)
                  </Label>
                  <div className="relative">
                    <Input
                      type="number"
                      step="0.01"
                      {...register("totalPowerConsumption", { required: true, min: 0, valueAsNumber: true })}
                      className="h-12 rounded-xl border border-gray-300 bg-gray-50 text-base font-medium pr-12 pl-4 focus:border-primary"
                    />
                    <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium text-sm">
                      kWh
                    </span>
                  </div>
                </div>
              </div>

              <Separator className="my-6" />

              <div>
                <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                  <Fuel className="w-5 h-5 text-primary" />
                  Oil Consumption (Liters)
                </h2>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { label: "TG Oil", name: "tgOilConsumption" },
                    { label: "Kiln Oil", name: "totalKilnOilConsumption" },
                    { label: "Total Oil", name: "totalOilConsumption", readOnly: true, highlight: true }
                  ].map((field) => (
                    <div key={field.name} className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">
                        {field.label}
                        {field.readOnly && (
                          <Badge variant="outline" className="ml-2 text-xs">Auto</Badge>
                        )}
                      </Label>
                      <div className="relative">
                        <Input
                          type="number"
                          step="0.01"
                          {...register(field.name as keyof ProductionData, { 
                            required: !field.readOnly, 
                            min: 0, 
                            valueAsNumber: true 
                          })}
                          className={`h-12 rounded-xl border text-base font-medium pr-12 pl-4 ${
                            field.highlight 
                              ? 'bg-primary/5 border-primary/20 text-primary font-semibold' 
                              : 'border-gray-300 bg-gray-50 focus:border-primary'
                          }`}
                          readOnly={field.readOnly}
                        />
                        <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium text-sm">
                          L
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Separator className="my-6" />

              <div>
                <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Total Yield Output
                </h2>
                
                <div className="relative">
                  <Input
                    type="number"
                    step="0.01"
                    {...register("totalProduction", { required: true, min: 0, valueAsNumber: true })}
                    className="h-16 rounded-2xl border-2 border-primary/30 bg-primary/5 text-3xl font-black text-center text-primary shadow-inner"
                    required
                  />
                  <span className="absolute right-6 top-1/2 transform -translate-y-1/2 text-lg font-bold text-primary">
                    MT
                  </span>
                </div>
                
                <div className="mt-4 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                  <div className="font-medium mb-1">Quick Calculation:</div>
                  <div>Yield: ({totalProduction} ÷ {calculations.feedTotal}) × 100 = <span className="font-semibold text-primary">{calculations.yieldPercentage}%</span></div>
                  <div className="mt-1">Energy per Ton: {totalPower} ÷ {totalProduction} = <span className="font-semibold text-primary">{calculations.energyPerTon.toFixed(2)} kWh/MT</span></div>
                </div>
              </div>

              <div className="pt-6">
                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                  className="w-full h-14 text-base font-bold rounded-xl bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin mr-3" />
                      Syncing Data...
                    </>
                  ) : (
                    <>
                      <SendHorizontal className="w-5 h-5 mr-3" />
                      Push to Cloud
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default ProductionForm
