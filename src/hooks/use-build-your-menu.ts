import { BuildYourMenu, BuildYourMenuDTO, buildYourMenuService } from '@/services/menuComponent.service';
import { useState, useEffect, useCallback } from 'react';


export function useBuildYourMenu(establishmentId: string) {
  const [buildYourMenu, setBuildYourMenu] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBuildYourMenu = useCallback(async () => {
    if (!establishmentId) return;
    
    try {
      setLoading(true);
      setError(null);
      const data = await buildYourMenuService.getByEstablishment(establishmentId);
      setBuildYourMenu(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar las estructuras de menu');
    } finally {
      setLoading(false);
    }
  }, [establishmentId]);

  const createBuildYourMenu = async (data: any): Promise<any | null> => {
    try {
      setLoading(true);
      setError(null);
      const newBuildYourMenu = await buildYourMenuService.create(data);
      setBuildYourMenu(prev => [...prev, newBuildYourMenu]);
      return newBuildYourMenu;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear el componente de menú');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const updateBuildYourMenu = async (id: string, data: Partial<BuildYourMenuDTO>): Promise<BuildYourMenu | null> => {
    try {
      setLoading(true);
      setError(null);
      const updateBuildYourMenu = await buildYourMenuService.update(id, data);
      setBuildYourMenu(prev => 
        prev.map(type => type.id === id ? updateBuildYourMenu : type)
      );
      return updateBuildYourMenu;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar el componente de menú');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const deleteBuildYourMenu = async (id: string): Promise<boolean> => {
    try {
      setLoading(true);
      setError(null);
      await buildYourMenuService.delete(id);
      setBuildYourMenu(prev => prev.filter(type => type.id !== id));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al eliminar el componente de menú');
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBuildYourMenu();
  }, [loadBuildYourMenu]);

  return {
    buildYourMenu,
    loading,
    error,
    createBuildYourMenu,
    updateBuildYourMenu,
    deleteBuildYourMenu,
    refreshBuildYourMenu: loadBuildYourMenu,
  };
}