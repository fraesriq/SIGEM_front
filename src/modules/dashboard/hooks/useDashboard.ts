import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../services/dashboard.service';

import {useAuth} from '../../auth/hooks/useAuth';
export const useDashboard = (periodo:string) => {
  const {user}=useAuth();
  return useQuery({queryKey:['dashboard',user?.id,periodo],queryFn:()=>dashboardService.get(periodo),enabled:!!periodo});
};
