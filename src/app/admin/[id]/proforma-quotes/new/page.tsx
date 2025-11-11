"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { QuoteFormData, QuoteStatus } from "@/types/quote"
import { createQuote } from "@/services/quotes/quoteService"
import { toast } from "sonner"

import { BudgetStep } from "../_components/BudgetStep"
import { PackageSelectionStep } from "../_components/PackageSelectionStep"
import { MenuBuilderStep } from "../_components/MenuBuilderStep"
import { SummaryStep } from "../_components/SummaryStep"
import { useBranchStore } from "@/store/branchStore"
import cookies from "js-cookie"
import { OrganizationPackageStep } from "../_components/OrganizationPackage"
import { customToast } from "@/components/ui/custom-toast"

const STEPS = [
  { id: 1, name: "Presupuesto", description: "Define tu inversión" },
  { id: 2, name: "Paquete", description: "Selecciona el paquete" },
  { id: 3, name: "Detalles", description: "Planifica tu evento" },
  { id: 4, name: "Menú", description: "Arma tu menú" },
  { id: 5, name: "Resumen", description: "Confirma los detalles" },
]

export default function NewQuotePage() {
  const params = useParams()
  const router = useRouter()
  const companyId = params.id as string
  const [establishmentId, setEstablishmentId] = useState<string | undefined>(undefined);
  const { selectedBranch } = useBranchStore();

  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [formData, setFormData] = useState<QuoteFormData>({
    budgetPerPerson: 0,
    numberOfGuests: 100,
    eventType: "",
    customizations: {},
    menu: {},
    clientName: "",
    clientEmail: "",
    clientPhone: "",
    selectedPackageId: undefined,
    packageData: {} as any,
    notes: "",
    eventDate: "",
    eventDateType: "tentativa",
    eventTimeOfDay: "dia",
  })

  const updateFormData = (data: Partial<QuoteFormData>) => {
    setFormData((prev) => ({ ...prev, ...data }))
  }

  const handleNext = () => {
    setCurrentStep((prev) => Math.min(prev + 1, STEPS.length))
  }

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1))
  }

  const handleGoBack = () => {
    router.push(`/admin/${companyId}/proforma-quotes`)
  }

  
  useEffect(() => {

      const user = cookies.get('user');
      if ( user ) {
          if ( selectedBranch ) {
              setEstablishmentId(selectedBranch)
          }
      }

  }, [selectedBranch]);

  const handleSubmit = async () => {
   
    setIsSubmitting(true)

    try {
      const initialBudgetTotal = formData.budgetPerPerson * formData.numberOfGuests

      const finalTotal =
        formData.packageData?.calculatedTotal ?? initialBudgetTotal

      const packageBaseTotal = formData.packageData?.baseTotal ?? null


      const quoteData = {
        clientName: formData.clientName,
        clientEmail: formData.clientEmail,
        clientPhone: formData.clientPhone,
        eventType: formData.eventType,
        budgetPerPerson: formData.budgetPerPerson,
        numberOfGuests: formData.numberOfGuests,
        // totalEstimate: formData.budgetPerPerson * formData.numberOfGuests,
        // 👇 Este es el que cuenta comercialmente
        totalEstimate: finalTotal,

        // 👇 Extras útiles (opcional, pero muy buenos para informes / UX)
        initialBudgetTotal,   // 100 x 100 = 10,000 (referencia)
        packageBaseTotal, 
        packageId: formData.selectedPackageId,
        packageData: formData.packageData,
        customizations: formData.customizations,
        menu: formData.menu,
        notes: formData.notes,
        establishmentId,
        quoteNumber: `COT-${Date.now()}`,
        eventDate: formData.eventDate,
        eventDateType: formData.eventDateType,
        eventTimeOfDay: formData.eventTimeOfDay,
      }

      const response = await createQuote(quoteData)
      console.log(response)

      if ( response.status ) {
        customToast.success({ title: "Cotización creada", description: "La cotización fue creada correctamente." })
        router.push(`/admin/${companyId}/proforma-quotes`)
      }
     
    } catch (error: any) {
      customToast.error({ title: "Ocurrio un error", description: "Ocurrio un error al crear la cotizacion, vuelve a intentarlo." })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={handleGoBack}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold">Nueva Cotización</h1>
                <p className="text-sm text-muted-foreground">
                  Paso {currentStep} de {STEPS.length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
          {/* Sidebar - Step Indicator */}
          <div className="space-y-4">
            <Card className="sticky top-8">
              <CardContent className="p-4">
                <nav className="space-y-2">
                  {STEPS.map((step) => {
                    const isActive = currentStep === step.id
                    const isCompleted = currentStep > step.id

                    return (
                      <div
                        key={step.id}
                        className={`flex items-start gap-3 p-3 rounded-lg transition-colors ${
                          isActive
                            ? "bg-primary/10 border-2 border-primary"
                            : isCompleted
                            ? "bg-green-50 dark:bg-green-950/20"
                            : "bg-muted/50"
                        }`}
                      >
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold flex-shrink-0 ${
                            isActive
                              ? "bg-primary text-primary-foreground"
                              : isCompleted
                              ? "bg-green-500 text-white"
                              : "bg-muted-foreground/20 text-muted-foreground"
                          }`}
                        >
                          {isCompleted ? "✓" : step.id}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p
                            className={`font-semibold text-sm ${
                              isActive || isCompleted
                                ? "text-foreground"
                                : "text-muted-foreground"
                            }`}
                          >
                            {step.name}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {step.description}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </nav>
              </CardContent>
            </Card>
          </div>

          {/* Main Content - Step Content */}
          <div className="min-h-[600px]">
            <Card>
              <CardContent className="p-8">
                {currentStep === 1 && (
                  <BudgetStep
                    budgetPerPerson={formData.budgetPerPerson}
                    numberOfGuests={formData.numberOfGuests}
                    onUpdate={updateFormData}
                    onNext={handleNext}
                  />
                )}

                {currentStep === 2 && (
                  <PackageSelectionStep
                    establishmentId={establishmentId!}
                    eventType={formData.eventType}
                    selectedPackageId={formData.selectedPackageId}
                    budgetPerPerson={formData.budgetPerPerson}
                    numberOfGuests={formData.numberOfGuests}
                    eventDate={formData.eventDate}
                    eventDateType={formData.eventDateType}
                    eventTimeOfDay={formData.eventTimeOfDay}
                    onUpdate={updateFormData}
                    onNext={handleNext}
                    onBack={handleBack}
                  />
                )}

                {
                  currentStep === 3 && (
                    <OrganizationPackageStep
                      establishmentId={establishmentId!}
                      eventType={formData.eventType}
                      selectedPackageId={formData.selectedPackageId}
                      budgetPerPerson={formData.budgetPerPerson}
                      numberOfGuests={formData.numberOfGuests}
                      eventDate={formData.eventDate}
                      eventDateType={formData.eventDateType}
                      eventTimeOfDay={formData.eventTimeOfDay}
                      onUpdate={updateFormData}
                      onNext={handleNext}
                      onBack={handleBack}
                    />
                  )
                }

                {currentStep === 4 && (
                  <MenuBuilderStep
                    establishmentId={establishmentId!}
                    menu={formData.menu}
                    onUpdate={(menu) => updateFormData({ menu })}
                    onNext={handleNext}
                    onBack={handleBack} numberOfGuests={formData.numberOfGuests}
                  />
                )}

                {currentStep === 5 && (
                  <SummaryStep
                    formData={formData}
                    onUpdate={updateFormData}
                    onSubmit={handleSubmit}
                    onBack={handleBack}
                    isSubmitting={isSubmitting}
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
