import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environments';
import { Observable } from 'rxjs';
import { Department } from '../../models/models';

@Injectable({ providedIn: 'root' })
export class DepartmentService {

  private baseUrl = `${environment.apiUrl}/departments`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Department[]> {
    return this.http.get<Department[]>(this.baseUrl, { withCredentials: true });
  }

  getById(id: number): Observable<Department> {
    return this.http.get<Department>(`${this.baseUrl}/${id}`, { withCredentials: true });
  }

  getNames(): Observable<string[]> {
    return this.http.get<string[]>(`${this.baseUrl}/names`, { withCredentials: true });
  }

  create(data: { name: string; responsibleEmplId?: number }): Observable<Department> {
    return this.http.post<Department>(this.baseUrl, data, { withCredentials: true });
  }

  update(id: number, data: { name: string; responsibleEmplId?: number }): Observable<Department> {
    return this.http.put<Department>(`${this.baseUrl}/${id}`, data, { withCredentials: true });
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`, { withCredentials: true });
  }
}
