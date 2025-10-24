import { Card, CardContent } from "@/components/ui/card"

interface PackageInfoSectionProps {
  name: string
  eventType: string
  description: string
  costPerPerson: number
  numberOfPeople: number
  totalPackage: number
}

export function PackageInfoSection({
  name,
  eventType,
  description,
  costPerPerson,
  numberOfPeople,
  totalPackage,
}: PackageInfoSectionProps) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Nombre del paquete</p>
              <p className="mt-1 text-sm font-medium text-foreground">{name}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Descripción</p>
              <p className="mt-1 text-sm text-foreground">{description}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Tipo de evento</p>
              <p className="mt-1 text-sm font-medium text-foreground">{eventType}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Costo por persona</p>
              <p className="mt-1 text-sm font-medium text-foreground">S/ {costPerPerson.toFixed(2)}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Cantidad de personas</p>
              <p className="mt-1 text-sm font-medium text-foreground">{numberOfPeople}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Total del paquete</p>
              <p className="mt-1 text-lg font-semibold text-foreground">S/ {totalPackage.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
