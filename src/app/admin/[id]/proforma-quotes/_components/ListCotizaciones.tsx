"use client";

import { Button } from "@/components/ui/button";
import { CirclePlus, Download, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";


export default function ListCotizaciones({ companyId, establishmentId }: { companyId: string, establishmentId?: string }) {
    const [refreshKey, setRefreshKey] = useState(0)
    const router = useRouter()
    const [searchTerm, setSearchTerm] = useState("")

    return (
        <>
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 mb-2">Cotizaciones</h1>
                </div>
                <div className="flex space-x-3">
                    <Button variant="outline" className="flex items-center space-x-2 h-12 px-6">
                        <Download className="w-4 h-4" />
                        <span>Exportar</span>
                    </Button>
                    <Button
                        className="flex items-center gap-2 bg-black text-white font-bold rounded-lg h-12 px-6 text-base transition-colors"
                    >
                        <CirclePlus className="h-16 w-16"/>
                        Crear cotización
                    </Button>
                </div>
            </div>
            <div className="max-w-full mx-auto p-6 bg-white min-h-screen rounded-xl">
                <div className="flex justify-end items-center mb-6">
                    <div className="relative w-72">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
                        <input
                        type="text"
                        placeholder="Buscar cotización"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full h-10 pl-10 pr-10 py-2 rounded-lg bg-gray-100 text-gray-700 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-black border-0"
                        />
                        {searchTerm && (
                        <button
                            type="button"
                            onClick={() => setSearchTerm('')}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-700 hover:text-gray-900 focus:outline-none"
                            tabIndex={-1}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </button>
                        )}
                    </div>
                    </div>

            </div>
        </>
    )
} 