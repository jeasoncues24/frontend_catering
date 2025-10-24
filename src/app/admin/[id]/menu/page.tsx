"use client"

import { useEffect, useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MenuTypesModule } from "@/components/menu/menu-types-module"
import { MenuStructureModule } from "@/components/menu/menu-structure-module"
import { useParams, useSearchParams } from "next/navigation"
import { useBranchStore } from "@/store/branchStore"
import cookies from "js-cookie"
import MenuComponentsModule from "@/components/menu/menu-components-module"

export default function MenuBuilderPage() {
  const params = useParams();
  const companyId = params.id as string;
  const searchParams = useSearchParams();
  const branchIdFormUrl = searchParams?.get('branch');
  const [establishmentId, setEstablishmentId] = useState<string | undefined>(undefined);
  const { selectedBranch } = useBranchStore();
  
  const [activeTab, setActiveTab] = useState("types")

  useEffect(() => {

    const user = cookies.get('user');
    if ( user ) {
        if ( selectedBranch ) {
            setEstablishmentId(selectedBranch)
        }
    }

  }, [selectedBranch]);

  return (
    <main className="min-h-screen bg-background p-6">
      <div className="mx-auto max-w-full">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Arma tu Menú</h1>
          <p className="mt-2 text-muted-foreground">
            Gestiona tipos de menú, estructura y componentes de forma intuitiva
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="types">Tipos de Menú</TabsTrigger>
            <TabsTrigger value="structure">Estructura</TabsTrigger>
            <TabsTrigger value="components">Componentes</TabsTrigger>
          </TabsList>

          <TabsContent value="types" className="space-y-6">
            <MenuTypesModule establishmentId={establishmentId!} />
          </TabsContent>

          <TabsContent value="structure" className="space-y-6">
            <MenuStructureModule establishmentId={establishmentId!}/>
          </TabsContent>

          <TabsContent value="components" className="space-y-6">
            <MenuComponentsModule establishmentId={establishmentId!} />
          </TabsContent>
        </Tabs>
      </div>
    </main>
  )
}
