export interface ActivityLogEmployee {
  name: string;
  email: string;
}

export interface ActivityLog {
  id: string;
  employeeId: string;
  payload: string;
  type: 'paste' | 'type';
  detectionType: string[];
  probability: number;
  status: 'blocked' | 'allowed';
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  createdAt: string;
  employee: ActivityLogEmployee | null;
}

export interface ActivityLogsResponse {
  success: true;
  logs: ActivityLog[];
}

export interface ActivityLogsParams {
  employeeId?: string;
  limit?: number;
}
