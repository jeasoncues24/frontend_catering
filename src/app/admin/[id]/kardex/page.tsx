"use client";

import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import cookies from "js-cookie";
import { useBranchStore } from "@/store/branchStore";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WarehouseModule } from "@/components/inventory/warehouse-module";
import { GuidesModule } from "@/components/inventory/guides-module";
import { TransfersModule } from "@/components/inventory/tranfers-module";

export default function InventoryPage() {
    const params = useParams();
    const companyId = params.id as string;
    const searchParams = useSearchParams();
    const branchIdFormUrl = searchParams?.get('branch');
    const [establishmentId, setEstablishmentId] = useState<string | undefined>(undefined);
    const { selectedBranch } = useBranchStore();
    const [activeTab, setActiveTab] = useState("warehouses");
    const [userId, setUserId] = useState("")

    useEffect(() => {
        const user = cookies.get('user');
        if (user) {
            const data = JSON.parse(user)
            setUserId(data.id)
            if (selectedBranch) {
                setEstablishmentId(selectedBranch);
            }
        }
    }, [selectedBranch]);

    return (
        <div className="min-h-screen bg-gray-100 text-gray-900 p-8">
            <div className="mx-auto max-w-full">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Inventario</h1>
                    <p className="mt-2 text-gray-500">
                        Gestiona almacenes, guías y transferencias de productos
                    </p>
                </div>

                {establishmentId ? (
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <TabsList className="grid w-full grid-cols-2 lg:w-auto bg-white">
                            <TabsTrigger value="warehouses">Almacenes</TabsTrigger>
                            <TabsTrigger value="guides">Guías</TabsTrigger>
                            {/* <TabsTrigger value="transfers">Transferencias</TabsTrigger> */}
                        </TabsList>

                        <TabsContent value="warehouses" className="mt-6">
                            <WarehouseModule 
                                companyId={companyId} 
                                establishmentId={establishmentId} 
                            />
                        </TabsContent>

                        <TabsContent value="guides" className="mt-6">
                            <GuidesModule 
                                companyId={companyId} 
                                establishmentId={establishmentId} 
                                userId={userId}
                            />
                        </TabsContent>
{/* 
                        <TabsContent value="transfers" className="mt-6">
                            <TransfersModule 
                                companyId={companyId} 
                                establishmentId={establishmentId} 
                            />
                        </TabsContent> */}
                    </Tabs>
                ) : (
                    <div className="flex items-center justify-center py-12">
                        <div className="text-center">
                            <p className="text-gray-600">Cargando información de la sucursal...</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}