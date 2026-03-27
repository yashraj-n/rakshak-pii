export type EmployeeStatus = 'active' | 'inactive';

export interface Employee {
  id: string;
  name: string;
  email: string;
  enterpriseCode: string;
  status: EmployeeStatus;
  companyId: string;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeCreateInput {
  name: string;
  email: string;
}

export interface EmployeesResponse {
  success: true;
  employees: Employee[];
}

export interface CreateEmployeeResponse {
  success: true;
  employee: Employee;
}
