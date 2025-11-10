"use client"

import { GuideDetailsModule } from "@/components/guides/guideDetailsModule"
import { useBranchStore } from "@/store/branchStore"
import { use, useEffect, useState } from "react"
import cookies from "js-cookie"

interface PageProps {
  params: Promise<{
    companyId: string
    establishmentId: string
    guideId: string
  }>
}

export default function GuideDetailsPage({ params }: PageProps) {
    const { companyId, guideId } = use(params)

    const [establishmentId, setEstablishmentId] = useState<string | undefined>(undefined);
    const { selectedBranch } = useBranchStore();
    const [userId, setUserId] = useState('')

    useEffect(() => {
        const user = cookies.get('user');
        if (user) {
            const data = JSON.parse(user)
            setUserId(data.id)
            if (selectedBranch) {
                setEstablishmentId(selectedBranch)
            }
        }
    }, [selectedBranch]);

    return (
        <GuideDetailsModule 
            companyId={companyId}
            establishmentId={establishmentId!}
            guideId={guideId}
            userId={userId}
        />
    )
}