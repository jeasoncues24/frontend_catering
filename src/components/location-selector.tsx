"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search, MapPin, Check } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"

// Mock data
const LOCATIONS = [
  {
    id: "1",
    name: "Salón Principal Centro",
    capacity: 200,
    address: "Av. Principal 123",
  },
  {
    id: "2",
    name: "Jardín Eventos Norte",
    capacity: 150,
    address: "Jr. Los Jardines 456",
  },
  {
    id: "3",
    name: "Terraza Vista Mar",
    capacity: 100,
    address: "Malecón Costa Verde 789",
  },
  {
    id: "4",
    name: "Salón Ejecutivo",
    capacity: 80,
    address: "Av. Empresarial 321",
  },
  {
    id: "5",
    name: "Hacienda Campestre",
    capacity: 300,
    address: "Km 25 Carretera Sur",
  },
]

interface LocationSelectorProps {
  selected: any | null
  onSelect: (location: any) => void
}

export function LocationSelector({ selected, onSelect }: LocationSelectorProps) {
  const [open, setOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  const filteredLocations = LOCATIONS.filter((location) =>
    location.name.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleSelect = (location: any) => {
    onSelect(location)
    setOpen(false)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-medium">
          <MapPin className="h-4 w-4 text-muted-foreground" />
          Lugar del evento
          {selected && (
            <Badge variant="secondary" className="ml-auto">
              Seleccionado
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {selected ? (
          <div className="flex items-center justify-between rounded-lg border border-border bg-muted/50 p-4">
            <div>
              <p className="font-medium text-foreground">{selected.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {selected.address} • Capacidad: {selected.capacity} personas
              </p>
            </div>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  Cambiar
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Seleccionar lugar del evento</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Buscar por nombre..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                  <ScrollArea className="h-[400px] pr-4">
                    <div className="space-y-2">
                      {filteredLocations.map((location) => (
                        <button
                          key={location.id}
                          onClick={() => handleSelect(location)}
                          className="flex w-full items-center justify-between rounded-lg border border-border p-4 text-left transition-colors hover:bg-muted/50"
                        >
                          <div>
                            <p className="font-medium text-foreground">{location.name}</p>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {location.address} • Capacidad: {location.capacity} personas
                            </p>
                          </div>
                          {selected?.id === location.id && <Check className="h-5 w-5 text-primary" />}
                        </button>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        ) : (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full bg-transparent">
                <MapPin className="mr-2 h-4 w-4" />
                Seleccionar lugar
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Seleccionar lugar del evento</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Buscar por nombre..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <ScrollArea className="h-[400px] pr-4">
                  <div className="space-y-2">
                    {filteredLocations.map((location) => (
                      <button
                        key={location.id}
                        onClick={() => handleSelect(location)}
                        className="flex w-full items-center justify-between rounded-lg border border-border p-4 text-left transition-colors hover:bg-muted/50"
                      >
                        <div>
                          <p className="font-medium text-foreground">{location.name}</p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {location.address} • Capacidad: {location.capacity} personas
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </CardContent>
    </Card>
  )
}
