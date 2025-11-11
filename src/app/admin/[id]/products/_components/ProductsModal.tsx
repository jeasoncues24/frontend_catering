import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { listCategoriesProductsActives } from "@/services/category-products/categoryProducts"
import { Upload, X } from "lucide-react"
import Image from "next/image"
import React, { useEffect, useState } from "react"

/* ================== Tipos compartidos ================== */

interface ProductCategory {
  id: string
  name: string
}

interface ProductFormState {
  name: string
  duration: number
  price: number
  image: File | string | null
  category_id: string
  status: number
  color: string
  isCompany: number
  label: string
  type: string
  is_Company: number
}

interface Product {
  id: string
  name: string
  duration?: number
  price: number
  image?: string | null
  category_id?: string
  status: number
  // campos opcionales extra si tu backend los envía
  [key: string]: unknown
}

/* ================== CREATE MODAL ================== */

interface CreateProductModalProps {
  open: boolean
  onClose: () => void
  onCreate: (data: FormData) => Promise<void>
  establishmentId?: string
}

export function CreateProductModal({
  open,
  onClose,
  onCreate,
  establishmentId,
}: CreateProductModalProps) {
  const [form, setForm] = useState<ProductFormState>({
    name: "",
    duration: 0,
    price: 0,
    image: null,
    category_id: "",
    status: 1,
    color: "",
    isCompany: 0,
    label: "",
    type: "",
    is_Company: 1,
  })

  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [categories, setCategories] = useState<ProductCategory[]>([])

  // Reset + carga categorías
  useEffect(() => {
    if (!open) {
      setPreviewImage(null)
      setSelectedFile(null)
      setForm({
        name: "",
        duration: 0,
        price: 0,
        image: null,
        category_id: "",
        status: 1,
        color: "",
        isCompany: 0,
        label: "",
        type: "",
        is_Company: 1,
      })
      setErrors({})
      setCategories([])
      return
    }

    if (establishmentId) {
      ;(async () => {
        try {
          const res = await listCategoriesProductsActives(establishmentId)
          if (Array.isArray(res)) {
            setCategories(res as ProductCategory[])
          } else if (
            res &&
            typeof res === "object" &&
            "data" in res &&
            Array.isArray((res as { data: unknown }).data)
          ) {
            setCategories((res as { data: ProductCategory[] }).data)
          } else {
            setCategories([])
          }
        } catch {
          setCategories([])
        }
      })()
    }
  }, [open, establishmentId])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target
    setForm((prev) => ({
      ...prev,
      [name]:
        name === "price" ||
        name === "duration" ||
        name === "status" ||
        name === "is_Company"
          ? Number(value)
          : value,
    }))
    setErrors((prev) => ({ ...prev, [name]: "" }))
  }

  const handleSwitchChange = (name: keyof ProductFormState, value: number) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: "" }))
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({
        ...prev,
        image: "Por favor, selecciona una imagen válida",
      }))
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        image: "La imagen no debe superar los 5MB",
      }))
      return
    }

    const previewUrl = URL.createObjectURL(file)
    setPreviewImage(previewUrl)
    setSelectedFile(file)
    setForm((prev) => ({ ...prev, image: null }))
    setErrors((prev) => ({ ...prev, image: "" }))
  }

  // Limpieza URL blob
  useEffect(() => {
    return () => {
      if (previewImage && previewImage.startsWith("blob:")) {
        URL.revokeObjectURL(previewImage)
      }
    }
  }, [previewImage])

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!form.name.trim()) newErrors.name = "El nombre es obligatorio"
    if (!form.category_id.trim())
      newErrors.category_id = "La categoria es obligatoria"

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    try {
      const formDataToSend = new FormData()
      formDataToSend.append("name", form.name)
      formDataToSend.append("duration", String(Number(form.duration)))
      formDataToSend.append("price", String(Number(form.price)))
      formDataToSend.append("category_id", form.category_id)
      formDataToSend.append("status", String(Number(form.status)))
      formDataToSend.append("establishment_id", establishmentId || "")
      formDataToSend.append("type", form.type)
      formDataToSend.append("color", form.color)
      formDataToSend.append("label", form.label)
      formDataToSend.append("is_Company", String(Number(form.is_Company)))

      if (selectedFile) {
        formDataToSend.append("image", selectedFile)
      }

      await onCreate(formDataToSend)
      onClose()
    } catch {
      // podrías setear un error general si quieres
      setErrors((prev) => ({ ...prev }))
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveImage = () => {
    setPreviewImage(null)
    setSelectedFile(null)
    setForm((prev) => ({ ...prev, image: null }))
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            Crear nuevo producto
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
              className={`w-full mt-2 text-base text-gray-900 bg-white border appearance-none focus:outline-none focus:ring-2 transition peer ${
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
            <Label>Precio</Label>
            <Input
              type="number"
              id="price"
              name="price"
              value={form.price}
              onChange={handleChange}
              className={`w-full mt-2 text-base text-gray-900 bg-white border appearance-none focus:outline-none focus:ring-2 transition peer ${
                errors.price
                  ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                  : "border-gray-200 focus:ring-blue-600 focus:border-blue-600"
              }`}
            />
            {errors.price && (
              <p className="text-red-500 text-xs mt-1">{errors.price}</p>
            )}
          </div>

          <div className="relative">
            <Label>Categoría</Label>
            <Select
              value={form.category_id}
              onValueChange={(value) =>
                setForm((prev) => ({
                  ...prev,
                  category_id: value,
                }))
              }
            >
              <SelectTrigger
                className={`w-full mt-2 text-base text-gray-900 bg-white border rounded-lg appearance-none focus:outline-none focus:ring-2 transition peer ${
                  errors.category_id
                    ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                    : "border-gray-200 focus:ring-blue-600 focus:border-blue-600"
                }`}
              >
                <SelectValue placeholder="Seleccionar categoría" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category_id && (
              <p className="text-red-500 text-xs mt-1">
                {errors.category_id}
              </p>
            )}
          </div>

          <div className="relative">
            <Label>Color</Label>
            <Input
              type="text"
              id="color"
              name="color"
              value={form.color}
              onChange={handleChange}
              className={`w-full mt-2 text-base text-gray-900 bg-white border appearance-none focus:outline-none focus:ring-2 transition peer ${
                errors.color
                  ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                  : "border-gray-200 focus:ring-blue-600 focus:border-blue-600"
              }`}
            />
            {errors.color && (
              <p className="text-red-500 text-xs mt-1">{errors.color}</p>
            )}
          </div>

          <div className="relative">
            <Label>Etiqueta</Label>
            <Input
              type="text"
              id="label"
              name="label"
              value={form.label}
              onChange={handleChange}
              className={`w-full mt-2 text-base text-gray-900 bg-white border appearance-none focus:outline-none focus:ring-2 transition peer ${
                errors.label
                  ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                  : "border-gray-200 focus:ring-blue-600 focus:border-blue-600"
              }`}
            />
            {errors.label && (
              <p className="text-red-500 text-xs mt-1">{errors.label}</p>
            )}
          </div>

          <div className="relative">
            <Label>Tipo</Label>
            <Input
              type="text"
              id="type"
              name="type"
              value={form.type}
              onChange={handleChange}
              className={`w-full mt-2 text-base text-gray-900 bg-white border appearance-none focus:outline-none focus:ring-2 transition peer ${
                errors.type
                  ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                  : "border-gray-200 focus:ring-blue-600 focus:border-blue-600"
              }`}
            />
            {errors.type && (
              <p className="text-red-500 text-xs mt-1">{errors.type}</p>
            )}
          </div>

          <div className="mt-6">
            <Label>¿El producto es de la empresa?</Label>
            <Switch
              checked={form.is_Company === 1}
              onCheckedChange={(checked) =>
                handleSwitchChange("is_Company", checked ? 1 : 0)
              }
              className="data-[state=checked]:bg-green-500 mt-4"
            />
          </div>

          <div>
            <div className="relative aspect-video w-full overflow-hidden rounded-lg border-2 border-dashed border-gray-300 hover:border-gray-400 transition-colors">
              {previewImage ? (
                <div className="relative w-full h-full">
                  <Image
                    src={previewImage}
                    alt="Image preview"
                    fill
                    className="object-cover"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer">
                  <Upload className="w-8 h-8 text-gray-400 mb-2" />
                  <span className="text-sm text-gray-500">
                    Haz clic para subir una imagen
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                </label>
              )}
            </div>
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

/* ================== EDIT MODAL ================== */

interface EditProductModalProps {
  open: boolean
  onClose: () => void
  onEdit: (data: FormData) => Promise<void>
  service: Product | null
  establishmentId?: string
}

export function EditServiceModal({
  open,
  onClose,
  onEdit,
  service,
  establishmentId,
}: EditProductModalProps) {
  const [form, setForm] = useState<{
    name: string
    duration: number
    price: number
    image: string | null
    category_id: string
    status: number
  }>({
    name: "",
    duration: 0,
    price: 0,
    image: null,
    category_id: "",
    status: 1,
  })

  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [categories, setCategories] = useState<ProductCategory[]>([])

  // Cargar categorías cuando abre
  useEffect(() => {
    if (!open) {
      setPreviewImage(null)
      setSelectedFile(null)
      setErrors({})
      return
    }

    if (establishmentId) {
      ;(async () => {
        try {
          const res = await listCategoriesProductsActives(establishmentId)
          if (Array.isArray(res)) {
            setCategories(res as ProductCategory[])
          } else if (
            res &&
            typeof res === "object" &&
            "data" in res &&
            Array.isArray((res as { data: unknown }).data)
          ) {
            setCategories((res as { data: ProductCategory[] }).data)
          } else {
            setCategories([])
          }
        } catch {
          setCategories([])
        }
      })()
    }
  }, [open, establishmentId])

  // Setear datos del producto
  useEffect(() => {
    if (service && open) {
      setForm({
        name: service.name || "",
        duration: (service.duration as number) || 0,
        price: service.price || 0,
        image: service.image || null,
        category_id: service.category_id || "",
        status: service.status || 1,
      })

      if (service.image) {
        const base = process.env.NEXT_PUBLIC_ROUTE_UPLOADS_DEV || ""
        setPreviewImage(`${base}${service.image}`)
      } else {
        setPreviewImage(null)
      }
    }
  }, [service, open])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target
    setForm((prev) => ({
      ...prev,
      [name]:
        name === "price" ||
        name === "duration" ||
        name === "status"
          ? Number(value)
          : value,
    }))
    setErrors((prev) => ({ ...prev, [name]: "" }))
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({
        ...prev,
        image: "Por favor, selecciona una imagen válida",
      }))
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        image: "La imagen no debe superar los 5MB",
      }))
      return
    }

    const previewUrl = URL.createObjectURL(file)
    setPreviewImage(previewUrl)
    setSelectedFile(file)
    setForm((prev) => ({ ...prev, image: null }))
    setErrors((prev) => ({ ...prev, image: "" }))
  }

  useEffect(() => {
    return () => {
      if (previewImage && previewImage.startsWith("blob:")) {
        URL.revokeObjectURL(previewImage)
      }
    }
  }, [previewImage])

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!form.name.trim()) newErrors.name = "El nombre es obligatorio"
    if (form.duration <= 0)
      newErrors.duration = "El tiempo debe ser mayor a 0"
    if (form.price <= 0)
      newErrors.price = "El precio debe ser mayor a 0"
    if (!form.category_id.trim())
      newErrors.category_id = "La categoria es obligatoria"

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    try {
      const formDataToSend = new FormData()
      formDataToSend.append("name", form.name)
      formDataToSend.append("duration", String(Number(form.duration)))
      formDataToSend.append("price", String(Number(form.price)))
      formDataToSend.append("category_id", form.category_id)
      formDataToSend.append("status", String(Number(form.status)))
      formDataToSend.append("establishment_id", establishmentId || "")

      if (selectedFile) {
        formDataToSend.append("image", selectedFile)
      } else if (form.image) {
        formDataToSend.append("image", form.image)
      }

      await onEdit(formDataToSend)
      onClose()
    } catch {
      setErrors((prev) => ({ ...prev }))
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveImage = () => {
    setPreviewImage(null)
    setSelectedFile(null)
    setForm((prev) => ({ ...prev, image: null }))
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            Editar servicio
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {/* Nombre */}
          <div className="relative">
            <Input
              type="text"
              id="nombre"
              name="name"
              value={form.name}
              onChange={handleChange}
              className={`block w-full px-4 pt-6 pb-2 text-base text-gray-900 bg-white border rounded-lg appearance-none focus:outline-none focus:ring-2 transition peer ${
                errors.name
                  ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                  : "border-gray-200 focus:ring-blue-600 focus:border-blue-600"
              }`}
              placeholder=" "
            />
            <label
              htmlFor="nombre"
              className={`absolute left-4 top-1.5 text-gray-400 text-base pointer-events-none transition-all ${
                form.name
                  ? "top-1.5 text-sm text-blue-600"
                  : "peer-placeholder-shown:top-4 peer-placeholder-shown:text-base"
              }`}
            >
              Nombre
            </label>
            {errors.name && (
              <p className="text-red-500 text-xs mt-1">{errors.name}</p>
            )}
          </div>

          {/* Duración */}
          <div className="relative">
            <Input
              type="number"
              id="duration"
              name="duration"
              value={form.duration}
              onChange={handleChange}
              className={`block w-full px-4 pt-6 pb-2 text-base text-gray-900 bg-white border rounded-lg appearance-none focus:outline-none focus:ring-2 transition peer ${
                errors.duration
                  ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                  : "border-gray-200 focus:ring-blue-600 focus:border-blue-600"
              }`}
              placeholder=" "
            />
            <label
              htmlFor="duration"
              className={`absolute left-4 top-1.5 text-gray-400 text-base pointer-events-none transition-all ${
                form.duration
                  ? "top-1.5 text-sm text-blue-600"
                  : "peer-placeholder-shown:top-4 peer-placeholder-shown:text-base"
              }`}
            >
              Duración
            </label>
            {errors.duration && (
              <p className="text-red-500 text-xs mt-1">
                {errors.duration}
              </p>
            )}
          </div>

          {/* Precio */}
          <div className="relative">
            <Input
              type="number"
              id="price"
              name="price"
              value={form.price}
              onChange={handleChange}
              className={`block w-full px-4 pt-6 pb-2 text-base text-gray-900 bg-white border rounded-lg appearance-none focus:outline-none focus:ring-2 transition peer ${
                errors.price
                  ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                  : "border-gray-200 focus:ring-blue-600 focus:border-blue-600"
              }`}
              placeholder=" "
            />
            <label
              htmlFor="price"
              className={`absolute left-4 top-1.5 text-gray-400 text-base pointer-events-none transition-all ${
                form.price
                  ? "top-1.5 text-sm text-blue-600"
                  : "peer-placeholder-shown:top-4 peer-placeholder-shown:text-base"
              }`}
            >
              Precio
            </label>
            {errors.price && (
              <p className="text-red-500 text-xs mt-1">{errors.price}</p>
            )}
          </div>

          {/* Categoría */}
          <div className="relative">
            <select
              name="category_id"
              value={form.category_id}
              onChange={handleChange}
              className={`block w-full px-4 pt-6 pb-2 text-base text-gray-900 bg-white border rounded-lg appearance-none focus:outline-none focus:ring-2 transition peer ${
                errors.category_id
                  ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                  : "border-gray-200 focus:ring-blue-600 focus:border-blue-600"
              }`}
            >
              <option value="">Selecciona una categoría</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <svg
              className="pointer-events-none absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M19 9l-7 7-7-7" />
            </svg>
            <label
              htmlFor="category_id"
              className={`absolute left-4 top-1.5 text-gray-400 text-base pointer-events-none transition-all ${
                form.category_id
                  ? "top-1.5 text-sm text-blue-600"
                  : "peer-placeholder-shown:top-4 peer-placeholder-shown:text-base"
              }`}
            >
              Categoría
            </label>
            {errors.category_id && (
              <p className="text-red-500 text-xs mt-1">
                {errors.category_id}
              </p>
            )}
          </div>

          {/* Imagen */}
          <div>
            <div className="relative aspect-video w-full overflow-hidden rounded-lg border-2 border-dashed border-gray-300 hover:border-gray-400 transition-colors">
              {previewImage || form.image ? (
                <div className="relative w-full h-full">
                  <Image
                    src={
                      previewImage ||
                      `${process.env.NEXT_PUBLIC_ROUTE_UPLOADS_DEV || ""}${
                        form.image || ""
                      }`
                    }
                    alt="Image preview"
                    fill
                    className="object-cover"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer">
                  <Upload className="w-8 h-8 text-gray-400 mb-2" />
                  <span className="text-sm text-gray-500">
                    Haz clic para subir una imagen
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                </label>
              )}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            className="h-10 border-blue-600 text-blue-600 font-semibold hover:bg-transparent hover:text-blue-700 cursor-pointer"
            variant="outline"
            onClick={onClose}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button
            className="bg-blue-600 hover:bg-blue-700 h-10 font-semibold cursor-pointer"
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

/* ================== DELETE MODAL ================== */

interface DeleteServiceModalProps {
  open: boolean
  onClose: () => void
  onDelete: (service: Product) => Promise<void>
  service: Product | null
}

export function DeleteServiceModal({
  open,
  onClose,
  onDelete,
  service,
}: DeleteServiceModalProps) {
  const [loading, setLoading] = useState(false)

  const handleDelete = async () => {
    if (!service) return
    setLoading(true)
    try {
      await onDelete(service)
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
            ¿Eliminar servicio?
          </DialogTitle>
        </DialogHeader>
        <div className="my-4">
          <p className="text-gray-500">
            ¿Estás seguro de que deseas eliminar el servicio{" "}
            <b>{service?.name}</b>?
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
