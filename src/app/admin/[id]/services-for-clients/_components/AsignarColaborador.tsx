"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { useEffect, useState, useMemo } from "react"
import { X, Search } from "lucide-react"
import { getColaboradoresByService, getUsers } from "@/services/users/userService"

interface Props {
  open: boolean
  onClose: () => void
  onCreate: (data: any) => Promise<void>
  service: any
  companyId: string
  establishmentId: string
}

export default function AsignarColaborador({ open, onClose, onCreate, service, companyId, establishmentId }: Props) {
  // Estado para guardar los IDs de los colaboradores seleccionados (incluyendo los preseleccionados)
  const [selectedColaborador, setSelectedColaborador] = useState<string[]>([])
  const [assignedColaboradorIds, setAssignedColaboradorIds] = useState<string[]>([]) 
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(false)
  const [colaboradores, setColaboradores] = useState<any[]>([])
  const [submitting, setSubmitting] = useState(false)
  
  // Función para cargar TODOS los colaboradores y los colaboradores YA ASIGNADOS
  const loadData = async () => {
    if (!open || !establishmentId || !service?.id) return
    
    setLoading(true)

    try {
        // 1. Obtener TODOS los usuarios/colaboradores del establecimiento
        const [usersRes, assignedRes] = await Promise.all([
            getUsers(companyId, establishmentId),
            getColaboradoresByService(service.id) // 2. Obtener los colaboradores ya asignados
        ])

        const allUsers = usersRes.data || usersRes
        setColaboradores(allUsers)

        // Extraer solo los 'colaboradorId' de la respuesta del endpoint
        const assignedIds = assignedRes.data.map((item: any) => item.colaboradorId)
        
        setAssignedColaboradorIds(assignedIds)
        // Inicializar 'selectedColaborador' con los IDs ya asignados
        setSelectedColaborador(assignedIds) 

    } catch (error) {
        console.error("Error cargando datos:", error)
        setColaboradores([])
        setAssignedColaboradorIds([])
        setSelectedColaborador([])
    } finally {
        setLoading(false)
    }
  }

  // Carga de datos al abrir el modal
  useEffect(() => {
    if (open) {
      loadData()
    }
  }, [open, establishmentId, service?.id])


  // Resetear estados al cerrar el modal
  useEffect(() => {
    if (!open) {
      setSelectedColaborador([])
      setAssignedColaboradorIds([]) // Resetear también los asignados
      setSearchQuery("")
    }
  }, [open])

  // Lógica de filtrado (no cambia)
  const filteredColaboradores = useMemo(() => {
    return colaboradores.filter((colaborador) => colaborador.name?.toLowerCase().includes(searchQuery.toLowerCase()))
  }, [colaboradores, searchQuery])

  const handleColaboradorToggle = (colaboradorId: string) => {
    // Si el colaborador ya está asignado (es decir, su ID está en assignedColaboradorIds),
    // NO permitimos desmarcarlo ni marcarlo si ya estaba marcado inicialmente.
    if (assignedColaboradorIds.includes(colaboradorId)) {
        return // Ignorar el cambio si ya está asignado
    }

    // Lógica normal para marcar/desmarcar colaboradores NUEVOS
    setSelectedColaborador((prev) =>
      prev.includes(colaboradorId) ? prev.filter((id) => id !== colaboradorId) : [...prev, colaboradorId],
    )
  }

  const handleSubmit = async () => {
    // Filtramos los IDs para enviar SOLO los que NO estaban asignados previamente.
    // Esto previene la repetición al guardar.
    const newColaboradoresToAssign = selectedColaborador.filter(
        (id) => !assignedColaboradorIds.includes(id)
    )

    if (newColaboradoresToAssign.length === 0) {
        onClose() // Si no hay nuevos colaboradores a asignar, solo cerramos.
        return
    }

    setSubmitting(true)
    try {
      for (const colaboradorId of newColaboradoresToAssign) { // Usamos la lista filtrada
        await onCreate({
          colaboradorId,
          serviceId: service.id,
          status: 1,
        })
      }
      onClose()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Vincular colaborador a {service?.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar colaborador..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="max-h-96 overflow-y-auto rounded-lg border border-border bg-background">
            {loading ? (
              <div className="flex items-center justify-center py-8 text-muted-foreground">Cargando colaboradores...</div>
            ) : filteredColaboradores.length === 0 ? (
              <div className="flex items-center justify-center py-8 text-muted-foreground">
                {colaboradores.length === 0 ? "No hay colaboradores disponibles" : "No se encontraron colaboradores"}
              </div>
            ) : (
              <div className="divide-y divide-border">
                {filteredColaboradores.map((colaborador) => {
                    const isAssigned = assignedColaboradorIds.includes(colaborador.id)
                    const isSelected = selectedColaborador.includes(colaborador.id)

                    return (
                        <div key={colaborador.id} className="flex items-center gap-3 p-3 hover:bg-muted/50 transition-colors">
                            <Checkbox
                                id={colaborador.id}
                                checked={isSelected}
                                onCheckedChange={() => handleColaboradorToggle(colaborador.id)}
                                disabled={isAssigned} // Deshabilitar la casilla si ya está asignado
                            />
                            <label
                                htmlFor={colaborador.id}
                                className={`flex-1 cursor-pointer text-sm font-medium leading-none ${isAssigned ? 'text-gray-500' : ''}`}
                            >
                                {colaborador.name}
                                {isAssigned && <span className="ml-2 text-xs text-blue-600">(Ya asignado)</span>}
                            </label>
                        </div>
                    )
                })}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={onClose} disabled={submitting}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} disabled={submitting || (selectedColaborador.length === assignedColaboradorIds.length)}>
              {submitting ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}