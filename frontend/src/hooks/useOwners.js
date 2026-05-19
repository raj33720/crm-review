import { useQuery } from '@tanstack/react-query';
import api from '../api/axiosInstance';

export function useOwners() {
  return useQuery({
    queryKey: ['owners'],
    queryFn: async () => {
      const { data } = await api.get('/users');
      return data.data;
    },
    staleTime: 5 * 60 * 1000,
  });
}
