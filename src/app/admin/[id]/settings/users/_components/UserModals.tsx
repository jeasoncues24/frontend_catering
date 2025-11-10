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
  5: "Cliente",
  6: "Maestros de Ceremonia"
};

interface CreateUserModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (data: any) => Promise<void>;
  companyId: string;
  establishmentId?: string;
}

export function CreateUserModal({ open, onClose, onCreate, companyId, establishmentId }: CreateUserModalProps) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: 4,
    status: 1,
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
    if (!form.email.trim()) newErrors.email = "El email es obligatorio";
    else if (!/^[^@]+@[^@]+\.[^@]+$/.test(form.email)) newErrors.email = "Email inválido";
    if (!form.password.trim()) newErrors.password = "La contraseña es obligatoria";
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
        role: Number(form.role),
        status: Number(form.status),
        companyId,
        establishmentId
      });
      setForm({ name: "", email: "", password: "", role: 4, status: 1 });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">Crear nuevo colaborador</DialogTitle>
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
                <Label>Email</Label>
                <Input
                  type="email"
                  id="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className={`block w-full mt-2 text-base text-gray-900 bg-white border  appearance-none focus:outline-none focus:ring-2 transition peer ${errors.email ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-200 focus:ring-blue-600 focus:border-blue-600'}`}
                  placeholder=" "
                />
               
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>
              <div className="relative">
                <Label>Password</Label>
                <Input
                  type="password"
                  id="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  className={`block w-full mt-2 text-base text-gray-900 bg-white border  appearance-none focus:outline-none focus:ring-2 transition peer ${errors.password ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-200 focus:ring-blue-600 focus:border-blue-600'}`}
                  placeholder=" "
                />
               
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
              </div>
            </div>
          </div>
          <div className="relative">
            <Label>Rol</Label>
            <Select
              value={String(form.role)}
              onValueChange={(value) => handleChange({ target: { name: "role", value } })}
            >
              <SelectTrigger
                className={`w-full mt-2 text-gray-900 bg-white border ${errors.role ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-gray-200 focus:ring-black focus:border-black"}`}
              >
                <SelectValue placeholder="Selecciona un rol" />
              </SelectTrigger>

              <SelectContent>
                {Object.entries(ROLES).map(([id, label]) => (
                  <SelectItem key={id} value={id}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

           
            {errors.role && <p className="text-red-500 text-xs mt-1">{errors.role}</p>}
          </div>
          <div className="relative">
            <Label>Estado</Label>
            <Select
              value={String(form.status)}
              onValueChange={(value) => handleChange({ target: { name: "status", value } })}
            >
              <SelectTrigger
                className={`w-full mt-2 text-gray-900 bg-white border ${errors.status ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-gray-200 focus:ring-black focus:border-black"}`}
              >
                <SelectValue placeholder="Selecciona un estado" />
              </SelectTrigger>

              <SelectContent>
                  <SelectItem value="1">Activo</SelectItem>
                  <SelectItem value="2">Inactivo</SelectItem>
              </SelectContent>
            </Select>
            
            {errors.status && <p className="text-red-500 text-xs mt-1">{errors.status}</p>}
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

interface EditUserModalProps {
  open: boolean;
  onClose: () => void;
  onEdit: (data: any) => Promise<void>;
  user: any;
  companyId: string;
  establishmentId?: string;
}

export function EditUserModal({ open, onClose, onEdit, user, companyId, establishmentId }: EditUserModalProps) {
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    password: "",
    role: user?.role || 4,
    status: user?.status || 1,
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    setForm({
      name: user?.name || "",
      email: user?.email || "",
      password: "",
      role: user?.role || 4,
      status: user?.status || 1,
    });
    setErrors({});
  }, [user, open]);

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!form.name.trim()) newErrors.name = "El nombre es obligatorio";
    if (!form.email.trim()) newErrors.email = "El email es obligatorio";
    else if (!/^[^@]+@[^@]+\.[^@]+$/.test(form.email)) newErrors.email = "Email inválido";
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
        role: Number(form.role),
        status: Number(form.status),
        companyId,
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
          <DialogTitle className="text-lg font-semibold">Editar usuario</DialogTitle>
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
            <Label>Email</Label>
            <Input 
              type="email" 
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder=" "
              className={`block w-full mt-2 text-base text-gray-900 bg-white border rounded-lg appearance-none focus:outline-none focus:ring-2 transition peer border-gray-200  ${errors.email ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-200 focus:ring-black focus:border-black'}`}
            />
           
          </div>
          <div className="relative">
            <Label>Password</Label>
            <Input 
              type="password" 
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder=" "
              className={`block w-full mt-2 text-base text-gray-900 bg-white border rounded-lg appearance-none focus:outline-none focus:ring-2 transition peer border-gray-200  ${errors.password ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-200 focus:ring-blue-600 focus:border-blue-600'}`}
            />
            
          </div>
          <div className="relative">
            <Label>Rol</Label>
            <Select
              value={String(form.role)}
              onValueChange={(value) => handleChange({ target: { name: "role", value } })}
            >
              <SelectTrigger
                className={`w-full mt-2 text-gray-900 bg-white border ${errors.role ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-gray-200 focus:ring-black focus:border-black"}`}
              >
                <SelectValue placeholder="Selecciona un rol" />
              </SelectTrigger>

              <SelectContent>
                {Object.entries(ROLES).map(([id, label]) => (
                  <SelectItem key={id} value={id}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

         
            {errors.role && <p className="text-red-500 text-xs mt-1">{errors.role}</p>}
          </div>
          <div className="relative">
            <Label>Estado</Label>
            <Select
              value={String(form.status)}
              onValueChange={(value) => handleChange({ target: { name: "status", value } })}
            >
              <SelectTrigger
                className={`w-full mt-2 text-gray-900 bg-white border ${errors.status ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-gray-200 focus:ring-black focus:border-black"}`}
              >
                <SelectValue placeholder="Selecciona un estado" />
              </SelectTrigger>

              <SelectContent>
                  <SelectItem value="1">Activo</SelectItem>
                  <SelectItem value="2">Inactivo</SelectItem>
              </SelectContent>
            </Select>
            {errors.status && <p className="text-red-500 text-xs mt-1">{errors.status}</p>}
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

interface DeleteUserModalProps {
  open: boolean;
  onClose: () => void;
  onDelete: (user: any) => Promise<void>;
  user: any;
}

export function DeleteUserModal({ open, onClose, onDelete, user }: DeleteUserModalProps) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    try {
      await onDelete(user);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">Eliminar usuario</DialogTitle>
        </DialogHeader>
        <div className="my-4">
          <p className="text-black">¿Estás seguro de que deseas eliminar a <b>{user?.name}</b>?</p>
        </div>
        <DialogFooter>
          <Button className="h-10 border-red-500 text-red-500 hover:text-red-500  cursor-pointer" variant="outline" onClick={onClose} disabled={loading}>Cancelar</Button>
          <Button className="h-10 cursor-pointer" variant="destructive" onClick={handleDelete} disabled={loading}>{loading ? "Eliminando..." : "Eliminar"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

