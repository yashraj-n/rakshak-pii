import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getJwt } from '@/lib/auth/token';
import { createEmployee, fetchEmployees } from './api';
import type { Employee, EmployeeCreateInput } from './types';

export function useEmployeesQuery() {
  return useQuery<Employee[], Error>({
    queryKey: ['employees'],
    queryFn: async () => {
      const res = await fetchEmployees();
      return res.employees;
    },
    enabled: typeof window !== 'undefined' && !!getJwt(),
    staleTime: 60 * 1000,
    retry: false,
  });
}

export function useCreateEmployeeMutation() {
  const queryClient = useQueryClient();

  return useMutation<Employee, Error, EmployeeCreateInput>({
    mutationFn: async (input) => {
      const res = await createEmployee(input);
      return res.employee;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['employees'] });
    },
  });
}
