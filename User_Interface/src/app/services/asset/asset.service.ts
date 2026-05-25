import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environments';
import { Observable } from 'rxjs';
import { Asset } from '../../models/models';

@Injectable({ providedIn: 'root' })
export class AssetService {

  private baseUrl = `${environment.apiUrl}/assets`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Asset[]> {
    return this.http.get<Asset[]>(this.baseUrl, { withCredentials: true });
  }

  getById(id: number): Observable<Asset> {
    return this.http.get<Asset>(`${this.baseUrl}/${id}`, { withCredentials: true });
  }

  getByEmployee(emplId: number): Observable<Asset[]> {
    return this.http.get<Asset[]>(`${this.baseUrl}/employee/${emplId}`, { withCredentials: true });
  }

  create(data: { name: string; serialNumber: string; emplId: number }): Observable<Asset> {
    return this.http.post<Asset>(this.baseUrl, data, { withCredentials: true });
  }

  update(id: number, data: { name: string; serialNumber: string; emplId: number }): Observable<Asset> {
    return this.http.put<Asset>(`${this.baseUrl}/${id}`, data, { withCredentials: true });
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`, { withCredentials: true });
  }
}
