import { useQuery } from '@tanstack/react-query';
import { alertsService } from '../services/alerts.service';
import { useAuth } from '../../auth/hooks/useAuth';

// refetchInterval: refresca la campana sin recargar la página
export const useAlerts = () => {
  const {can,user}=useAuth();
  return useQuery({queryKey:['alerts',user?.id],queryFn:alertsService.getAll,enabled:can('inventario:ver'),staleTime:60000,refetchInterval:60000});
};
