import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environments';
import { Observable } from 'rxjs';
import { Employee } from '../../models/models';

@Injectable({ providedIn: 'root' })
export class EmployeeService {

  private baseUrl = `${environment.apiUrl}/employees`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Employee[]> {
    return this.http.get<Employee[]>(this.baseUrl, { withCredentials: true });
  }

  getById(id: number): Observable<Employee> {
    return this.http.get<Employee>(`${this.baseUrl}/${id}`, { withCredentials: true });
  }

  getByIdentifier(identifier: string): Observable<Employee> {
    return this.http.get<Employee>(`${this.baseUrl}/by-identifier/${identifier}`, { withCredentials: true });
  }

  getPending(): Observable<Employee[]> {
    return this.http.get<Employee[]>(`${this.baseUrl}/pending`, { withCredentials: true });
  }

  getByDepartment(deptId: number): Observable<Employee[]> {
    return this.http.get<Employee[]>(`${this.baseUrl}/department/${deptId}`, { withCredentials: true });
  }

  approve(id: number): Observable<Employee> {
    return this.http.put<Employee>(`${this.baseUrl}/${id}/approve`, {}, { withCredentials: true });
  }

  reject(id: number): Observable<Employee> {
    return this.http.put<Employee>(`${this.baseUrl}/${id}/reject`, {}, { withCredentials: true });
  }

  changeRole(id: number, role: string): Observable<Employee> {
    return this.http.put<Employee>(`${this.baseUrl}/${id}/role?role=${role}`, {}, { withCredentials: true });
  }

  changeDepartment(id: number, deptId: number): Observable<Employee> {
    return this.http.put<Employee>(`${this.baseUrl}/${id}/department?deptId=${deptId}`, {}, { withCredentials: true });
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`, { withCredentials: true });
  }

  downloadIdScan(id: number): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/${id}/id-scan`, { responseType: 'blob', withCredentials: true });
  }
}
