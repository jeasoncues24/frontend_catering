"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { X, Plus } from "lucide-react"

interface CreateLocalModalProps {
  open: boolean
  onClose: () => void
  onCreate: (data: any) => Promise<void>
  companyId: string
  establishmentId?: string
}

interface FormData {
  name: string
  capacity: string
  characteristics: string[]
  description: string
  ubication: string
  reference: string
  price_aprox: number
  status: number
}

export function CreateLocalModal({ open, onClose, onCreate, companyId, establishmentId }: CreateLocalModalProps) {
  const [form, setForm] = useState<FormData>({
    name: "",
    capacity: "",
    characteristics: [],
    description: "",
    ubication: "",
    reference: "",
    price_aprox: 0,
    status: 1,
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<{ [key: string]: string }>({})
  const [newCharacteristic, setNewCharacteristic] = useState("")

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: "" })
  }

  const addCharacteristic = () => {
    if (newCharacteristic.trim() && !form.characteristics.includes(newCharacteristic.trim())) {
      setForm({
        ...form,
        characteristics: [...form.characteristics, newCharacteristic.trim()],
      })
      setNewCharacteristic("")
    }
  }

  const removeCharacteristic = (index: number) => {
    setForm({
      ...form,
      characteristics: form.characteristics.filter((_, i) => i !== index),
    })
  }

  const handleCharacteristicKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      addCharacteristic()
    }
  }

  const validate = () => {
    const newErrors: { [key: string]: string } = {}
    if (!form.name.trim()) newErrors.name = "El nombre es obligatorio"
    if (!form.capacity.trim()) newErrors.capacity = "La capacidad personas es obligatoria"
    if (!form.ubication.trim()) newErrors.ubication = "La ubicacion es obligatoria"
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
        capacity: parseInt(form.capacity, 10), 
        price_aprox: parseFloat(form.price_aprox.toString()),
        establishment_id: establishmentId,
      })
      setForm({
        name: "",
        capacity: "",
        characteristics: [],
        description: "",
        ubication: "",
        reference: "",
        price_aprox: 0,
        status: 1,
      })
      setNewCharacteristic("")
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">Crear local</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="mb-6">
            <div className="space-y-4 mb-4">
              <div className="relative">
                <Label>Nombre</Label>
                <Input
                  type="text"
                  id="nombre"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className={` w-full mt-2 text-base text-gray-900 bg-white border  appearance-none focus:outline-none focus:ring-2 transition peer ${errors.name ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-gray-200 focus:ring-black focus:border-black"}`}
                  placeholder=" "
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>
              <div className="relative">
                <Label>Descripción</Label>
                <Input
                  type="text"
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  className={`block w-full mt-2 text-base text-gray-900 bg-white border  appearance-none focus:outline-none focus:ring-2 transition peer ${errors.description ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-gray-200 focus:ring-blue-600 focus:border-blue-600"}`}
                  placeholder=" "
                />

                {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
              </div>
              <div className="relative">
                <Label>Capacidad</Label>
                <Input
                  type="text"
                  id="capacity"
                  name="capacity"
                  value={form.capacity}
                  onChange={handleChange}
                  className={`block w-full mt-2 text-base text-gray-900 bg-white border  appearance-none focus:outline-none focus:ring-2 transition peer ${errors.capacity ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-gray-200 focus:ring-blue-600 focus:border-blue-600"}`}
                  placeholder=" "
                />

                {errors.capacity && <p className="text-red-500 text-xs mt-1">{errors.capacity}</p>}
              </div>
            </div>
          </div>

          <div className="relative">
            <Label>Características</Label>
            <div className="mt-2 space-y-2">
              {/* Display existing characteristics as badges */}
              {form.characteristics.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {form.characteristics.map((characteristic, index) => (
                    <Badge key={index} variant="secondary" className="flex items-center gap-1 px-2 py-1">
                      {characteristic}
                      <button
                        type="button"
                        onClick={() => removeCharacteristic(index)}
                        className="ml-1 hover:bg-gray-200 rounded-full p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
              {/* Input for adding new characteristics */}
              <div className="flex gap-2">
                <Input
                  type="text"
                  value={newCharacteristic}
                  onChange={(e) => setNewCharacteristic(e.target.value)}
                  onKeyPress={handleCharacteristicKeyPress}
                  className="flex-1 text-base text-gray-900 bg-white border border-gray-200 focus:ring-black focus:border-black"
                  placeholder="Ej: áreas verdes, amplio local, bonito..."
                />
                <Button
                  type="button"
                  onClick={addCharacteristic}
                  disabled={!newCharacteristic.trim()}
                  size="sm"
                  className="px-3"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="relative">
            <Label>Ubicación</Label>
            <Input
              type="text"
              id="ubication"
              name="ubication"
              value={form.ubication}
              onChange={handleChange}
              className={` w-full mt-2 text-base text-gray-900 bg-white border  appearance-none focus:outline-none focus:ring-2 transition peer ${errors.ubication ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-gray-200 focus:ring-black focus:border-black"}`}
              placeholder=" "
            />
            {errors.ubication && <p className="text-red-500 text-xs mt-1">{errors.ubication}</p>}
          </div>
          <div className="relative">
            <Label>Referencia</Label>
            <Input
              type="text"
              id="reference"
              name="reference"
              value={form.reference}
              onChange={handleChange}
              className={` w-full mt-2 text-base text-gray-900 bg-white border  appearance-none focus:outline-none focus:ring-2 transition peer ${errors.reference ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-gray-200 focus:ring-black focus:border-black"}`}
              placeholder=" "
            />
            {errors.reference && <p className="text-red-500 text-xs mt-1">{errors.reference}</p>}
          </div>
          <div className="relative">
            <Label>Precio aproximado</Label>
            <Input
              type="text"
              id="price_aprox"
              name="price_aprox"
              value={form.price_aprox.toString()}
              onChange={handleChange}
              className={` w-full mt-2 text-base text-gray-900 bg-white border  appearance-none focus:outline-none focus:ring-2 transition peer ${errors.price_aprox ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-gray-200 focus:ring-black focus:border-black"}`}
              placeholder=" "
            />
            {errors.price_aprox && <p className="text-red-500 text-xs mt-1">{errors.price_aprox}</p>}
          </div>
        </div>
        <DialogFooter>
          <Button
            className="h-10 font-semibold hover:bg-transparent  cursor-pointer bg-transparent"
            variant="outline"
            onClick={onClose}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button className="bg-black h-10 font-semibold cursor-pointer" onClick={handleSubmit} disabled={loading}>
            {loading ? "Guardando..." : "Guardar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
