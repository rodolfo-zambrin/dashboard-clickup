import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import type { TasksResponse } from '../types';

const API = 'http://localhost:3002';

export function useTasks() {
  return useQuery<TasksResponse>({
    queryKey: ['tasks'],
    queryFn: async () => {
      const { data } = await axios.get<TasksResponse>(`${API}/api/tasks`);
      return data;
    },
    staleTime: 2 * 60 * 1000,
    refetchInterval: 2 * 60 * 1000,
  });
}

export function useRefreshTasks() {
  const queryClient = useQueryClient();
  return async () => {
    await axios.delete(`${API}/api/cache`);
    await queryClient.invalidateQueries({ queryKey: ['tasks'] });
  };
}
