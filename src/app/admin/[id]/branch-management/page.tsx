"use client"

import { useBranches } from "@/hooks/use-branch"
import { useBranchStore } from "@/store/branchStore"
import { LoaderCircle, Grid3X3, Store, ChevronRight, LogOut, LayoutDashboard } from "lucide-react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import Cookies from 'js-cookie';
import { Company } from "@/interfaces/company.interface"

interface Props {
  params: Promise<{
    id: string
  }>
}

export default function BranchesPage({ params }: Props) {
  const { id } = React.use(params)
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [mounted, setMounted] = useState(false)
  const [userRole, setUserRole] = useState<number>(1)
  const { branches, isLoading, error } = useBranches(id)
  const router = useRouter()
  const setBranch = useBranchStore((state) => state.setBranch) 
  const [value, setValue] = React.useState("")
  const [uri, setUri] = React.useState("")
  const [isUser, setIsUser] = useState("")
  const [isRol, setIsRol] = useState("")
  const [isEmail, setIsEmail] = useState("")
 
  const [companyData, setCompanyData] = useState<Company | null>(null)

  useEffect(() => {
    setMounted(true)
    const user = Cookies.get("user")
    let branchFromUrl = searchParams.get("branch")
    if ( user ) {
      const data = JSON.parse(user ?? "")
      const userBranch = data.company?.firstBranch || null  
      const userRole = data.role 
      if (userRole !== "admin" && userBranch) {
        setValue(userBranch.id)
        if (!branchFromUrl) {
          router.replace(`${pathname}?branch=${userBranch.id}`)
        }
      } else {
        if (branchFromUrl) {
          setValue(branchFromUrl)
        } else if (userBranch) {
          setValue(userBranch.id)
        }
      }
      setCompanyData(data.company)
      setIsUser(data.name)
      setIsRol(userRole)
      setIsEmail(data.email)
      const lastSegment = pathname.split("/").pop()
      setUri(lastSegment ? lastSegment : "")
    }
  }, [])

  console.log(companyData)

  const handleAddBranch = () => {
    router.push(`/admin/${id}/branch-management/new`)
  }

  const handleSelectBranch = (branch: { id: string }) => {
      setBranch(branch.id)
      router.push(`/admin/${id}/event-quote`)
  }

  const handleLogout = () => {
    Cookies.remove('authtoken');
    Cookies.remove('refreshToken');
    Cookies.remove('authtoken_expires');
    Cookies.remove('user');
    
    localStorage.removeItem('userInfo');
    
    window.location.href = '/auth/login';
  }

  if (!mounted || userRole === 0) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin">
          <LoaderCircle className="h-8 w-8 text-gray-500" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white" suppressHydrationWarning>
     

      <div className="container mx-auto max-w-2xl py-8 px-6">

        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-black">¡Hola,</h1>
            <h2 className="text-3xl font-bold text-black mt-1">{isUser}!</h2>
          </div>
          <Button variant="ghost" onClick={handleLogout} className="text-black hover:bg-gray-100">
            <LogOut className="h-4 w-4 mr-2" />
            Cerrar sesión
          </Button>
        </div>

        <p className="text-black font-semibold mb-8 mt-4">
          Ingresa a tu sucursal
        </p>

        <Card className="p-6 mb-6 border border-gray-200">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
              <span className="text-lg font-bold text-black">{companyData?.trade_name.charAt(0)}</span>
            </div>
            <div>
              <h3 className="font-semibold text-black">{companyData?.bussines_name}</h3>
              <p className="text-sm text-gray-500">RUC {companyData?.identification} - ({branches.length} sucursal)</p>
            </div>
          </div>
        </Card>

        <div className="space-y-2">
          {/* All branches option */}
          <Card className="p-4 hover:bg-gray-50 hover:border-black cursor-pointer transition-colors border border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <LayoutDashboard className="h-5 w-5 text-gray-600" />
                <div>
                  <h4 className="font-medium text-black">Todas las sucursales</h4>
                  <p className="text-sm text-gray-500">Visualiza los datos de todas las sucursales</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </div>
          </Card>

          {/* Individual branches */}
          {isLoading ? (
            <div className="flex justify-center py-8">
              <LoaderCircle className="h-6 w-6 animate-spin text-gray-500" />
            </div>
          ) : branches && branches.length > 0 ? (
            branches.map((branch, index) => (
              <Card
                key={index}
                className="p-4 hover:bg-gray-50 hover:border-black cursor-pointer transition-colors border border-gray-200"
                onClick={() => handleSelectBranch(branch)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Store className="h-5 w-5 text-gray-600" />
                    <div>
                      <h4 className="font-medium text-black">{branch.name || "Sucursal 1"}</h4>
                      <p className="text-sm text-gray-500">{branch.city == 1 ? "Piura" : "Piura"}</p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </div>
              </Card>
            ))
          ) : (
            <Card
              className="p-6 border-2 border-dashed border-gray-300 hover:border-black cursor-pointer transition-colors bg-gray-50 hover:bg-gray-100 "
              onClick={handleAddBranch}
            >
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm">
                  <Store className="h-8 w-8 text-gray-600" />
                </div>
                <h4 className="font-semibold text-black mb-2">No tienes sucursales registradas</h4>
                <p className="text-sm text-gray-500 mb-4 max-w-sm">
                  Crea tu primera sucursal para comenzar a gestionar tu negocio
                </p>
                <Button className="bg-black text-white hover:bg-gray-800">Crear primera sucursal</Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
