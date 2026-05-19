import { useQuery } from '@tanstack/react-query';
import api from '../api/axiosInstance';
import { useDebounce } from './useDebounce';

export function useGlobalSearch(query) {
  const debouncedQuery = useDebounce(query, 300);

  const result = useQuery({
    queryKey: ['globalSearch', debouncedQuery],
    queryFn: async () => {
      const { data } = await api.get('/search', { params: { q: debouncedQuery, limit: 15 } });
      return data.data;
    },
    enabled: debouncedQuery.length >= 2,
    staleTime: 60 * 1000,
  });

  return { ...result, debouncedQuery };
}
