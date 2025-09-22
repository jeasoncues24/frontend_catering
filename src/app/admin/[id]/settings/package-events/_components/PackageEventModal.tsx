import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface CreatePackageEventModalProps {
    open: boolean;
    onClose: () => void;
    onCreate: (data: any) => Promise<void>;
    companyId: string;
    activeEvents: any[];
    activesLocales: any[];
    establishmentId?: string;
}

export function CreatePackageEventModal({ open, onClose, onCreate, companyId, activeEvents, activesLocales, establishmentId }: CreatePackageEventModalProps) {
    const [form, setForm] = useState({
        name: "",
        quantity_person: "",
        price_person: "",
        description: "",
        phone: "",
        event_id: "",
        local_id: "",
        isGift: 0,
        status: 1
    });

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});

    const handleChange = (e: any) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setErrors({ ...errors, [e.target.name]: "" });
    };

    const validate = () => {
        const newErrors: { [key: string]: string } = {};
        if (!form.name.trim()) newErrors.name = "El nombre es obligatorio";
        if (!form.quantity_person.trim()) newErrors.quantity_person = "La cantidad de personas es obligatoria";
        if (!form.price_person.trim()) newErrors.price_person = "El precio por persona es obligatoria";
        return newErrors;
    };

    const handleSubmit = async () => {
        const newErrors = validate();
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }
        setLoading(true);
        try {
            await onCreate({
                ...form,
                establishment_id: establishmentId
            });
            setForm({
                name: "",
                quantity_person: "",
                price_person: "",
                description: "",
                phone: "",
                event_id: "",
                local_id: "",
                isGift: 0,
                status: 1
            });
            onClose();
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="text-lg font-semibold">Crear paquete</DialogTitle>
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
                                    className={` w-full mt-2 text-base text-gray-900 bg-white border  appearance-none focus:outline-none focus:ring-2 transition peer ${errors.name ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-200 focus:ring-black focus:border-black'}`}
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
                                    className={`block w-full mt-2 text-base text-gray-900 bg-white border  appearance-none focus:outline-none focus:ring-2 transition peer ${errors.description ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-200 focus:ring-blue-600 focus:border-blue-600'}`}
                                    placeholder=" "
                                />

                                {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                            </div>
                            <div className="relative">
                                <Label>Capacidad de Personas</Label>
                                <Input
                                    type="text"
                                    id="quantity_person"
                                    name="quantity_person"
                                    value={form.quantity_person}
                                    onChange={handleChange}
                                    className={`block w-full mt-2 text-base text-gray-900 bg-white border  appearance-none focus:outline-none focus:ring-2 transition peer ${errors.description ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-200 focus:ring-blue-600 focus:border-blue-600'}`}
                                    placeholder=" "
                                />

                                {errors.quantity_person && <p className="text-red-500 text-xs mt-1">{errors.quantity_person}</p>}
                            </div>
                        </div>
                    </div>
                    <div className="relative">
                        <Label>Costo por persona</Label>
                        <Input
                            type="text"
                            id="price_person"
                            name="price_person"
                            value={form.price_person}
                            onChange={handleChange}
                            className={` w-full mt-2 text-base text-gray-900 bg-white border  appearance-none focus:outline-none focus:ring-2 transition peer ${errors.identification ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-200 focus:ring-black focus:border-black'}`}
                            placeholder=" "
                        />
                        {errors.price_person && <p className="text-red-500 text-xs mt-1">{errors.price_person}</p>}
                    </div>
                    <div className="relative">
                        <Label>Evento</Label>
                        <Select
                        value={String(form.event_id)}
                        onValueChange={(value) => handleChange({ target: { name: "event_id", value } })}
                        >
                            <SelectTrigger
                                className={`w-full mt-2 text-gray-900 bg-white border ${errors.event_id ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-gray-200 focus:ring-black focus:border-black"}`}
                            >
                                <SelectValue placeholder="Selecciona un tipo de evento" />
                            </SelectTrigger>

                            <SelectContent>
                                {activeEvents.map((event) => (
                                    <SelectItem key={event.id} value={String(event.id)}>
                                        {event.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="relative">
                        <Label>Local</Label>
                        <Select
                        value={String(form.local_id)}
                        onValueChange={(value) => handleChange({ target: { name: "local_id", value } })}
                        >
                            <SelectTrigger
                                className={`w-full mt-2 text-gray-900 bg-white border ${errors.local_id ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-gray-200 focus:ring-black focus:border-black"}`}
                            >
                                <SelectValue placeholder="Selecciona un local" />
                            </SelectTrigger>

                            <SelectContent>
                                {activesLocales.map((local) => (
                                    <SelectItem key={local.id} value={String(local.id)}>
                                        {local.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="relative mb-6">
                        <Label>¿Cuenta con regalo el paquete?</Label>
                        <Select
                        value={String(form.isGift)}
                        onValueChange={(value) => handleChange({ target: { name: "isGift", value } })}
                        >
                            <SelectTrigger
                                className={`w-full mt-2 text-gray-900 bg-white border ${errors.isGift ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-gray-200 focus:ring-black focus:border-black"}`}
                            >
                                <SelectValue placeholder="Selecciona" />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectItem key="1" value="1">
                                    Si
                                </SelectItem>
                                <SelectItem key="0" value="0">
                                    No
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <DialogFooter>
                    <Button className="h-10 font-semibold hover:bg-transparent  cursor-pointer" variant="outline" onClick={onClose} disabled={loading}>Cancelar</Button>
                    <Button className="bg-black h-10 font-semibold cursor-pointer" onClick={handleSubmit} disabled={loading}>{loading ? "Guardando..." : "Guardar"}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
