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
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type CategoryForm = {
  name: string
  description: string
  status: number
}

type CategoryPayload = CategoryForm & {
  establishment_id?: string
}

/* =========================
   CreateCategoryProductModal
   ========================= */

interface CreateCategoryProductModalProps {
  open: boolean
  onClose: () => void
  onCreate: (data: CategoryPayload) => Promise<void>
  establishmentId?: string
}

export function CreateCategoryProductModal({
  open,
  onClose,
  onCreate,
  establishmentId,
}: CreateCategoryProductModalProps) {
  const [form, setForm] = useState<CategoryForm>({
    name: "",
    description: "",
    status: 1,
  })

  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<keyof CategoryForm, string>>>(
    {}
  )

  const handleChange = (field: keyof CategoryForm, value: string | number) => {
    setForm((prev) => ({
      ...prev,
      [field]: field === "status" ? Number(value) : value,
    }))
    setErrors((prev) => ({
      ...prev,
      [field]: "",
    }))
  }

  const validate = () => {
    const newErrors: Partial<Record<keyof CategoryForm, string>> = {}

    if (!form.name.trim()) newErrors.name = "El nombre es obligatorio"
    if (!form.description.trim()) {
      newErrors.description = "La descripción es obligatoria"
    }

    return newErrors
  }

  const handleSubmit = async () => {
    const newErrors = validate()
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setLoading(true)
    try {
      await onCreate({
        ...form,
        establishment_id: establishmentId,
      })

      setForm({
        name: "",
        description: "",
        status: 1,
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
              onChange={(e) => handleChange("name", e.target.value)}
              className={`w-full mt-2 text-base text-gray-900 bg-white border rounded-lg appearance-none focus:outline-none focus:ring-2 transition peer ${
                errors.name
                  ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                  : "border-gray-200 focus:ring-blue-600 focus:border-blue-600"
              }`}
            />
            {errors.name && (
              <p className="text-red-500 text-xs mt-1">{errors.name}</p>
            )}
          </div>

          <div className="relative">
            <Label>Descripción</Label>
            <Input
              type="text"
              id="description"
              name="description"
              value={form.description}
              onChange={(e) => handleChange("description", e.target.value)}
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

/* =================
   EditCategoryModal
   ================= */

interface Category {
  id?: string
  name: string
  description: string
  status: number
}

interface EditCategoryModalProps {
  open: boolean
  onClose: () => void
  onEdit: (data: CategoryPayload) => Promise<void>
  category: Category
  establishmentId?: string
}

export function EditCategoryModal({
  open,
  onClose,
  onEdit,
  category,
  establishmentId,
}: EditCategoryModalProps) {
  const [form, setForm] = useState<CategoryForm>({
    name: "",
    description: "",
    status: 1,
  })

  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<keyof CategoryForm, string>>>(
    {}
  )

  useEffect(() => {
    if (category && open) {
      setForm({
        name: category.name || "",
        description: category.description || "",
        status: category.status ?? 1,
      })
      setErrors({})
    }
  }, [category, open])

  const handleChange = (field: keyof CategoryForm, value: string | number) => {
    setForm((prev) => ({
      ...prev,
      [field]: field === "status" ? Number(value) : value,
    }))
    setErrors((prev) => ({
      ...prev,
      [field]: "",
    }))
  }

  const validate = () => {
    const newErrors: Partial<Record<keyof CategoryForm, string>> = {}

    if (!form.name.trim()) newErrors.name = "El nombre es obligatorio"
    if (!form.description.trim()) {
      newErrors.description = "La descripción es obligatoria"
    }

    return newErrors
  }

  const handleSubmit = async () => {
    const newErrors = validate()
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setLoading(true)
    try {
      await onEdit({
        ...form,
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
          <DialogTitle className="text-2xl font-bold">
            Editar categoría
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="relative">
            <Label>Nombre</Label>
            <Input
              type="text"
              id="edit-nombre"
              name="name"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className={`mt-2 text-base text-gray-900 bg-white border appearance-none focus:outline-none focus:ring-2 transition peer ${
                errors.name
                  ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                  : "border-gray-200 focus:ring-blue-600 focus:border-blue-600"
              }`}
            />
            {errors.name && (
              <p className="text-red-500 text-xs mt-1">{errors.name}</p>
            )}
          </div>

          <div className="relative">
            <Label>Descripción</Label>
            <Input
              type="text"
              id="edit-description"
              name="description"
              value={form.description}
              onChange={(e) => handleChange("description", e.target.value)}
              className={`mt-2 text-base text-gray-900 bg-white border appearance-none focus:outline-none focus:ring-2 transition peer ${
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
              onValueChange={(value) =>
                handleChange("status", Number(value))
              }
            >
              <SelectTrigger
                className={`w-full mt-2 text-gray-900 bg-white border ${
                  errors.status
                    ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                    : "border-gray-200 focus:ring-black focus:border-black"
                }`}
              >
                <SelectValue placeholder="Selecciona un estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Activo</SelectItem>
                <SelectItem value="2">Inactivo</SelectItem>
              </SelectContent>
            </Select>
            {errors.status && (
              <p className="text-red-500 text-xs mt-1">{errors.status}</p>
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
            {loading ? "Actualizando..." : "Actualizar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* ===================
   DeleteCategoryModal
   =================== */

interface CategoryDelete {
  id: string
  name: string
  description: string
  status: number
}

interface DeleteCategoryModalProps {
  open: boolean
  onClose: () => void
  onDelete: (id: string) => Promise<void>
  category: CategoryDelete | null
}

export function DeleteCategoryModal({
  open,
  onClose,
  onDelete,
  category,
}: DeleteCategoryModalProps) {
  const [loading, setLoading] = useState(false)

  const handleDelete = async () => {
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
          <p className="text-gray-500">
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
            disabled={loading || !category}
          >
            {loading ? "Eliminando..." : "Eliminar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
