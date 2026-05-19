import { useQuery, keepPreviousData } from '@tanstack/react-query';
import api from '../api/axiosInstance';

export function useLeads({ page, limit, sortBy, sortOrder, status, owner, search }) {
  return useQuery({
    queryKey: ['leads', { page, limit, sortBy, sortOrder, status, owner, search }],
    queryFn: async () => {
      const params = { page, limit, sortBy, sortOrder };
      if (status) params.status = status;
      if (owner) params.owner = owner;
      if (search) params.search = search;

      const { data } = await api.get('/leads', { params });
      return data.data;
    },
    placeholderData: keepPreviousData,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
  });
}
