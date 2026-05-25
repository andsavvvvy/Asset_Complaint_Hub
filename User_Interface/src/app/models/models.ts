export interface Employee {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: EmployeeRole;
  department: Department;
  accountStatus: AccountStatus;
  isActive: boolean;
  createdAt: string;
}

export enum EmployeeRole {
  USER = 'USER',
  DEPT_RESPONSIBLE = 'DEPT_RESPONSIBLE',
  ADMIN = 'ADMIN'
}

export enum AccountStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export interface Department {
  id: number;
  name: string;
  responsible: Employee | null;
}

export interface Asset {
  id: number;
  name: string;
  serialNumber: string;
  employee: Employee;
}

export interface Complaint {
  id: number;
  title: string;
  description: string;
  status: ComplaintStatus;
  asset: Asset;
  employee: Employee;
  createdAt: string;
}

export enum ComplaintStatus {
  NEW = 'NEW',
  IN_REVIEW = 'IN_REVIEW',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
  REJECTED = 'REJECTED'
}

export interface ComplaintComment {
  id: number;
  complaint: Complaint;
  employee: Employee;
  message: string;
  createdAt: string;
}

export interface ComplaintWorkflow {
  id: number;
  complaint: Complaint;
  employee: Employee;
  oldStatus: string | null;
  currentStatus: string;
  changedAt: string;
}

export interface LoginRequest {
  loginInput: string;
  password: string;
}

export interface MeResponse {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  deptId: number;
  deptName: string;
}

export interface ComplaintStats {
  [key: string]: number;
  NEW: number;
  IN_REVIEW: number;
  IN_PROGRESS: number;
  RESOLVED: number;
  CLOSED: number;
  REJECTED: number;
  TOTAL: number;
}
