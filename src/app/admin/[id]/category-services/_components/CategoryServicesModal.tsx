import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectContent,
} from "@/components/ui/select"

/** Tipos base */

interface CategoryServicePayload {
  name: string
  description: string
  status: number
  establishment_id?: string
}

interface CategoryService {
  id: string
  name: string
  description: string
  status: number
}

/** Create */

interface CreateCategoryServiceModalProps {
  open: boolean
  onClose: () => void
  onCreate: (data: CategoryServicePayload) => Promise<void>
  establishmentId?: string
}

export function CreateCategoryServiceModal({
  open,
  onClose,
  onCreate,
  establishmentId,
}: CreateCategoryServiceModalProps) {
  const [form, setForm] = useState<CategoryServicePayload>({
    name: "",
    description: "",
    status: 1,
    establishment_id: establishmentId,
  })

  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ): void => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: "" }))
  }

  const handleStatusChange = (value: string): void => {
    setForm((prev) => ({ ...prev, status: Number(value) }))
    setErrors((prev) => ({ ...prev, status: "" }))
  }

  const validate = (): Record<string, string> => {
    const newErrors: Record<string, string> = {}
    if (!form.name.trim()) newErrors.name = "El nombre es obligatorio"
    if (!form.description.trim()) {
      newErrors.description = "La descripción es obligatoria"
    }
    return newErrors
  }

  const handleSubmit = async (): Promise<void> => {
    const newErrors = validate()
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setLoading(true)
    try {
      await onCreate({
        ...form,
        status: Number(form.status),
        establishment_id: establishmentId,
      })
      setForm({
        name: "",
        description: "",
        status: 1,
        establishment_id: establishmentId,
      })
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            Crear nueva categoría
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="relative">
            <Label>Nombre</Label>
            <Input
              type="text"
              id="nombre"
              name="name"
              value={form.name}
              onChange={handleChange}
              className={`w-full mt-2 text-base text-gray-900 bg-white border rounded-lg appearance-none focus:outline-none focus:ring-2 transition peer ${
                errors.name
                  ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                  : "border-gray-200 focus:ring-blue-600 focus:border-blue-600"
              }`}
            />
            {errors.name && (
              <p className="text-red-500 text-xs mt-1">
                {errors.name}
              </p>
            )}
          </div>

          <div className="relative">
            <Label>Descripción</Label>
            <Input
              type="text"
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              className={`w-full mt-2 text-base text-gray-900 bg-white border rounded-lg appearance-none focus:outline-none focus:ring-2 transition peer ${
                errors.description
                  ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                  : "border-gray-200 focus:ring-blue-600 focus:border-blue-600"
              }`}
            />
            {errors.description && (
              <p className="text-red-500 text-xs mt-1">
                {errors.description}
              </p>
            )}
          </div>

          <div className="relative">
            <Label>Estado</Label>
            <Select
              value={String(form.status)}
              onValueChange={handleStatusChange}
            >
              <SelectTrigger className="w-full mt-2">
                <SelectValue placeholder="Selecciona un estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Activo</SelectItem>
                <SelectItem value="2">Inactivo</SelectItem>
              </SelectContent>
            </Select>
            {errors.status && (
              <p className="text-red-500 text-xs mt-1">
                {errors.status}
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            className="h-10 font-semibold hover:bg-transparent cursor-pointer"
            variant="outline"
            onClick={onClose}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button
            className="bg-black h-10 font-semibold cursor-pointer"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "Guardando..." : "Guardar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** Edit */

interface EditCategoryModalProps {
  open: boolean
  onClose: () => void
  onEdit: (data: CategoryServicePayload) => Promise<void>
  category: CategoryService | null
  establishmentId?: string
}

export function EditCategoryModal({
  open,
  onClose,
  onEdit,
  category,
  establishmentId,
}: EditCategoryModalProps) {
  const [form, setForm] = useState<CategoryServicePayload>({
    name: "",
    description: "",
    status: 1,
    establishment_id: establishmentId,
  })

  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (category) {
      setForm({
        name: category.name ?? "",
        description: category.description ?? "",
        status: category.status ?? 1,
        establishment_id: establishmentId,
      })
      setErrors({})
    }
  }, [category, open, establishmentId])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ): void => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: "" }))
  }

  const handleStatusChange = (value: string): void => {
    setForm((prev) => ({ ...prev, status: Number(value) }))
    setErrors((prev) => ({ ...prev, status: "" }))
  }

  const validate = (): Record<string, string> => {
    const newErrors: Record<string, string> = {}
    if (!form.name.trim()) newErrors.name = "El nombre es obligatorio"
    if (!form.description.trim()) {
      newErrors.description = "La descripción es obligatoria"
    }
    return newErrors
  }

  const handleSubmit = async (): Promise<void> => {
    const newErrors = validate()
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setLoading(true)
    try {
      await onEdit({
        ...form,
        status: Number(form.status),
        establishment_id: establishmentId,
      })
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            Editar categoría
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="relative">
            <Label>Nombre</Label>
            <Input
              type="text"
              id="nombre"
              name="name"
              value={form.name}
              onChange={handleChange}
              className={`block w-full mt-2 px-4 text-base text-gray-900 bg-white border rounded-lg appearance-none focus:outline-none focus:ring-2 transition peer ${
                errors.name
                  ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                  : "border-gray-200"
              }`}
            />
            {errors.name && (
              <p className="text-red-500 text-xs mt-1">
                {errors.name}
              </p>
            )}
          </div>

          <div className="relative">
            <Label>Descripción</Label>
            <Input
              type="text"
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              className={`block w-full mt-2 px-4 text-base text-gray-900 bg-white border rounded-lg appearance-none focus:outline-none focus:ring-2 transition peer ${
                errors.description
                  ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                  : "border-gray-200"
              }`}
            />
            {errors.description && (
              <p className="text-red-500 text-xs mt-1">
                {errors.description}
              </p>
            )}
          </div>

          <div className="relative">
            <Label>Estado</Label>
            <Select
              value={String(form.status)}
              onValueChange={handleStatusChange}
            >
              <SelectTrigger className="w-full mt-2">
                <SelectValue placeholder="Selecciona un estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Activo</SelectItem>
                <SelectItem value="2">Inactivo</SelectItem>
              </SelectContent>
            </Select>
            {errors.status && (
              <p className="text-red-500 text-xs mt-1">
                {errors.status}
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            className="h-10 hover:bg-transparent cursor-pointer"
            variant="outline"
            onClick={onClose}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button
            className="bg-black h-10 font-semibold cursor-pointer"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "Actualizando..." : "Actualizar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** Delete */

interface DeleteCategoryModalProps {
  open: boolean
  onClose: () => void
  onDelete: (id: string) => Promise<void>
  category: CategoryService | null
}

export function DeleteCategoryModal({
  open,
  onClose,
  onDelete,
  category,
}: DeleteCategoryModalProps) {
  const [loading, setLoading] = useState(false)

  const handleDelete = async (): Promise<void> => {
    if (!category) return
    setLoading(true)
    try {
      await onDelete(category.id)
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            ¿Eliminar categoría?
          </DialogTitle>
        </DialogHeader>
        <div className="my-4">
          <p className="text-black">
            ¿Estás seguro de que deseas eliminar a{" "}
            <b>{category?.name}</b>?
          </p>
        </div>
        <DialogFooter>
          <Button
            className="h-10 border-red-500 text-red-500 hover:text-red-500 cursor-pointer"
            variant="outline"
            onClick={onClose}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button
            className="h-10 cursor-pointer"
            variant="destructive"
            onClick={handleDelete}
            disabled={loading}
          >
            {loading ? "Eliminando..." : "Eliminar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
