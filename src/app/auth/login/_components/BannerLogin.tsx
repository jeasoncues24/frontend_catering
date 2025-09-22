import { Button } from "@/components/ui/button"
import { BarChart3, Users, TrendingUp, Calendar, FileText, Settings } from "lucide-react"

export default function BannerLogin() {
    return (
        <div className="relative w-full max-w-4xl">
            {/* Main Dashboard Window */}
            <div className="bg-white rounded-lg shadow-2xl overflow-hidden transform rotate-3 hover:rotate-0 transition-transform duration-500">
                {/* Dashboard Header */}
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-black">Dashboard</h2>
                        <div className="flex items-center space-x-4">
                            <div className="text-sm text-gray-600">Último acceso: Hoy</div>
                            <div className="w-8 h-8 bg-black rounded-full"></div>
                        </div>
                    </div>
                </div>

                {/* Dashboard Content */}
                <div className="p-6 space-y-6">
                    {/* Stats Cards */}
                    <div className="grid grid-cols-4 gap-4">
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <div className="flex items-center space-x-2">
                                <BarChart3 className="w-5 h-5 text-black" />
                                <div className="text-sm font-medium text-black">Ventas</div>
                            </div>
                            <div className="text-2xl font-bold text-black mt-2">$12,450</div>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <div className="flex items-center space-x-2">
                                <Users className="w-5 h-5 text-black" />
                                <div className="text-sm font-medium text-black">Usuarios</div>
                            </div>
                            <div className="text-2xl font-bold text-black mt-2">1,234</div>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <div className="flex items-center space-x-2">
                                <TrendingUp className="w-5 h-5 text-black" />
                                <div className="text-sm font-medium text-black">Crecimiento</div>
                            </div>
                            <div className="text-2xl font-bold text-black mt-2">+23%</div>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <div className="flex items-center space-x-2">
                                <Calendar className="w-5 h-5 text-black" />
                                <div className="text-sm font-medium text-black">Eventos</div>
                            </div>
                            <div className="text-2xl font-bold text-black mt-2">8</div>
                        </div>
                    </div>

                    {/* Data Table Preview */}
                    <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold text-black">Actividad Reciente</h3>
                            <Button variant="outline" size="sm" className="text-black border-black bg-transparent">
                                Ver todo
                            </Button>
                        </div>
                        <div className="space-y-2">
                            {[1, 2, 3, 4].map((i) => (
                                <div
                                    key={i}
                                    className="flex items-center justify-between py-2 border-b border-gray-200 last:border-b-0"
                                >
                                    <div className="flex items-center space-x-3">
                                        <div className="w-8 h-8 bg-black rounded-full"></div>
                                        <div>
                                            <div className="text-sm font-medium text-black">Usuario {i}</div>
                                            <div className="text-xs text-gray-600">
                                                Hace {i} hora{i > 1 ? "s" : ""}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-sm text-black">Acción realizada</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Floating Feature Cards */}
            <div className="absolute -top-4 -left-4 bg-white rounded-lg shadow-lg p-4 transform -rotate-6">
                <div className="flex items-center space-x-2">
                    <BarChart3 className="w-5 h-5 text-black" />
                    <div className="text-sm font-medium text-black">Monitorea en tiempo real</div>
                </div>
            </div>

            <div className="absolute top-1/3 -right-8 bg-white rounded-lg shadow-lg p-4 transform rotate-6">
                <div className="flex items-center space-x-2">
                    <FileText className="w-5 h-5 text-black" />
                    <div className="text-sm font-medium text-black">Genera reportes</div>
                </div>
            </div>

            <div className="absolute -bottom-4 left-1/4 bg-white rounded-lg shadow-lg p-4 transform rotate-3">
                <div className="flex items-center space-x-2">
                    <Settings className="w-5 h-5 text-black" />
                    <div className="text-sm font-medium text-black">Personaliza tu panel</div>
                </div>
            </div>
        </div>
    )
}