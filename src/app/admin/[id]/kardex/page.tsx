"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { WarehouseModule } from "@/components/inventory/warehouse-module"
import { TransfersModule } from "@/components/inventory/tranfers-module"
import { GuidesModule } from "@/components/inventory/guides-module"

export default function InventoryPage() {
  const [activeTab, setActiveTab] = useState("warehouses")

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto max-w-full">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Inventario</h1>
          <p className="mt-2 text-muted-foreground">Gestiona almacenes, guías y transferencias de productos</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 lg:w-auto">
            <TabsTrigger value="warehouses">Almacenes</TabsTrigger>
            <TabsTrigger value="guides">Guías</TabsTrigger>
            <TabsTrigger value="transfers">Transferencias</TabsTrigger>
          </TabsList>

          <TabsContent value="warehouses" className="mt-6">
            <WarehouseModule />
          </TabsContent>

          <TabsContent value="guides" className="mt-6">
            <GuidesModule />
          </TabsContent>

          <TabsContent value="transfers" className="mt-6">
            <TransfersModule />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
