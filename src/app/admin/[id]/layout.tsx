'use client'

import { AppSidebar } from "@/components/app-sidebar"
import HeaderComponent from "@/components/header"
import { Loading } from "@/components/loading"
import { CustomToaster } from "@/components/ui/custom-toast"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { usePathname, useParams } from 'next/navigation'
import { useEffect, useState } from "react"

export default function AppAgendaPro({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const params = useParams();
  const companyId = params.id as string;
  const isBranchManagementRoute = pathname.includes('/branch-management');

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!companyId) return;
    setLoading(true);
  }, [companyId]);

  if ( !loading ) {
    return <Loading description="..." />
  }

  return (
    <>
      <SidebarProvider defaultOpen={false}>
        {!isBranchManagementRoute && <AppSidebar className="fixed" />}
        <SidebarInset>
          <CustomToaster />
          { !isBranchManagementRoute && <HeaderComponent /> }
          {children}
        </SidebarInset>
      </SidebarProvider>
    </>
  )
}
