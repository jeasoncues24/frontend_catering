import { MenuType, MenuTypeDTO, menuTypesService } from '@/services/menuTypes.service';
import { useState, useEffect, useCallback } from 'react';


export function useMenuTypes(establishmentId: string) {
  const [menuTypes, setMenuTypes] = useState<MenuType[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMenuTypes = useCallback(async () => {
    if (!establishmentId) return;
    
    try {
      setLoading(true);
      setError(null);
      const data = await menuTypesService.getByEstablishment(establishmentId);
      setMenuTypes(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar los tipos de menú');
      console.error('Error loading menu types:', err);
    } finally {
      setLoading(false);
    }
  }, [establishmentId]);

  // Crear tipo de menú
  const createMenuType = async (data: MenuTypeDTO): Promise<MenuType | null> => {
    try {
      setLoading(true);
      setError(null);
      const newMenuType = await menuTypesService.create(data);
      setMenuTypes(prev => [...prev, newMenuType]);
      return newMenuType;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear el tipo de menú');
      console.error('Error creating menu type:', err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Actualizar tipo de menú
  const updateMenuType = async (id: string, data: Partial<MenuTypeDTO>): Promise<MenuType | null> => {
    try {
      setLoading(true);
      setError(null);
      const updatedMenuType = await menuTypesService.update(id, data);
      setMenuTypes(prev => 
        prev.map(type => type.id === id ? updatedMenuType : type)
      );
      return updatedMenuType;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar el tipo de menú');
      console.error('Error updating menu type:', err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Eliminar tipo de menú
  const deleteMenuType = async (id: string): Promise<boolean> => {
    try {
      setLoading(true);
      setError(null);
      await menuTypesService.delete(id);
      setMenuTypes(prev => prev.filter(type => type.id !== id));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al eliminar el tipo de menú');
      console.error('Error deleting menu type:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Cargar datos al montar el componente
  useEffect(() => {
    loadMenuTypes();
  }, [loadMenuTypes]);

  return {
    menuTypes,
    loading,
    error,
    createMenuType,
    updateMenuType,
    deleteMenuType,
    refreshMenuTypes: loadMenuTypes,
  };
}