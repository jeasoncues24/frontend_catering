import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const ROLES: Record<number, string> = {
  1: "Super Admin",
  2: "Admin",
  3: "Gerente",
  4: "Colaborador",
  5: "Cliente"
};

interface CreateUserModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (data: any) => Promise<void>;
  companyId: string;
  establishmentId?: string;
}

export function CreateTypeEventModal({ open, onClose, onCreate, companyId, establishmentId }: CreateUserModalProps) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    status: 1,
    isIgv: 0,
    type: ""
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
    if (!form.type.trim()) newErrors.type = "El tipo de evento es obligatorio";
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
        description: "",
        status: 1,
        isIgv: 0,
        type: "" 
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
          <DialogTitle className="text-lg font-semibold">Crear tipo de evento</DialogTitle>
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
            </div>
          </div>
          <div className="relative">
            <Label>¿Cuenta con IGV?</Label>
            <Select
              value={String(form.isIgv)}
              onValueChange={(value) => handleChange({ target: { name: "isIgv", value } })}
            >
              <SelectTrigger
                className={`w-full mt-2 text-gray-900 bg-white border ${errors.isIgv ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-gray-200 focus:ring-black focus:border-black"}`}
              >
                <SelectValue placeholder="Selecciona el valor de IGV" />
              </SelectTrigger>

              <SelectContent>
                  <SelectItem value="1">Si</SelectItem>
                  <SelectItem value="2">No</SelectItem>
              </SelectContent>
            </Select>

           
            {errors.isIgv && <p className="text-red-500 text-xs mt-1">{errors.isIgv}</p>}
          </div>
          <div className="relative">
            <Label>Tipo de evento</Label>
            <Select
              value={String(form.type)}
              onValueChange={(value) => handleChange({ target: { name: "type", value } })}
            >
              <SelectTrigger
                className={`w-full mt-2 text-gray-900 bg-white border ${errors.type ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-gray-200 focus:ring-black focus:border-black"}`}
              >
                <SelectValue placeholder="Selecciona un estado" />
              </SelectTrigger>

              <SelectContent>
                  <SelectItem value="SOCIALES">Sociales</SelectItem>
                  <SelectItem value="CORPORATIVOS">Corporativos</SelectItem>
              </SelectContent>
            </Select>
            
            {errors.type && <p className="text-red-500 text-xs mt-1">{errors.type}</p>}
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

interface EditTypeEventModalProps {
  open: boolean;
  onClose: () => void;
  onEdit: (data: any) => Promise<void>;
  event: any;
  companyId: string;
  establishmentId?: string;
}

export function EditTypeEventModal({ open, onClose, onEdit, event, companyId, establishmentId }: EditTypeEventModalProps) {
  const [form, setForm] = useState({
    name: event?.name || "",
    description: event?.description || "",
    isIgv: event?.isIgv || 0,
    type: event?.type || "",
    status: event?.status || 1,
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    setForm({
      name: event?.name || "",
      description: event?.description || "",
      isIgv: event?.isIgv || 0,
      type: event?.type || "",
      status: event?.status || 1,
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
    if (!form.type.trim()) newErrors.type = "El tipo de evento es obligatorio";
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
          <DialogTitle className="text-lg font-semibold">Editar tipo de evento</DialogTitle>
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
            <Label>Descripción</Label>
            <Input 
              type="description" 
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder=" "
              className={`block w-full mt-2 text-base text-gray-900 bg-white border rounded-lg appearance-none focus:outline-none focus:ring-2 transition peer border-gray-200  ${errors.description ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-200 focus:ring-black focus:border-black'}`}
            />
           
          </div>
          <div className="relative">
            <Label>¿Cuenta con IGV?</Label>
            <Select
              value={String(form.isIgv)}
              onValueChange={(value) => handleChange({ target: { name: "isIgv", value } })}
            >
              <SelectTrigger
                className={`w-full mt-2 text-gray-900 bg-white border ${errors.isIgv ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-gray-200 focus:ring-black focus:border-black"}`}
              >
                <SelectValue placeholder="Selecciona el valor de IGV" />
              </SelectTrigger>

              <SelectContent>
                  <SelectItem value="1">Si</SelectItem>
                  <SelectItem value="2">No</SelectItem>
              </SelectContent>
            </Select>

           
            {errors.isIgv && <p className="text-red-500 text-xs mt-1">{errors.isIgv}</p>}
          </div>
          <div className="relative">
            <Label>Tipo de evento</Label>
            <Select
              value={String(form.type)}
              onValueChange={(value) => handleChange({ target: { name: "type", value } })}
            >
              <SelectTrigger
                className={`w-full mt-2 text-gray-900 bg-white border ${errors.type ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-gray-200 focus:ring-black focus:border-black"}`}
              >
                <SelectValue placeholder="Selecciona un estado" />
              </SelectTrigger>

              <SelectContent>
                  <SelectItem value="SOCIALES">Sociales</SelectItem>
                  <SelectItem value="CORPORATIVOS">Corporativos</SelectItem>
              </SelectContent>
            </Select>
            
            {errors.type && <p className="text-red-500 text-xs mt-1">{errors.type}</p>}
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

interface DeleteTypeEventModalProps {
  open: boolean;
  onClose: () => void;
  onDelete: (user: any) => Promise<void>;
  event: any;
}

export function DeleteTypeEventModal({ open, onClose, onDelete, event }: DeleteTypeEventModalProps) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    try {
      await onDelete(event);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">Eliminar tipo de evento</DialogTitle>
        </DialogHeader>
        <div className="my-4">
          <p className="text-black">¿Estás seguro de que deseas eliminar a <b>{event?.name}</b>?</p>
        </div>
        <DialogFooter>
          <Button className="h-10 border-red-500 text-red-500 hover:text-red-500  cursor-pointer" variant="outline" onClick={onClose} disabled={loading}>Cancelar</Button>
          <Button className="h-10 cursor-pointer" variant="destructive" onClick={handleDelete} disabled={loading}>{loading ? "Eliminando..." : "Eliminar"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

