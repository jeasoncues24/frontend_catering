"use client"

import { useEffect, useState } from "react"
import { useParams, useSearchParams } from "next/navigation"
import { PackageProformaForm } from "@/components/package-proforma-form"
import cookies from "js-cookie"
import { useProducts } from "@/hooks/use-products"
import { useBranchStore } from "@/store/branchStore"
import { useService } from "@/hooks/use-services"
import { useInformationPackage } from "@/hooks/use-package"

export default function DetailPackagePage() {
  const params = useParams()
  const idpack = params?.idpack as string | undefined
  const companyId = params?.id as string | undefined

  const searchParams = useSearchParams()
  const branchIdFromUrl = searchParams?.get("branch")

  const { selectedBranch } = useBranchStore()
  const [establishmentId, setEstablishmentId] = useState<string | undefined>()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const user = cookies.get("user")
    if (user && selectedBranch) {
      setEstablishmentId(selectedBranch)
      setMounted(true)
    }
  }, [selectedBranch])

  const refreshKey = 0

  const ready = mounted && idpack && companyId && establishmentId

  const { products, isLoading: loadingProducts } = useProducts(
    ready ? companyId : undefined,
    ready ? establishmentId : undefined,
    refreshKey
  )

  const { services, isLoading: loadingServices } = useService(
    ready ? companyId : undefined,
    ready ? establishmentId : undefined,
    refreshKey
  )

  const { informationPackage, loading: loadingInformationPackage } =
    useInformationPackage(ready ? idpack : "", refreshKey)

    console.log({informationPackage})

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Cargando parámetros...</p>
      </div>
    )
  }

  if (loadingProducts || loadingServices || loadingInformationPackage) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
          <p className="text-sm text-muted-foreground">Cargando datos...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <PackageProformaForm
          packageId={idpack}
          companyId={companyId}
          packages={informationPackage}
          establishmentId={establishmentId}
          products={products || []}
          services={services || []}
        />
      </div>
    </div>
  )
}
