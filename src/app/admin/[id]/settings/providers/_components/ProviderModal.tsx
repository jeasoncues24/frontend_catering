import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface CreateProviderModalProps {
    open: boolean;
    onClose: () => void;
    onCreate: (data: any) => Promise<void>;
    companyId: string;
    establishmentId?: string;
}

export function CreateProviderModal({ open, onClose, onCreate, companyId, establishmentId }: CreateProviderModalProps) {
    const [form, setForm] = useState({
        name: "",
        bussines_name: "",
        identification: "",
        email: "",
        phone: "",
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
        if (!form.bussines_name.trim()) newErrors.bussines_name = "La razon social es obligatoria";
        if (!form.identification.trim()) newErrors.identification = "La identificacion es obligatoria";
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
                establishmentId
            });
            setForm({
                name: "",
                bussines_name: "",
                identification: "",
                email: "",
                phone: "",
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
                    <DialogTitle className="text-lg font-semibold">Crear proveedor</DialogTitle>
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
                                <Label>Razón Social</Label>
                                <Input
                                    type="text"
                                    id="bussines_name"
                                    name="bussines_name"
                                    value={form.bussines_name}
                                    onChange={handleChange}
                                    className={`block w-full mt-2 text-base text-gray-900 bg-white border  appearance-none focus:outline-none focus:ring-2 transition peer ${errors.description ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-200 focus:ring-blue-600 focus:border-blue-600'}`}
                                    placeholder=" "
                                />

                                {errors.bussines_name && <p className="text-red-500 text-xs mt-1">{errors.bussines_name}</p>}
                            </div>
                        </div>
                    </div>
                    <div className="relative">
                        <Label>Identificación</Label>
                        <Input
                            type="text"
                            id="identification"
                            name="identification"
                            value={form.identification}
                            onChange={handleChange}
                            className={` w-full mt-2 text-base text-gray-900 bg-white border  appearance-none focus:outline-none focus:ring-2 transition peer ${errors.identification ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-200 focus:ring-black focus:border-black'}`}
                            placeholder=" "
                        />
                        {errors.identification && <p className="text-red-500 text-xs mt-1">{errors.identification}</p>}
                    </div>
                    <div className="relative">
                        <Label>Email</Label>
                        <Input
                            type="email"
                            id="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            className={` w-full mt-2 text-base text-gray-900 bg-white border  appearance-none focus:outline-none focus:ring-2 transition peer ${errors.name ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-200 focus:ring-black focus:border-black'}`}
                            placeholder=" "
                        />
                        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                    </div>
                    <div className="relative">
                        <Label>Telefono</Label>
                        <Input
                            type="text"
                            id="phone"
                            name="phone"
                            value={form.phone}
                            onChange={handleChange}
                            className={` w-full mt-2 text-base text-gray-900 bg-white border  appearance-none focus:outline-none focus:ring-2 transition peer ${errors.name ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-200 focus:ring-black focus:border-black'}`}
                            placeholder=" "
                        />
                        {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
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

interface EditProviderModalProps {
    open: boolean;
    onClose: () => void;
    onEdit: (data: any) => Promise<void>;
    provider: any;
    companyId: string;
    establishmentId?: string;
}

export function EditProviderModal({ open, onClose, onEdit, provider, companyId, establishmentId }: EditProviderModalProps) {
    const [form, setForm] = useState({
        name: provider?.name || "",
        bussines_name: provider?.bussines_name || "",
        identification: provider?.identification || "",
        email: provider?.email || "",
        phone: provider?.phone || "",
        status: provider?.status || 1,
    });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});

    useEffect(() => {
        setForm({
            name: provider?.name || "",
            bussines_name: provider?.bussines_name || "",
            identification: provider?.identification || "",
            email: provider?.email || "",
            phone: provider?.phone || "",
            status: provider?.status || 1
        });
        setErrors({});
    }, [event, open]);

    const handleChange = (e: any) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setErrors({ ...errors, [e.target.name]: "" });
    };

    const validate = () => {
        const newErrors: { [key: string]: string } = {};
        if (!form.name.trim()) newErrors.name = "El nombre es obligatorio";
        if (!form.bussines_name.trim()) newErrors.bussines_name = "La razon social es obligatoria";
        if (!form.identification.trim()) newErrors.identification = "La identificacion es obligatoria";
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
            await onEdit({
                ...form,
                status: Number(form.status),
                establishmentId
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
                    <DialogTitle className="text-lg font-semibold">Editar proveedor</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div className="relative">
                        <Label>Nombre</Label>
                        <Input
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder=" "
                            className={`block w-full mt-2 text-base text-gray-900 bg-white border rounded-lg appearance-none focus:outline-none focus:ring-2 transition peer border-gray-200  ${errors.name ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-200 focus:ring-black focus:border-black'}`}
                        />

                    </div>
                    <div className="relative">
                        <Label>Razón Social</Label>
                        <Input
                            type="text"
                            id="bussines_name"
                            name="bussines_name"
                            value={form.bussines_name}
                            onChange={handleChange}
                            className={`block w-full mt-2 text-base text-gray-900 bg-white border  appearance-none focus:outline-none focus:ring-2 transition peer ${errors.description ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-200 focus:ring-blue-600 focus:border-blue-600'}`}
                            placeholder=" "
                        />

                        {errors.bussines_name && <p className="text-red-500 text-xs mt-1">{errors.bussines_name}</p>}
                    </div>
                    <div className="relative">
                        <Label>Identificación</Label>
                        <Input
                            type="text"
                            id="identification"
                            name="name"
                            value={form.identification}
                            onChange={handleChange}
                            className={` w-full mt-2 text-base text-gray-900 bg-white border  appearance-none focus:outline-none focus:ring-2 transition peer ${errors.name ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-200 focus:ring-black focus:border-black'}`}
                            placeholder=" "
                        />
                        {errors.identification && <p className="text-red-500 text-xs mt-1">{errors.identification}</p>}
                    </div>
                    <div className="relative">
                        <Label>Email</Label>
                        <Input
                            type="email"
                            id="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            className={` w-full mt-2 text-base text-gray-900 bg-white border  appearance-none focus:outline-none focus:ring-2 transition peer ${errors.name ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-200 focus:ring-black focus:border-black'}`}
                            placeholder=" "
                        />
                        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                    </div>
                    <div className="relative">
                        <Label>Telefono</Label>
                        <Input
                            type="text"
                            id="phone"
                            name="phone"
                            value={form.phone}
                            onChange={handleChange}
                            className={` w-full mt-2 text-base text-gray-900 bg-white border  appearance-none focus:outline-none focus:ring-2 transition peer ${errors.name ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-200 focus:ring-black focus:border-black'}`}
                            placeholder=" "
                        />
                        {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                    </div>
                </div>
                <DialogFooter>
                    <Button className="h-10 font-semibold hover:bg-transparent cursor-pointer" variant="outline" onClick={onClose} disabled={loading}>Cancelar</Button>
                    <Button className="bg-black h-10 font-semibold cursor-pointer" onClick={handleSubmit} disabled={loading}>{loading ? "Actualizando..." : "Actualizar"}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

interface DeleteProviderProps {
    open: boolean;
    onClose: () => void;
    onDelete: (user: any) => Promise<void>;
    provider: any;
}

export function DeleteProviderModal({ open, onClose, onDelete, provider }: DeleteProviderProps) {
    const [loading, setLoading] = useState(false);

    const handleDelete = async () => {
        setLoading(true);
        try {
            await onDelete(provider);
            onClose();
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="text-lg font-semibold">Eliminar proveedor</DialogTitle>
                </DialogHeader>
                <div className="my-4">
                    <p className="text-black">¿Estás seguro de que deseas eliminar a <b>{provider?.name}</b>?</p>
                </div>
                <DialogFooter>
                    <Button className="h-10 border-red-500 text-red-500 hover:text-red-500  cursor-pointer" variant="outline" onClick={onClose} disabled={loading}>Cancelar</Button>
                    <Button className="h-10 cursor-pointer" variant="destructive" onClick={handleDelete} disabled={loading}>{loading ? "Eliminando..." : "Eliminar"}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

