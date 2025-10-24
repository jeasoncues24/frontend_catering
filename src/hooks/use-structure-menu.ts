import { StructureMenu, StructureMenuDTO, structureMenuService } from '@/services/structureMenu.service';
import { useState, useEffect, useCallback } from 'react';


export function useStructureMenu(establishmentId: string) {
  const [structureMenu, setStructureMenu] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStructureMenu = useCallback(async () => {
    if (!establishmentId) return;
    
    try {
      setLoading(true);
      setError(null);
      const data = await structureMenuService.getByEstablishment(establishmentId);
      setStructureMenu(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar las estructuras de menu');
    } finally {
      setLoading(false);
    }
  }, [establishmentId]);

  const createStructureMenu = async (data: any): Promise<any | null> => {
    try {
      setLoading(true);
      setError(null);
      const newStructureMenu = await structureMenuService.create(data);
      setStructureMenu(prev => [...prev, newStructureMenu]);
      return newStructureMenu;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear la estructura de menú');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const updateStructureMenu = async (id: string, data: Partial<StructureMenuDTO>): Promise<StructureMenu | null> => {
    try {
      setLoading(true);
      setError(null);
      const updatedMenuType = await structureMenuService.update(id, data);
      setStructureMenu(prev => 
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

  const deleteStructureMenu = async (id: string): Promise<boolean> => {
    try {
      setLoading(true);
      setError(null);
      await structureMenuService.delete(id);
      setStructureMenu(prev => prev.filter(type => type.id !== id));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al eliminar el tipo de menú');
      console.error('Error deleting menu type:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStructureMenu();
  }, [loadStructureMenu]);

  return {
    structureMenu,
    loading,
    error,
    createStructureMenu,
    updateStructureMenu,
    deleteStructureMenu,
    refreshStructureMenu: loadStructureMenu,
  };
}